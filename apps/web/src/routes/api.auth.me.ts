import { apiError, json, withApi } from '@/lib/api.server';
import { verifyBearerSession } from '@/services/auth.server';

export const action = withApi(
	async ({ request }) => {
		if (request.method !== 'POST') {
			return apiError(405, 'Method not allowed');
		}

		const user = await verifyBearerSession(request);
		if (!user) {
			return apiError(401, 'Unauthorized');
		}

		return json({ record: user });
	},
	{ rateLimitTier: 'publicRead' },
);
