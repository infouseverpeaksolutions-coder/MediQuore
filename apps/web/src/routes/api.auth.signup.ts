import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import { clientAddress } from '@/lib/rate-limit.server';
import { signupAccount } from '@/services/auth.server';

type SignupBody = {
	name?: string;
	email?: string;
	password?: string;
};

export const action = withApi(async ({ request }) => {
	if (request.method !== 'POST') {
		return apiError(405, 'Method not allowed');
	}

	const body = await readJsonBody<SignupBody>(request);
	const name = body.name?.trim() ?? '';
	const email = body.email?.trim() ?? '';
	const password = body.password ?? '';

	if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
		return apiError(400, 'Please enter your name, a valid email address, and an 8+ character password.');
	}

	const result = await signupAccount({
		name,
		email,
		password,
		ipAddress: clientAddress(request),
		userAgent: request.headers.get('user-agent'),
	});

	return json({ token: result.token, record: result.user }, { status: 201 });
});
