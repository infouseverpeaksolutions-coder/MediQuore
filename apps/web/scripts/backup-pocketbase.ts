/**
 * Creates a non-destructive timestamped backup of `apps/pocketbase` (migrations, hooks,
 * and `pb_data` if present) before running database migrations into MySQL.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const WEB_DIR = path.resolve(SCRIPT_DIR, '..');
const REPO_ROOT = path.resolve(WEB_DIR, '../..');
const POCKETBASE_DIR = path.join(REPO_ROOT, 'apps', 'pocketbase');

type BackupManifestEntry = {
	relativePath: string;
	bytes: number;
	sha256: string;
};

async function copyRecursiveWithChecksums(
	srcDir: string,
	destDir: string,
	baseDir: string,
	entries: BackupManifestEntry[],
): Promise<void> {
	const dirents = await fs.readdir(srcDir, { withFileTypes: true });
	await fs.mkdir(destDir, { recursive: true });

	for (const entry of dirents) {
		if (entry.name === 'node_modules') continue;
		const srcPath = path.join(srcDir, entry.name);
		const destPath = path.join(destDir, entry.name);

		if (entry.isDirectory()) {
			await copyRecursiveWithChecksums(srcPath, destPath, baseDir, entries);
		} else if (entry.isFile()) {
			const buf = await fs.readFile(srcPath);
			await fs.writeFile(destPath, buf);
			entries.push({
				relativePath: path.relative(baseDir, srcPath).replaceAll('\\', '/'),
				bytes: buf.byteLength,
				sha256: createHash('sha256').update(buf).digest('hex'),
			});
		}
	}
}

async function main() {
	const stamp = new Date().toISOString().replaceAll(':', '-').slice(0, 19);
	const backupRoot = path.join(REPO_ROOT, 'backups', 'pocketbase', stamp);
	const manifest: BackupManifestEntry[] = [];

	await copyRecursiveWithChecksums(POCKETBASE_DIR, backupRoot, POCKETBASE_DIR, manifest);

	await fs.writeFile(
		path.join(backupRoot, 'backup-manifest.json'),
		JSON.stringify(
			{
				createdAt: new Date().toISOString(),
				source: POCKETBASE_DIR,
				fileCount: manifest.length,
				files: manifest,
			},
			null,
			2,
		),
	);

	console.log(`[backup-pocketbase] Archived ${manifest.length} file(s) to ${backupRoot}`);
}

main().catch((err) => {
	console.error('[backup-pocketbase] Error:', err);
	process.exitCode = 1;
});
