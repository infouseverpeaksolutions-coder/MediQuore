import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import { clientAddress } from '@/lib/rate-limit.server';
import { isValidEmail } from '@/lib/validation';
import { signupAccount } from '@/services/auth.server';

type SignupBody = {
	name?: string;
	email?: string;
	password?: string;
};

export const action = withApi(
	async ({ request }) => {
		if (request.method !== 'POST') {
			return apiError(405, 'Method not allowed');
		}

		const body = await readJsonBody<SignupBody>(request, 64 * 1024);
		const name = body.name?.trim() ?? '';
		const email = body.email?.trim() ?? '';
		const password = body.password ?? '';

		if (name.length < 2 || name.length > 160 || !isValidEmail(email) || password.length < 8 || password.length > 128) {
			return apiError(400, 'Please enter your name (2–160 chars), a valid email address, and an 8–128 character password.');
		}

		const result = await signupAccount({
			name,
			email,
			password,
			ipAddress: clientAddress(request),
			userAgent: request.headers.get('user-agent'),
		});

		return json({ token: result.token, record: result.user }, { status: 201 });
	},
	{ rateLimitTier: 'auth' },
);
