/**
 * Fixed-window rate limiter for `/api/*` resource routes.
 *
 * Counters live in this server process only. Never apply this to page routes —
 * a single page load fans out into many requests and would exhaust the window
 * immediately.
 *
 * `rate-limiter-flexible` does the counting and `ipaddr.js` parses the address.
 * What is left here is deciding which caller a request belongs to: the proxy's
 * `X-Real-IP`, with IPv6 grouped by /56 so a caller cannot rotate addresses for
 * a fresh window.
 */
import ipaddr from 'ipaddr.js';
import { RateLimiterMemory, RateLimiterRes } from 'rate-limiter-flexible';

const MS_PER_SECOND = 1000;
const WINDOW_SECONDS = 5 * 60;

export type RateLimitTier = 'health' | 'publicRead' | 'mutation' | 'auth' | 'webhook';

const TIER_LIMITS: Record<Exclude<RateLimitTier, 'health'>, number> = {
	publicRead: 600,
	mutation: 200,
	auth: 40,
	webhook: 2000,
};

export type RateLimitVerdict = {
	isLimited: boolean;
	limit: number;
	remaining: number;
	resetSeconds: number;
};

/** 7 bytes of a 16-byte address make up the /56 prefix. */
const IPV6_PREFIX_BYTES = 7;

/** The bucket an address counts under; the realtime server keys its per-visitor cap on it too. */
export const addressBucket = (address: string | undefined): string => {
	if (!address) {
		return 'unknown';
	}

	try {
		const parsed = ipaddr.parse(address);

		if (!(parsed instanceof ipaddr.IPv6)) {
			return address;
		}

		// IPv4 is counted per address, including when it arrives mapped into IPv6.
		if (parsed.isIPv4MappedAddress()) {
			return parsed.toIPv4Address().toString();
		}

		// A caller can rotate through their own allocation at will, so counting per
		// address would be trivial to sidestep. Bucket by /56 instead.
		return parsed.toByteArray().slice(0, IPV6_PREFIX_BYTES).join('.');
	} catch {
		// Not something we can parse as an address; count it under its literal value.
		return address;
	}
};

/**
 * The proxy in front of this server sets `X-Real-IP` to the client it resolved
 * (and `server/app.ts` falls back to the peer socket IP when absent).
 * Never `X-Forwarded-For`: each hop appends to it, so its left-most entry is
 * whatever the visitor sent. `undefined` only if neither proxy nor socket set it.
 */
export const clientAddress = (request: Request): string | undefined =>
	request.headers.get('x-real-ip')?.trim() || undefined;

/** Direct requests without an address share the `unknown` bucket. */
export const clientIdentifier = (request: Request): string => addressBucket(clientAddress(request));

const limiters = {
	publicRead: new RateLimiterMemory({ points: TIER_LIMITS.publicRead, duration: WINDOW_SECONDS }),
	mutation: new RateLimiterMemory({ points: TIER_LIMITS.mutation, duration: WINDOW_SECONDS }),
	auth: new RateLimiterMemory({ points: TIER_LIMITS.auth, duration: WINDOW_SECONDS }),
	webhook: new RateLimiterMemory({ points: TIER_LIMITS.webhook, duration: WINDOW_SECONDS }),
};

/**
 * Spending the budget rejects with the same result object a success resolves
 * with; anything else is the store failing and must not pass as a verdict.
 */
const consume = async (
	limiter: RateLimiterMemory,
	identifier: string,
): Promise<{ result: RateLimiterRes; isLimited: boolean }> => {
	try {
		return { result: await limiter.consume(identifier), isLimited: false };
	} catch (error) {
		if (error instanceof RateLimiterRes) {
			return { result: error, isLimited: true };
		}

		throw error;
	}
};

export const consumeRateLimit = async (
	identifier: string,
	tier: RateLimitTier = 'mutation',
): Promise<RateLimitVerdict> => {
	if (tier === 'health') {
		return {
			isLimited: false,
			limit: 0,
			remaining: 0,
			resetSeconds: 0,
		};
	}

	const limit = TIER_LIMITS[tier];
	const { result, isLimited } = await consume(limiters[tier], identifier);

	return {
		isLimited,
		limit,
		remaining: result.remainingPoints,
		resetSeconds: Math.max(0, Math.ceil(result.msBeforeNext / MS_PER_SECOND)),
	};
};

/** IETF draft `RateLimit-*` headers. */
export const rateLimitHeaders = (verdict: RateLimitVerdict): Record<string, string> => {
	const headers: Record<string, string> = {
		'RateLimit-Policy': `${verdict.limit};w=${WINDOW_SECONDS}`,
		'RateLimit-Limit': String(verdict.limit),
		'RateLimit-Remaining': String(verdict.remaining),
		'RateLimit-Reset': String(verdict.resetSeconds),
	};

	if (verdict.isLimited) {
		headers['Retry-After'] = String(verdict.resetSeconds);
	}

	return headers;
};
