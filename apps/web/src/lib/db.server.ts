import { PrismaClient } from '@prisma/client';

declare global {
	var __mediquorePrisma: PrismaClient | undefined;
}

/**
 * Checks whether a MySQL connection string is configured cleanly in server env.
 * Never logs or exposes credentials.
 */
export function isDatabaseConfigured(): boolean {
	const url = process.env.DATABASE_URL?.trim() ?? '';
	return url.startsWith('mysql://') && !url.includes('CHANGE_ME');
}

function createPrismaClient(): PrismaClient {
	return new PrismaClient({
		log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
	});
}

export const db: PrismaClient = globalThis.__mediquorePrisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
	globalThis.__mediquorePrisma = db;
}

export async function checkDatabaseHealth(): Promise<{ configured: boolean; connected: boolean }> {
	if (!isDatabaseConfigured()) {
		return { configured: false, connected: false };
	}

	try {
		await db.$queryRawUnsafe('SELECT 1');
		return { configured: true, connected: true };
	} catch {
		return { configured: true, connected: false };
	}
}
