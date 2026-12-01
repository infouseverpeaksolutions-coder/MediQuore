import { apiError, json, readTextBody, withApi } from '@/lib/api.server';
import { clientAddress } from '@/lib/rate-limit.server';
import { processVerifiedPaymentWebhook, verifyWebhookSignature } from '@/services/portal.server';

type CashfreeNativeWebhookBody = {
	type?: string;
	event_time?: string;
	data?: {
		order?: {
			order_id?: string;
			cf_order_id?: string | number;
			order_amount?: number;
		};
		payment?: {
			cf_payment_id?: string | number;
			payment_status?: string;
			payment_amount?: number;
		};
	};
	eventId?: string;
	eventType?: string;
	paymentRef?: string;
	gatewayPaymentId?: string;
	gatewayOrderId?: string;
};

export const action = withApi(
	async ({ request }) => {
		if (request.method !== 'POST') {
			return apiError(405, 'Method not allowed');
		}

		const rawText = await readTextBody(request, 512 * 1024);
		let body: CashfreeNativeWebhookBody;
		try {
			body = JSON.parse(rawText) as CashfreeNativeWebhookBody;
		} catch {
			return apiError(400, 'Invalid JSON webhook payload.');
		}

		const signature = request.headers.get('x-webhook-signature') ?? '';
		const timestamp = request.headers.get('x-webhook-timestamp');

		const eventType = (body.eventType ?? body.type ?? '').trim();
		const paymentRef = (body.paymentRef ?? body.data?.order?.order_id ?? '').trim();
		const gatewayPaymentId =
			body.gatewayPaymentId ??
			(body.data?.payment?.cf_payment_id !== undefined ? String(body.data.payment.cf_payment_id) : undefined);
		const gatewayOrderId =
			body.gatewayOrderId ??
			(body.data?.order?.cf_order_id !== undefined ? String(body.data.order.cf_order_id) : undefined);
		const rawAmount = body.data?.order?.order_amount ?? body.data?.payment?.payment_amount;
		const orderAmount = rawAmount !== undefined ? Number(rawAmount) : undefined;
		const paymentStatus = body.data?.payment?.payment_status?.trim().toUpperCase();
		const eventId =
			body.eventId?.trim() ||
			(paymentRef && eventType
				? `${paymentRef}:${eventType}:${body.event_time ?? gatewayPaymentId ?? timestamp ?? ''}`
				: '');

		if (!eventId || !eventType || !paymentRef) {
			return apiError(400, 'eventId, eventType, and paymentRef are required.');
		}

		const signatureVerified = verifyWebhookSignature({ rawBody: rawText, signature, timestamp });

		const result = await processVerifiedPaymentWebhook({
			gateway: 'CASHFREE',
			eventId,
			eventType,
			paymentRef,
			gatewayPaymentId,
			gatewayOrderId,
			orderAmount,
			paymentStatus,
			signatureVerified,
			ipAddress: clientAddress(request),
		});

		return json({ ok: true, ...result });
	},
	{ rateLimitTier: 'webhook' },
);
