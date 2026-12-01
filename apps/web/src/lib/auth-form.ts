import authSession, { type SessionUserRecord } from '@/lib/auth-session';
import { isValidEmail } from '@/lib/validation';

export function safeNext(value: string | null): string {
	return value && value.startsWith('/') && !value.startsWith('//') && !value.includes('\\') ? value : '/subscriptions';
}

export async function submitAuth(request: Request, mode: 'login' | 'signup' | 'reset') {
	const form = await request.formData();
	const email = String(form.get('email') || '').trim();
	const password = String(form.get('password') || '');
	const name = String(form.get('name') || '').trim();

	if (!isValidEmail(email)) {
		return { error: 'Please enter a valid email address.', success: false };
	}
	if (mode !== 'reset' && (password.length < 8 || password.length > 128)) {
		return { error: 'Your password must be between 8 and 128 characters.', success: false };
	}
	if (mode === 'signup' && (!name || form.get('consent') !== 'on')) {
		return { error: 'Please enter your name and confirm that you are 18 or over and accept the terms.', success: false };
	}

	try {
		if (mode === 'reset') {
			const res = await fetch('/api/auth/reset', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ email }),
			});
			if (!res.ok) {
				const body = (await res.json().catch(() => null)) as { error?: string } | null;
				return { success: false, error: body?.error || 'We couldn’t send your reset link. Please try again in a moment.' };
			}
			return { success: true, error: '' };
		}

		const endpoint = mode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
		const res = await fetch(endpoint, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(mode === 'signup' ? { name, email, password } : { email, password }),
		});
		const data = (await res.json().catch(() => null)) as
			| { error?: string; token?: string; record?: SessionUserRecord }
			| null;

		if (!res.ok || !data?.token || !data?.record) {
			const fallback =
				mode === 'login'
					? 'We couldn’t sign you in. Check your email and password and try again.'
					: 'We couldn’t create your account. Please check your details or try signing in if you already have an account.';
			const msg = res.status === 429 ? 'Too many attempts. Please wait a moment before trying again.' : data?.error || fallback;
			return { success: false, error: msg };
		}

		authSession.setSession(data.token, data.record);
		return { success: true, error: '', next: safeNext(String(form.get('next') || '')) };
	} catch {
		return {
			success: false,
			error: mode === 'reset'
				? 'We couldn’t send your reset link. Please try again in a moment.'
				: 'Network error while authenticating. Please try again.',
		};
	}
}
