import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import { clientAddress } from '@/lib/rate-limit.server';
import { requestPasswordReset } from '@/services/auth.server';

type ResetBody = {
	email?: string;
};

export const action = withApi(async ({ request }) => {
	if (request.method !== 'POST') {
		return apiError(405, 'Method not allowed');
	}

	const body = await readJsonBody<ResetBody>(request);
	const email = body.email?.trim() ?? '';
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
		return apiError(400, 'Please provide a valid email address.');
	}

	await requestPasswordReset(email, clientAddress(request));
	return json({ ok: true });
});
