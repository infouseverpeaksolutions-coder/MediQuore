import { createHmac, timingSafeEqual } from 'node:crypto';
import logger from '@/lib/logger.server';

type CashfreeMode = 'sandbox' | 'production';

export type CashfreeOrderResult = {
	cfOrderId: string;
	orderId: string;
	paymentSessionId: string;
	orderStatus: string;
	mode: CashfreeMode;
};

export type CashfreeOrderStatus = {
	cfOrderId: string;
	orderId: string;
	orderStatus: string;
	orderAmount: number;
};

const CASHFREE_API_VERSION = '2023-08-01';
const CASHFREE_TIMEOUT_MS = 12_000;

function getCredentials(): { appId: string; secretKey: string; mode: CashfreeMode } | null {
	const appId = process.env.CASHFREE_APP_ID?.trim() ?? '';
	const secretKey = process.env.CASHFREE_SECRET_KEY?.trim() ?? '';
	if (!appId || !secretKey) {
		return null;
	}

	const envMode = process.env.CASHFREE_ENV?.trim().toLowerCase();
	const mode: CashfreeMode =
		envMode === 'sandbox' || appId.toUpperCase().startsWith('TEST') ? 'sandbox' : 'production';

	return { appId, secretKey, mode };
}

export function isCashfreeConfigured(): boolean {
	return getCredentials() !== null;
}

function baseUrlFor(mode: CashfreeMode): string {
	return mode === 'sandbox' ? 'https://sandbox.cashfree.com/pg' : 'https://api.cashfree.com/pg';
}

function sanitizeCustomerId(raw: string): string {
	const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 48);
	return cleaned.length >= 2 ? cleaned : `mq_doc_${Date.now()}`;
}

export async function createCashfreeOrder(params: {
	orderId: string;
	amountInr: number;
	customerIdSeed: string;
	customerName: string;
	customerEmail: string;
	customerPhone: string;
	returnUrl: string;
	orderNote: string;
}): Promise<CashfreeOrderResult | null> {
	const creds = getCredentials();
	if (!creds) {
		return null;
	}

	const response = await fetch(`${baseUrlFor(creds.mode)}/orders`, {
		method: 'POST',
		signal: AbortSignal.timeout(CASHFREE_TIMEOUT_MS),
		headers: {
			'Content-Type': 'application/json',
			'x-api-version': CASHFREE_API_VERSION,
			'x-client-id': creds.appId,
			'x-client-secret': creds.secretKey,
		},
		body: JSON.stringify({
			order_id: params.orderId,
			order_amount: params.amountInr,
			order_currency: 'INR',
			customer_details: {
				customer_id: sanitizeCustomerId(params.customerIdSeed),
				customer_name: params.customerName.slice(0, 100),
				customer_email: params.customerEmail.slice(0, 100),
				customer_phone: params.customerPhone,
			},
			order_meta: {
				return_url: params.returnUrl,
			},
			order_note: params.orderNote.slice(0, 200),
		}),
	});

	const data = (await response.json().catch(() => ({}))) as {
		cf_order_id?: number | string;
		order_id?: string;
		payment_session_id?: string;
		order_status?: string;
		message?: string;
	};

	if (!response.ok || !data.payment_session_id || !data.order_id) {
		logger.error('[cashfree] Order creation failed', {
			status: response.status,
			message: data.message ?? 'unknown',
		});
		throw new Error(data.message || 'Unable to initiate Cashfree payment session.');
	}

	return {
		cfOrderId: String(data.cf_order_id ?? ''),
		orderId: data.order_id,
		paymentSessionId: data.payment_session_id,
		orderStatus: data.order_status ?? 'ACTIVE',
		mode: creds.mode,
	};
}

export async function fetchCashfreeOrder(orderId: string): Promise<CashfreeOrderStatus | null> {
	const creds = getCredentials();
	if (!creds) {
		return null;
	}

	const response = await fetch(`${baseUrlFor(creds.mode)}/orders/${encodeURIComponent(orderId)}`, {
		method: 'GET',
		signal: AbortSignal.timeout(CASHFREE_TIMEOUT_MS),
		headers: {
			'x-api-version': CASHFREE_API_VERSION,
			'x-client-id': creds.appId,
			'x-client-secret': creds.secretKey,
		},
	});

	if (!response.ok) {
		return null;
	}

	const data = (await response.json().catch(() => null)) as {
		cf_order_id?: number | string;
		order_id?: string;
		order_status?: string;
		order_amount?: number;
	} | null;

	if (!data?.order_id || !data.order_status) {
		return null;
	}

	return {
		cfOrderId: String(data.cf_order_id ?? ''),
		orderId: data.order_id,
		orderStatus: data.order_status,
		orderAmount: Number(data.order_amount ?? 0),
	};
}

export function verifyCashfreeWebhookSignature(params: {
	rawBody: string;
	signature: string;
	timestamp?: string | null;
}): boolean {
	const secret =
		process.env.CASHFREE_WEBHOOK_SECRET?.trim() ||
		process.env.CASHFREE_SECRET_KEY?.trim();

	if (!secret || !params.signature) {
		return false;
	}

	const trimmedSig = params.signature.trim();
	const ts = params.timestamp?.trim();

	// Cashfree PG v2023-08-01 signs `timestamp + rawBody` with HMAC-SHA256 in base64.
	if (ts) {
		const expectedBase64 = createHmac('sha256', secret).update(`${ts}${params.rawBody}`).digest('base64');
		const a = Buffer.from(expectedBase64);
		const b = Buffer.from(trimmedSig);
		return a.length === b.length && timingSafeEqual(a, b);
	}

	const expectedHex = createHmac('sha256', secret).update(params.rawBody).digest('hex');
	const aHex = Buffer.from(expectedHex);
	const bHex = Buffer.from(trimmedSig);
	return aHex.length === bHex.length && timingSafeEqual(aHex, bHex);
}
