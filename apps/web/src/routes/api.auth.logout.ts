import { apiError, json, withApi } from '@/lib/api.server';
import { revokeBearerSession } from '@/services/auth.server';

export const action = withApi(async ({ request }) => {
	if (request.method !== 'POST') {
		return apiError(405, 'Method not allowed');
	}

	await revokeBearerSession(request);
	return json({ ok: true });
});
