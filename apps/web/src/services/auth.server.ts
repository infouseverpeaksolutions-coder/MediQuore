import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { apiError } from '@/lib/api.server';
import { db, isDatabaseConfigured } from '@/lib/db.server';
import { hashIp, recordAuditLog } from '@/services/audit.server';

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const RESET_TTL_MS = 30 * 60 * 1000; // 30 minutes
const SCRYPT_KEYLEN = 64;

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

export function hashPassword(plainPassword: string): string {
	const salt = randomBytes(16).toString('hex');
	const derived = scryptSync(plainPassword, salt, SCRYPT_KEYLEN).toString('hex');
	return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(plainPassword: string, storedHash: string): boolean {
	if (!storedHash.startsWith('scrypt$')) {
		return false;
	}
	const [, salt, hashHex] = storedHash.split('$');
	if (!salt || !hashHex) return false;

	const candidate = scryptSync(plainPassword, salt, SCRYPT_KEYLEN);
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
		include: {
			userRoles: {
				include: {
					role: {
						include: {
							permissions: {
								include: { permission: true },
							},
						},
					},
				},
			},
		},
	});

	if (!user) return null;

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

export async function issueSession(params: {
	userId: string;
	hospitalId: string | null;
	branchId: string | null;
	ipAddress?: string | null;
	userAgent?: string | null;
}): Promise<{ token: string; expiresAt: Date }> {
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

	return { token: rawToken, expiresAt };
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
	const user = await db.user.findUnique({ where: { email: normalizedEmail } });

	if (!user) {
		throw apiError(401, 'We couldn’t sign you in. Check your email and password and try again.');
	}

	if (user.passwordHash.startsWith('$2')) {
		throw apiError(
			403,
			'Account migrated from legacy store requires a quick password reset before first MySQL sign-in.',
		);
	}

	if (!verifyPassword(params.password, user.passwordHash)) {
		throw apiError(401, 'We couldn’t sign you in. Check your email and password and try again.');
	}

	const session = await issueSession({
		userId: user.id,
		hospitalId: user.hospitalId,
		branchId: user.branchId,
		ipAddress: params.ipAddress,
		userAgent: params.userAgent,
	});

	const publicUser = await buildPublicUser(user.id);
	if (!publicUser) {
		throw apiError(500, 'Unable to load signed-in profile.');
	}

	await recordAuditLog({
		hospitalId: user.hospitalId,
		actorUserId: user.id,
		action: 'AUTH_LOGIN',
		entityType: 'users',
		entityId: user.id,
		ipAddress: params.ipAddress,
	});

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
	const existing = await db.user.findUnique({ where: { email: normalizedEmail } });
	if (existing) {
		throw apiError(409, 'An account already exists with this email. Please sign in instead.');
	}

	const passwordHash = hashPassword(params.password);
	const user = await db.$transaction(async (tx) => {
		const created = await tx.user.create({
			data: {
				email: normalizedEmail,
				name: params.name.trim(),
				passwordHash,
				verified: false,
			},
		});

		const portalRole = await tx.role.findUnique({ where: { code: 'PORTAL_USER' } });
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

	const session = await issueSession({
		userId: user.id,
		hospitalId: user.hospitalId,
		branchId: user.branchId,
		ipAddress: params.ipAddress,
		userAgent: params.userAgent,
	});

	const publicUser = await buildPublicUser(user.id);
	if (!publicUser) {
		throw apiError(500, 'Unable to load created profile.');
	}

	return { token: session.token, user: publicUser };
}

export async function requestPasswordReset(email: string, ipAddress?: string | null): Promise<void> {
	if (!isDatabaseConfigured()) return;

	const normalizedEmail = email.trim().toLowerCase();
	const user = await db.user.findUnique({ where: { email: normalizedEmail } });
	if (!user) return;

	const rawToken = randomBytes(24).toString('hex');
	await db.passwordResetToken.create({
		data: {
			userId: user.id,
			tokenHash: hashToken(rawToken),
			expiresAt: new Date(Date.now() + RESET_TTL_MS),
		},
	});

	await recordAuditLog({
		hospitalId: user.hospitalId,
		actorUserId: user.id,
		action: 'AUTH_PASSWORD_RESET_REQUEST',
		entityType: 'users',
		entityId: user.id,
		ipAddress,
	});
}

export async function verifyBearerSession(request: Request): Promise<PublicAuthUser | null> {
	if (!isDatabaseConfigured()) return null;

	const authHeader = request.headers.get('authorization') ?? '';
	const token = authHeader.startsWith('Bearer ') ? authHeader.slice('Bearer '.length).trim() : '';
	if (!token) return null;

	const tokenHash = hashToken(token);
	const session = await db.userSession.findUnique({
		where: { tokenHash },
	});

	if (!session || session.revokedAt || session.expiresAt < new Date()) {
		return null;
	}

	return buildPublicUser(session.userId);
}

export async function revokeBearerSession(request: Request): Promise<void> {
	if (!isDatabaseConfigured()) return;

	const authHeader = request.headers.get('authorization') ?? '';
	const token = authHeader.startsWith('Bearer ') ? authHeader.slice('Bearer '.length).trim() : '';
	if (!token) return;

	await db.userSession.updateMany({
		where: { tokenHash: hashToken(token), revokedAt: null },
		data: { revokedAt: new Date() },
	});
}
