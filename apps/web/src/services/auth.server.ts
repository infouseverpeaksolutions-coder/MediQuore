import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { Prisma } from '@prisma/client';
import { apiError } from '@/lib/api.server';
import { db, isDatabaseConfigured } from '@/lib/db.server';
import { hashIp, recordAuditLog } from '@/services/audit.server';

const scryptAsync = promisify(scrypt) as (password: string, salt: string, keylen: number) => Promise<Buffer>;

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const RESET_TTL_MS = 30 * 60 * 1000; // 30 minutes
const SCRYPT_KEYLEN = 64;
const SESSION_CACHE_TTL_MS = 30_000;
const SESSION_CACHE_MAX_ENTRIES = 5_000;

type CachedSessionEntry = {
	user: PublicAuthUser;
	sessionExpiresAtMs: number;
	cachedUntilMs: number;
};

const sessionCache = new Map<string, CachedSessionEntry>();

function getCachedSession(tokenHash: string): PublicAuthUser | null {
	const entry = sessionCache.get(tokenHash);
	if (!entry) return null;

	const now = Date.now();
	if (now >= entry.cachedUntilMs || now >= entry.sessionExpiresAtMs) {
		sessionCache.delete(tokenHash);
		return null;
	}

	// Refresh LRU recency
	sessionCache.delete(tokenHash);
	sessionCache.set(tokenHash, entry);
	return entry.user;
}

function setCachedSession(tokenHash: string, user: PublicAuthUser, sessionExpiresAt: Date): void {
	const now = Date.now();
	const sessionExpiresAtMs = sessionExpiresAt.getTime();
	if (sessionExpiresAtMs <= now) return;

	if (sessionCache.size >= SESSION_CACHE_MAX_ENTRIES) {
		const oldestKey = sessionCache.keys().next().value;
		if (oldestKey) sessionCache.delete(oldestKey);
	}

	sessionCache.set(tokenHash, {
		user,
		sessionExpiresAtMs,
		cachedUntilMs: Math.min(now + SESSION_CACHE_TTL_MS, sessionExpiresAtMs),
	});
}

export type PublicAuthUser = {
	id: string;
	email: string;
	name: string;
	verified: boolean;
	isSuperAdmin: boolean;
	hospitalId: string | null;
	branchId: string | null;
	roles: string[];
	permissions: string[];
};

const PUBLIC_USER_SELECT = {
	id: true,
	email: true,
	name: true,
	verified: true,
	isSuperAdmin: true,
	hospitalId: true,
	branchId: true,
	userRoles: {
		select: {
			role: {
				select: {
					code: true,
					permissions: {
						select: {
							permission: {
								select: { code: true },
							},
						},
					},
				},
			},
		},
	},
} satisfies Prisma.UserSelect;

type SelectedPublicUser = Prisma.UserGetPayload<{ select: typeof PUBLIC_USER_SELECT }>;

function mapPublicUser(user: SelectedPublicUser): PublicAuthUser {
	const roleSet = new Set<string>();
	const permSet = new Set<string>();

	for (const ur of user.userRoles) {
		roleSet.add(ur.role.code);
		for (const rp of ur.role.permissions) {
			permSet.add(rp.permission.code);
		}
	}

	return {
		id: user.id,
		email: user.email,
		name: user.name,
		verified: user.verified,
		isSuperAdmin: user.isSuperAdmin,
		hospitalId: user.hospitalId,
		branchId: user.branchId,
		roles: [...roleSet],
		permissions: [...permSet],
	};
}

async function hashPassword(plainPassword: string): Promise<string> {
	const salt = randomBytes(16).toString('hex');
	const derived = (await scryptAsync(plainPassword, salt, SCRYPT_KEYLEN)).toString('hex');
	return `scrypt$${salt}$${derived}`;
}

