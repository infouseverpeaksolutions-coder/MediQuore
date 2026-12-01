import { useEffect, useMemo, useState } from 'react';
import authSession, { type SessionUserRecord } from '@/lib/auth-session';

/**
 * Session state for the signed-in MediQuore user backed by MySQL `user_sessions`.
 *
 * Keeps tokens in browser `localStorage` so public SSR GET responses remain cacheable
 * and identical across visitors while POST API endpoints verify sessions on the server.
 */
export function useAuth() {
	const [user, setUser] = useState<SessionUserRecord | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		setUser(authSession.getRecord());
		setIsLoading(false);
		void authSession.refresh();

		return authSession.onChange(() => {
			setUser(authSession.getRecord());
		});
	}, []);

	return useMemo(
		() => ({
			user,
			isAuthed: Boolean(user),
			isLoading,
			login: async (email: string, password: string) => {
				const res = await fetch('/api/auth/login', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ email, password }),
				});
				const data = (await res.json().catch(() => null)) as
					| { error?: string; token?: string; record?: SessionUserRecord }
					| null;
				if (!res.ok || !data?.token || !data?.record) {
					throw new Error(data?.error || 'Unable to sign in.');
				}
				authSession.setSession(data.token, data.record);
				return data;
			},
			signup: async (email: string, password: string, extraFields: Record<string, unknown> = {}) => {
				const res = await fetch('/api/auth/signup', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ email, password, name: extraFields.name ?? email.split('@')[0] }),
				});
				const data = (await res.json().catch(() => null)) as
					| { error?: string; token?: string; record?: SessionUserRecord }
					| null;
				if (!res.ok || !data?.token || !data?.record) {
					throw new Error(data?.error || 'Unable to create account.');
				}
				authSession.setSession(data.token, data.record);
				return data;
			},
			logout: () => {
				const token = authSession.getToken();
				authSession.clear();
				if (token) {
					void fetch('/api/auth/logout', {
						method: 'POST',
						headers: { Authorization: `Bearer ${token}` },
					}).catch(() => {});
				}
			},
		}),
		[user, isLoading],
	);
}
