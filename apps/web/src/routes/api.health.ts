import { json, withApi } from '@/lib/api.server';
import { checkDatabaseHealth } from '@/lib/db.server';

const health = withApi(
	async () => {
		const database = await checkDatabaseHealth();
		return json({ ok: true, database });
	},
	{ rateLimitTier: 'health' },
);

export const loader = health;
export const action = health;