async function verifyPassword(plainPassword: string, storedHash: string): Promise<boolean> {
	if (!storedHash.startsWith('scrypt$')) {
		return false;
	}
	const [, salt, hashHex] = storedHash.split('$');
	if (!salt || !hashHex) return false;

	const candidate = await scryptAsync(plainPassword, salt, SCRYPT_KEYLEN);
	const expected = Buffer.from(hashHex, 'hex');
	if (candidate.length !== expected.length) return false;

	return timingSafeEqual(candidate, expected);
}

function hashToken(rawToken: string): string {
	const pepper = process.env.SESSION_SECRET?.trim() || 'mediquore-session-pepper';
	return createHash('sha256').update(`${pepper}:${rawToken}`).digest('hex');
}

async function buildPublicUser(userId: string): Promise<PublicAuthUser | null> {
	const user = await db.user.findUnique({
		where: { id: userId },
		select: PUBLIC_USER_SELECT,
	});

	return user ? mapPublicUser(user) : null;
}

async function issueSession(params: {
	userId: string;
	hospitalId: string | null;
	branchId: string | null;
	ipAddress?: string | null;
	userAgent?: string | null;
}): Promise<{ token: string; tokenHash: string; expiresAt: Date }> {
	const rawToken = randomBytes(32).toString('hex');
	const tokenHash = hashToken(rawToken);
	const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

	await db.userSession.create({
		data: {
			userId: params.userId,
			tokenHash,
			hospitalId: params.hospitalId,
			branchId: params.branchId,
			ipHash: hashIp(params.ipAddress),
			userAgent: params.userAgent?.slice(0, 255) ?? null,
			expiresAt,
		},
	});

	return { token: rawToken, tokenHash, expiresAt };
}

export async function loginWithEmailPassword(params: {
	email: string;
	password: string;
	ipAddress?: string | null;
	userAgent?: string | null;
}): Promise<{ token: string; user: PublicAuthUser }> {
	if (!isDatabaseConfigured()) {
		throw apiError(503, 'Database connection is not configured yet.');
	}

	const normalizedEmail = params.email.trim().toLowerCase();
	const user = await db.user.findUnique({
		where: { email: normalizedEmail },
		select: {
			...PUBLIC_USER_SELECT,
			passwordHash: true,
		},
	});

	if (!user) {
		throw apiError(401, 'We couldn’t sign you in. Check your email and password and try again.');
	}

	if (user.passwordHash.startsWith('$2')) {
		throw apiError(
			403,
			'Account migrated from legacy store requires a quick password reset before first MySQL sign-in.',
		);
	}

	if (!(await verifyPassword(params.password, user.passwordHash))) {
		throw apiError(401, 'We couldn’t sign you in. Check your email and password and try again.');
	}

	const publicUser = mapPublicUser(user);
	const [session] = await Promise.all([
		issueSession({
			userId: user.id,
			hospitalId: user.hospitalId,
			branchId: user.branchId,
			ipAddress: params.ipAddress,
			userAgent: params.userAgent,
		}),
		recordAuditLog({
			hospitalId: user.hospitalId,
			actorUserId: user.id,
			action: 'AUTH_LOGIN',
			entityType: 'users',
			entityId: user.id,
			ipAddress: params.ipAddress,
		}),
	]);

	setCachedSession(session.tokenHash, publicUser, session.expiresAt);
	return { token: session.token, user: publicUser };
}

