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
const REFRESH_COOLDOWN_MS = 30_000;
const listeners = new Set<() => void>();
let inFlightRefresh: Promise<void> | null = null;
let lastRefreshedAt = 0;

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

const authSession = {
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
		try {
			window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, record }));
		} catch {
			// Ignore storage quota/privacy mode failures
		}
		lastRefreshedAt = Date.now();
		notify();
	},

	clear(): void {
		if (typeof window === 'undefined') return;
		try {
			window.localStorage.removeItem(STORAGE_KEY);
		} catch {
			// Ignore storage errors
		}
		lastRefreshedAt = 0;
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

	async refresh(options: { force?: boolean } = {}): Promise<void> {
		if (typeof window === 'undefined') return;
		const token = this.getToken();
		if (!token) return;

		if (!options.force && Date.now() - lastRefreshedAt < REFRESH_COOLDOWN_MS) {
			return;
		}
		if (inFlightRefresh) {
			return inFlightRefresh;
		}

		inFlightRefresh = (async () => {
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
					const data = (await res.json().catch(() => null)) as { record?: SessionUserRecord } | null;
					lastRefreshedAt = Date.now();
					if (data?.record) {
						this.setSession(token, data.record);
					}
				}
			} catch {
				// Ignore transient offline errors
			} finally {
				inFlightRefresh = null;
			}
		})();

		return inFlightRefresh;
	},
};

export default authSession;
