import { redirect } from 'react-router';
import authSession from '@/lib/auth-session';

/**
 * Guard a protected route using the browser-persisted MySQL session token inside `clientLoader`.
 * Server `loader` remains session-agnostic so edge caching never leaks per-user state.
 */
export function requireAuth(redirectTo = '/login') {
	const record = authSession.getRecord();

	if (!authSession.isValid || !record) {
		throw redirect(redirectTo);
	}

	return record;
}

export default requireAuth;