export async function signupAccount(params: {
	name: string;
	email: string;
	password: string;
	ipAddress?: string | null;
	userAgent?: string | null;
}): Promise<{ token: string; user: PublicAuthUser }> {
	if (!isDatabaseConfigured()) {
		throw apiError(503, 'Database connection is not configured yet.');
	}

	const normalizedEmail = params.email.trim().toLowerCase();
	const existing = await db.user.findUnique({
		where: { email: normalizedEmail },
		select: { id: true },
	});
	if (existing) {
		throw apiError(409, 'An account already exists with this email. Please sign in instead.');
	}

	const passwordHash = await hashPassword(params.password);
	let user: { id: string; hospitalId: string | null; branchId: string | null };

	try {
		user = await db.$transaction(async (tx) => {
			const created = await tx.user.create({
				data: {
					email: normalizedEmail,
					name: params.name.trim().slice(0, 160),
					passwordHash,
					verified: false,
				},
				select: { id: true, hospitalId: true, branchId: true },
			});

			const portalRole = await tx.role.findUnique({
				where: { code: 'PORTAL_USER' },
				select: { id: true },
			});
			if (portalRole) {
				await tx.userRole.create({
					data: { userId: created.id, roleId: portalRole.id },
				});
			}

			await recordAuditLog({
				tx,
				actorUserId: created.id,
				action: 'AUTH_SIGNUP',
				entityType: 'users',
				entityId: created.id,
				ipAddress: params.ipAddress,
			});

			return created;
		});
	} catch (error) {
		if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
			throw apiError(409, 'An account already exists with this email. Please sign in instead.');
		}
		throw error;
	}

	const [session, publicUser] = await Promise.all([
		issueSession({
			userId: user.id,
			hospitalId: user.hospitalId,
			branchId: user.branchId,
			ipAddress: params.ipAddress,
			userAgent: params.userAgent,
		}),
		buildPublicUser(user.id),
	]);

	if (!publicUser) {
		throw apiError(500, 'Unable to load created profile.');
	}

	setCachedSession(session.tokenHash, publicUser, session.expiresAt);
	return { token: session.token, user: publicUser };
}

export async function requestPasswordReset(email: string, ipAddress?: string | null): Promise<void> {
	if (!isDatabaseConfigured()) return;

	const normalizedEmail = email.trim().toLowerCase();
	const user = await db.user.findUnique({
		where: { email: normalizedEmail },
		select: { id: true, hospitalId: true },
	});
	if (!user) return;

	const rawToken = randomBytes(24).toString('hex');
	await Promise.all([
		db.passwordResetToken.create({
			data: {
				userId: user.id,
				tokenHash: hashToken(rawToken),
				expiresAt: new Date(Date.now() + RESET_TTL_MS),
			},
		}),
		recordAuditLog({
			hospitalId: user.hospitalId,
			actorUserId: user.id,
			action: 'AUTH_PASSWORD_RESET_REQUEST',
			entityType: 'users',
			entityId: user.id,
			ipAddress,
		}),
	]);
}

export async function verifyBearerSession(request: Request): Promise<PublicAuthUser | null> {
	if (!isDatabaseConfigured()) return null;

	const authHeader = request.headers.get('authorization') ?? '';
	const token = authHeader.startsWith('Bearer ') ? authHeader.slice('Bearer '.length).trim() : '';
	if (!token || token.length > 256) return null;

	const tokenHash = hashToken(token);
	const cached = getCachedSession(tokenHash);
	if (cached) {
		return cached;
	}

	const session = await db.userSession.findUnique({
		where: { tokenHash },
		select: {
			revokedAt: true,
			expiresAt: true,
			user: { select: PUBLIC_USER_SELECT },
		},
	});

	if (!session || session.revokedAt || session.expiresAt < new Date() || !session.user) {
		return null;
	}

	const publicUser = mapPublicUser(session.user);
	setCachedSession(tokenHash, publicUser, session.expiresAt);
	return publicUser;
}

export async function revokeBearerSession(request: Request): Promise<void> {
	if (!isDatabaseConfigured()) return;

	const authHeader = request.headers.get('authorization') ?? '';
	const token = authHeader.startsWith('Bearer ') ? authHeader.slice('Bearer '.length).trim() : '';
	if (!token) return;

	const tokenHash = hashToken(token);
	sessionCache.delete(tokenHash);

	await db.userSession.updateMany({
		where: { tokenHash, revokedAt: null },
		data: { revokedAt: new Date() },
	});
}
