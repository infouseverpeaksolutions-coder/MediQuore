import { PrismaClient } from '@prisma/client';

declare global {
	var __mediquorePrisma: PrismaClient | undefined;
}

const DEFAULT_POOL_LIMIT = 25;
const DEFAULT_POOL_TIMEOUT_SECS = 15;
const DEFAULT_CONNECT_TIMEOUT_SECS = 10;
const HEALTH_CACHE_TTL_MS = 2_000;
const HEALTH_CHECK_TIMEOUT_MS = 2_000;

let cachedHealth: { checkedAt: number; value: { configured: boolean; connected: boolean } } | null = null;
let inflightHealthCheck: Promise<{ configured: boolean; connected: boolean }> | null = null;

/**
 * Checks whether a MySQL connection string is configured cleanly in server env.
 * Never logs or exposes credentials.
 */
export function isDatabaseConfigured(): boolean {
	const url = process.env.DATABASE_URL?.trim() ?? '';
	return url.startsWith('mysql://') && !url.includes('CHANGE_ME');
}

function buildDatasourceUrl(): string | undefined {
	const raw = process.env.DATABASE_URL?.trim();
	if (!raw || !raw.startsWith('mysql://')) {
		return undefined;
	}

	try {
		const parsed = new URL(raw);
		const poolLimit = Number(process.env.DB_POOL_LIMIT || DEFAULT_POOL_LIMIT);
		if (!parsed.searchParams.has('connection_limit') && Number.isFinite(poolLimit) && poolLimit > 0) {
			parsed.searchParams.set('connection_limit', String(Math.floor(poolLimit)));
		}
		if (!parsed.searchParams.has('pool_timeout')) {
			parsed.searchParams.set('pool_timeout', String(DEFAULT_POOL_TIMEOUT_SECS));
		}
		if (!parsed.searchParams.has('connect_timeout')) {
			parsed.searchParams.set('connect_timeout', String(DEFAULT_CONNECT_TIMEOUT_SECS));
		}
		return parsed.toString();
	} catch {
		return raw;
	}
}

function createPrismaClient(): PrismaClient {
	const datasourceUrl = buildDatasourceUrl();
	return new PrismaClient({
		...(datasourceUrl ? { datasourceUrl } : {}),
		log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
	});
}

export const db: PrismaClient = globalThis.__mediquorePrisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
	globalThis.__mediquorePrisma = db;
}

export async function disconnectDatabase(): Promise<void> {
	if (!isDatabaseConfigured()) return;
	await db.$disconnect().catch(() => { });
}

export async function checkDatabaseHealth(): Promise<{ configured: boolean; connected: boolean }> {
	if (!isDatabaseConfigured()) {
		return { configured: false, connected: false };
	}

	const now = Date.now();
	if (cachedHealth && now - cachedHealth.checkedAt < HEALTH_CACHE_TTL_MS) {
		return cachedHealth.value;
	}

	if (!inflightHealthCheck) {
		inflightHealthCheck = (async () => {
			let timer: ReturnType<typeof setTimeout> | undefined;
			try {
				await Promise.race([
					db.$queryRawUnsafe('SELECT 1'),
					new Promise<never>((_, reject) => {
						timer = setTimeout(() => reject(new Error('DB health timeout')), HEALTH_CHECK_TIMEOUT_MS);
					}),
				]);
				const result = { configured: true, connected: true };
				cachedHealth = { checkedAt: Date.now(), value: result };
				return result;
			} catch {
				const result = { configured: true, connected: false };
				cachedHealth = { checkedAt: Date.now(), value: result };
				return result;
			} finally {
				clearTimeout(timer);
				inflightHealthCheck = null;
			}
		})();
	}

	return inflightHealthCheck;
}
