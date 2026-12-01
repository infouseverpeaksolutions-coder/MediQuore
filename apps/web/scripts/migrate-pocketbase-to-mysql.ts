/**
 * Repeatable, idempotent PocketBase-to-MySQL migration runner.
 *
 * Supports:
 *   --input=<json-export-file>   Migrate exported PocketBase records (`{ users: [...], superusers: [...] }`)
 *   --pb-api                     Fetch live records from POCKETBASE_URL using PB_SUPERUSER_EMAIL/PASSWORD
 *   --dry-run                    Validate, detect duplicates/invalid records, and emit report without writing MySQL
 *
 * Preserves existing records & legacy IDs (`legacyPbId`), deduplicates emails safely,
 * writes detailed migration reports under `backups/migration-reports/`, and verifies counts.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';

type LegacyPbUser = {
	id?: string;
	email?: string;
	name?: string;
	passwordHash?: string;
	verified?: boolean;
	emailVisibility?: boolean;
	avatar?: string;
	created?: string;
	updated?: string;
};

type MigrationReport = {
	startedAt: string;
	finishedAt?: string;
	sourceMode: string;
	dryRun: boolean;
	summary: {
		totalRead: number;
		inserted: number;
		updated: number;
		skippedDuplicates: number;
		invalidRecords: number;
	};
	verification: {
		mysqlUsersCount: number;
		legacyMappedUsersCount: number;
	};
	warnings: string[];
};

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, '../../..');

function parseArgs() {
	const args = process.argv.slice(2);
	const dryRun = args.includes('--dry-run');
	const pbApi = args.includes('--pb-api');
	const inputArg = args.find((a) => a.startsWith('--input='));
	const inputPath = inputArg ? path.resolve(inputArg.slice('--input='.length)) : null;
	return { dryRun, pbApi, inputPath };
}

async function fetchFromPocketBaseApi(): Promise<{ users: LegacyPbUser[]; warnings: string[] }> {
	const pbUrl = process.env.POCKETBASE_URL || 'http://localhost:8090';
	const email = process.env.PB_SUPERUSER_EMAIL;
	const password = process.env.PB_SUPERUSER_PASSWORD;
	if (!email || !password) {
		throw new Error('PB_SUPERUSER_EMAIL and PB_SUPERUSER_PASSWORD are required for --pb-api mode.');
	}

	const authRes = await fetch(`${pbUrl}/api/collections/_superusers/auth-with-password`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ identity: email, password }),
	});
	if (!authRes.ok) {
		throw new Error(`PocketBase superuser auth failed (${authRes.status})`);
	}
	const { token } = (await authRes.json()) as { token: string };

	const users: LegacyPbUser[] = [];
	let page = 1;
	for (;;) {
		const res = await fetch(`${pbUrl}/api/collections/users/records?page=${page}&perPage=200`, {
			headers: { Authorization: token },
		});
		if (!res.ok) {
			throw new Error(`PocketBase users fetch failed (${res.status})`);
		}
		const payload = (await res.json()) as { items?: LegacyPbUser[]; totalPages?: number };
		if (Array.isArray(payload.items)) {
			users.push(...payload.items);
		}
		if (!payload.totalPages || page >= payload.totalPages) break;
		page += 1;
	}

	return { users, warnings: [] };
}

async function main() {
	const { dryRun, pbApi, inputPath } = parseArgs();
	const prisma = new PrismaClient();
	const report: MigrationReport = {
		startedAt: new Date().toISOString(),
		sourceMode: inputPath ? `file:${inputPath}` : pbApi ? 'pocketbase-api' : 'schema-empty-check',
		dryRun,
		summary: {
			totalRead: 0,
			inserted: 0,
			updated: 0,
			skippedDuplicates: 0,
			invalidRecords: 0,
		},
		verification: {
			mysqlUsersCount: 0,
			legacyMappedUsersCount: 0,
		},
		warnings: [],
	};

	try {
		let sourceUsers: LegacyPbUser[] = [];

		if (inputPath) {
			const raw = await fs.readFile(inputPath, 'utf-8');
			const parsed = JSON.parse(raw) as { users?: LegacyPbUser[] } | LegacyPbUser[];
			sourceUsers = Array.isArray(parsed) ? parsed : (parsed.users ?? []);
		} else if (pbApi) {
			const result = await fetchFromPocketBaseApi();
			sourceUsers = result.users;
			report.warnings.push(...result.warnings);
		} else {
			report.warnings.push(
				'No live PocketBase instance or --input JSON specified; ran MySQL verification baseline (0 legacy user rows found locally).',
			);
		}

		report.summary.totalRead = sourceUsers.length;
		const seenEmails = new Set<string>();

		for (const item of sourceUsers) {
			const normalizedEmail = item.email?.trim().toLowerCase() ?? '';
			if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || !item.id) {
				report.summary.invalidRecords += 1;
				report.warnings.push(`Skipped invalid PocketBase user record id=${item.id || 'missing'}`);
				continue;
			}

			if (seenEmails.has(normalizedEmail)) {
				report.summary.skippedDuplicates += 1;
				report.warnings.push(`Skipped duplicate email in source export: ${normalizedEmail}`);
				continue;
			}
			seenEmails.add(normalizedEmail);

			if (dryRun) {
				continue;
			}

			const existing = await prisma.user.findFirst({
				where: { OR: [{ legacyPbId: item.id }, { email: normalizedEmail }] },
			});

			if (existing) {
				await prisma.user.update({
					where: { id: existing.id },
					data: {
						name: item.name?.trim() || existing.name,
						verified: item.verified ?? existing.verified,
						legacyPbId: existing.legacyPbId ?? item.id,
					},
				});
				report.summary.updated += 1;
			} else {
				await prisma.user.create({
					data: {
						email: normalizedEmail,
						name: (item.name?.trim() || normalizedEmail.split('@')[0]).slice(0, 160),
						// Preserve bcrypt hash marker if provided, else force safe reset before first login.
						passwordHash: item.passwordHash && item.passwordHash.startsWith('$2') ? item.passwordHash : '$2_RESET_REQUIRED$',
						verified: Boolean(item.verified),
						emailVisibility: Boolean(item.emailVisibility),
						avatarUrl: item.avatar ? String(item.avatar).slice(0, 500) : null,
						legacyPbId: item.id,
						createdAt: item.created ? new Date(item.created) : undefined,
					},
				});
				report.summary.inserted += 1;
			}
		}

		const hasDbUrl = Boolean(process.env.DATABASE_URL?.startsWith('mysql://') && !process.env.DATABASE_URL.includes('CHANGE_ME'));
		if (hasDbUrl) {
			report.verification.mysqlUsersCount = await prisma.user.count();
			report.verification.legacyMappedUsersCount = await prisma.user.count({
				where: { legacyPbId: { not: null } },
			});
		} else {
			report.warnings.push('DATABASE_URL not configured in .env; skipped MySQL count query during dry-run.');
		}
		report.finishedAt = new Date().toISOString();

		const reportDir = path.join(REPO_ROOT, 'backups', 'migration-reports');
		await fs.mkdir(reportDir, { recursive: true });
		const reportFile = path.join(
			reportDir,
			`pb-to-mysql-${new Date().toISOString().replaceAll(':', '-').slice(0, 19)}.json`,
		);
		await fs.writeFile(reportFile, JSON.stringify(report, null, 2));

		console.log(`[migrate-pb-to-mysql] Report written to ${reportFile}`);
		console.log(JSON.stringify(report, null, 2));
	} finally {
		await prisma.$disconnect();
	}
}

main().catch((err) => {
	console.error('[migrate-pb-to-mysql] Fatal:', err);
	process.exitCode = 1;
});
