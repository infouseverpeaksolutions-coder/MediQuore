/**
 * The Express app React Router runs in, and the realtime server next to it.
 *
 * `server.ts` loads this module through Vite in development and from the
 * server build in production, so everything that should reload with the
 * app's code is imported from here, not from `server.ts`.
 */
import { createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';
import { createRequestHandler } from '@react-router/express';
import express, { type Request as ExpressRequest, type Response as ExpressResponse } from 'express';
import { createRequestHandler as createWebRequestHandler } from 'react-router';
import { disconnectDatabase } from '@/lib/db.server';
import { htmlToMarkdown, prefersMarkdown } from '@/lib/markdown.server';
import { closeMailer } from '@/lib/mailer.server';
import { createRealtimeServer } from '@/lib/realtime.server';
import { realtime as realtimeDefinition } from '@/realtime/handler.server';

const gzipAsync = promisify(gzip);

const isProduction = process.env.NODE_ENV === 'production';
const SSR_CACHE_FRESH_MS = 60_000;
const SSR_CACHE_STALE_MS = 5 * 60_000;
const SSR_CACHE_MAX_ENTRIES = 200;
const SSR_CACHE_MAX_BODY_BYTES = 2 * 1024 * 1024;

const CACHEABLE_PUBLIC_PATHS = new Set([
	'/',
	'/platform',
	'/solutions',
	'/specialties',
	'/hospital',
	'/about',
	'/demo',
	'/plans',
	'/contact',
	'/login',
	'/signup',
	'/forgot-password',
	'/privacy',
	'/terms',
	'/refund-policy',
	'/accessibility',
	'/llms.txt',
	'/sitemap.xml',
	'/robots.txt',
]);

const TRACKING_PARAM_PREFIXES = ['utm_', 'fbclid', 'gclid', 'msclkid', '_ga', '_gl'];

type SsrCacheEntry = {
	status: number;
	headers: Array<[string, string]>;
	body: Buffer;
	gzipBody: Buffer;
	etag: string;
	freshUntil: number;
	staleUntil: number;
};

const ssrCache = new Map<string, SsrCacheEntry>();
const inFlightRenders = new Map<string, Promise<SsrCacheEntry | null>>();

function isTrackingParam(key: string): boolean {
	return TRACKING_PARAM_PREFIXES.some((prefix) => key.startsWith(prefix));
}

function buildSsrCacheKey(req: ExpressRequest): string | null {
	if (req.method !== 'GET' && req.method !== 'HEAD') return null;

	const pathname = req.path;
	if (!CACHEABLE_PUBLIC_PATHS.has(pathname)) return null;

	const host = (req.get('host') || 'localhost').toLowerCase();
	if (host.length > 255 || /[\r\n\s]/.test(host)) return null;

	const url = new URL(req.originalUrl, `http://${host}`);
	const keptParams: Array<[string, string]> = [];

	for (const [key, value] of url.searchParams.entries()) {
		if (isTrackingParam(key)) continue;

		if (pathname === '/plans' && (key === 'plan' || key === 'cycle')) {
			keptParams.push([key, value]);
			continue;
		}

		// Any non-tracking query parameter on non-/plans routes bypasses cache so dynamic queries are never conflated.
		return null;
	}

	keptParams.sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]));
	const canonicalQuery = keptParams.length > 0 ? `?${new URLSearchParams(keptParams).toString()}` : '';

	return `${host}|${pathname}${canonicalQuery}`;
}

function toWebRequest(req: ExpressRequest): Request {
	const host = req.get('host') || 'localhost';
	const headers = new Headers();

	for (const [key, value] of Object.entries(req.headers)) {
		if (!value) continue;
		if (Array.isArray(value)) {
			for (const item of value) headers.append(key, item);
		} else {
			headers.set(key, value);
		}
	}

	return new Request(`${req.protocol}://${host}${req.originalUrl}`, {
		method: req.method,
		headers,
	});
}

function setCachedEntry(key: string, entry: SsrCacheEntry): void {
	if (ssrCache.has(key)) {
		ssrCache.delete(key);
	} else if (ssrCache.size >= SSR_CACHE_MAX_ENTRIES) {
		const oldestKey = ssrCache.keys().next().value;
		if (oldestKey) ssrCache.delete(oldestKey);
	}
	ssrCache.set(key, entry);
}

