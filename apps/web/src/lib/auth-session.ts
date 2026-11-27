export type SessionUserRecord = {
	id: string;
	email: string;
	name: string;
	verified: boolean;
	isSuperAdmin: boolean;
	hospitalId: string | null;
	branchId: string | null;
	roles: string[];
	permissions: string[];
};

type StoredSession = {
	token: string;
	record: SessionUserRecord;
};

const STORAGE_KEY = 'mq_auth_session';
const listeners = new Set<() => void>();

function readStorage(): StoredSession | null {
	if (typeof window === 'undefined') return null;
	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw) as Partial<StoredSession>;
		if (typeof parsed.token === 'string' && parsed.record && typeof parsed.record.id === 'string') {
			return { token: parsed.token, record: parsed.record };
		}
		return null;
	} catch {
		return null;
	}
}

function notify() {
	for (const listener of listeners) {
		listener();
	}
}

export const authSession = {
	getToken(): string {
		return readStorage()?.token ?? '';
	},

	getRecord(): SessionUserRecord | null {
		return readStorage()?.record ?? null;
	},

	get isValid(): boolean {
		const current = readStorage();
		return Boolean(current?.token && current?.record?.id);
	},

	setSession(token: string, record: SessionUserRecord): void {
		if (typeof window === 'undefined') return;
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, record }));
		notify();
	},

	clear(): void {
		if (typeof window === 'undefined') return;
		window.localStorage.removeItem(STORAGE_KEY);
		notify();
	},

	onChange(cb: () => void): () => void {
		listeners.add(cb);
		const onStorage = (ev: StorageEvent) => {
			if (ev.key === STORAGE_KEY) cb();
		};
		if (typeof window !== 'undefined') {
			window.addEventListener('storage', onStorage);
		}
		return () => {
			listeners.delete(cb);
			if (typeof window !== 'undefined') {
				window.removeEventListener('storage', onStorage);
			}
		};
	},

	async refresh(): Promise<void> {
		if (typeof window === 'undefined') return;
		const token = this.getToken();
		if (!token) return;

		try {
			const res = await fetch('/api/auth/me', {
				method: 'POST',
				headers: { Authorization: `Bearer ${token}` },
			});
			if (res.status === 401) {
				this.clear();
				return;
			}
			if (res.ok) {
				const data = (await res.json()) as { record?: SessionUserRecord };
				if (data.record) {
					this.setSession(token, data.record);
				}
			}
		} catch {
			// Ignore transient offline errors
		}
	},
};

export default authSession;
