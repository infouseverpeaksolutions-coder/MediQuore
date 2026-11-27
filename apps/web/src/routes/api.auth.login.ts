import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import { clientAddress } from '@/lib/rate-limit.server';
import { loginWithEmailPassword } from '@/services/auth.server';

type LoginBody = {
	email?: string;
	password?: string;
};

export const action = withApi(async ({ request }) => {
	if (request.method !== 'POST') {
		return apiError(405, 'Method not allowed');
	}

	const body = await readJsonBody<LoginBody>(request);
	const email = body.email?.trim() ?? '';
	const password = body.password ?? '';

	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
		return apiError(400, 'Enter a valid email address and password (min 8 characters).');
	}

	const result = await loginWithEmailPassword({
		email,
		password,
		ipAddress: clientAddress(request),
		userAgent: request.headers.get('user-agent'),
	});

	return json({ token: result.token, record: result.user });
});