async function renderAndCache(
	cacheKey: string,
	req: ExpressRequest,
	webHandler: (request: Request) => Promise<Response>,
): Promise<SsrCacheEntry | null> {
	const existing = inFlightRenders.get(cacheKey);
	if (existing) return existing;

	const promise = (async (): Promise<SsrCacheEntry | null> => {
		try {
			const response = await webHandler(toWebRequest(req));
			const cacheControl = response.headers.get('cache-control') ?? '';

			if (
				response.status !== 200 ||
				response.headers.has('set-cookie') ||
				cacheControl.includes('no-store') ||
				cacheControl.includes('private')
			) {
				return null;
			}

			const body = Buffer.from(await response.arrayBuffer());
			if (body.byteLength === 0 || body.byteLength > SSR_CACHE_MAX_BODY_BYTES) {
				return null;
			}

			const gzipBody = await gzipAsync(body);
			const etag = `W/"${createHash('sha1').update(body).digest('base64url')}"`;
			const headers: Array<[string, string]> = [];

			for (const [k, v] of response.headers.entries()) {
				const lower = k.toLowerCase();
				if (lower === 'content-length' || lower === 'content-encoding' || lower === 'transfer-encoding') {
					continue;
				}
				headers.push([k, v]);
			}

			const now = Date.now();
			const entry: SsrCacheEntry = {
				status: response.status,
				headers,
				body,
				gzipBody,
				etag,
				freshUntil: now + SSR_CACHE_FRESH_MS,
				staleUntil: now + SSR_CACHE_STALE_MS,
			};

			setCachedEntry(cacheKey, entry);
			return entry;
		} catch {
			return null;
		} finally {
			inFlightRenders.delete(cacheKey);
		}
	})();

	inFlightRenders.set(cacheKey, promise);
	return promise;
}

function sendCachedEntry(req: ExpressRequest, res: ExpressResponse, entry: SsrCacheEntry): void {
	res.status(entry.status);
	for (const [k, v] of entry.headers) {
		res.append(k, v);
	}
	res.setHeader('ETag', entry.etag);
	res.vary('Accept-Encoding');
	res.vary('Accept');

	if (req.headers['if-none-match'] === entry.etag) {
		res.status(304).end();
		return;
	}

	if (req.method === 'HEAD') {
		res.end();
		return;
	}

	const acceptEncoding = String(req.headers['accept-encoding'] ?? '');
	if (acceptEncoding.includes('gzip') && entry.gzipBody.byteLength < entry.body.byteLength) {
		res.setHeader('Content-Encoding', 'gzip');
		res.setHeader('Content-Length', String(entry.gzipBody.byteLength));
		res.end(entry.gzipBody);
		return;
	}

	res.setHeader('Content-Length', String(entry.body.byteLength));
	res.end(entry.body);
}

const buildLoader = () => import('virtual:react-router/server-build');

export const app = express();

app.disable('x-powered-by');

// Populate `x-real-ip` from the peer socket when no trusted proxy set it, keeping rate-limit buckets isolated per IP.
app.use((req, _res, next) => {
	if (!req.headers['x-real-ip'] && req.socket.remoteAddress) {
		req.headers['x-real-ip'] = req.socket.remoteAddress;
	}
	next();
});

if (isProduction) {
	const webHandler = createWebRequestHandler(buildLoader, process.env.NODE_ENV);

	app.use(async (req, res, next) => {
		const cacheKey = buildSsrCacheKey(req);
		if (!cacheKey) {
			next();
			return;
		}

		// Agents that ask for Markdown get the same page as Markdown, built from the cached HTML render.
		if (prefersMarkdown(req.headers.accept) && !/\.(txt|xml)$/.test(req.path)) {
			const entry = ssrCache.get(cacheKey) ?? await renderAndCache(cacheKey, req, webHandler);
			const contentType = entry?.headers.find(([k]) => k.toLowerCase() === 'content-type')?.[1] ?? '';

			if (entry && contentType.includes('text/html')) {
				const host = (req.get('host') || 'localhost').toLowerCase();
				const markdown = htmlToMarkdown(entry.body.toString('utf8'), `https://${host}`);

				res.status(200);
				res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
				res.setHeader('Cache-Control', 'public, max-age=300');
				res.setHeader('x-markdown-tokens', String(Math.ceil(markdown.length / 4)));
				res.vary('Accept');
				res.send(req.method === 'HEAD' ? undefined : markdown);
				return;
			}
		}

		const now = Date.now();
		const cached = ssrCache.get(cacheKey);
		if (cached && now < cached.staleUntil) {
			// Refresh LRU position
			ssrCache.delete(cacheKey);
			ssrCache.set(cacheKey, cached);

			if (now >= cached.freshUntil && !inFlightRenders.has(cacheKey)) {
				void renderAndCache(cacheKey, req, webHandler);
			}

			sendCachedEntry(req, res, cached);
			return;
		}

		const rendered = await renderAndCache(cacheKey, req, webHandler);
		if (rendered) {
			sendCachedEntry(req, res, rendered);
			return;
		}

		next();
	});
}

app.use(
	createRequestHandler({
		build: buildLoader,
		mode: process.env.NODE_ENV,
	}),
);

export const realtime = createRealtimeServer({ definition: realtimeDefinition });

export async function shutdown(): Promise<void> {
	closeMailer();
	await disconnectDatabase();
}
