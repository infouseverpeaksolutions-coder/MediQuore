import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import { clientAddress } from '@/lib/rate-limit.server';
import { processVerifiedPaymentWebhook, verifyWebhookSignature } from '@/services/portal.server';

type WebhookBody = {
	gateway?: 'RAZORPAY' | 'CASHFREE';
	eventId?: string;
	eventType?: string;
	paymentRef?: string;
	gatewayPaymentId?: string;
	gatewayOrderId?: string;
};

export const action = withApi(async ({ request }) => {
	if (request.method !== 'POST') {
		return apiError(405, 'Method not allowed');
	}

	const rawText = await request.text();
	let body: WebhookBody;
	try {
		body = JSON.parse(rawText) as WebhookBody;
	} catch {
		return apiError(400, 'Invalid JSON webhook payload.');
	}

	const gateway = body.gateway === 'CASHFREE' ? 'CASHFREE' : 'RAZORPAY';
	const signature =
		request.headers.get('x-razorpay-signature')
		?? request.headers.get('x-webhook-signature')
		?? '';

	const eventId = body.eventId?.trim();
	const eventType = body.eventType?.trim();
	const paymentRef = body.paymentRef?.trim();
	if (!eventId || !eventType || !paymentRef) {
		return apiError(400, 'eventId, eventType, and paymentRef are required.');
	}

	const signatureVerified = verifyWebhookSignature({ rawBody: rawText, signature, gateway });

	const result = await processVerifiedPaymentWebhook({
		gateway,
		eventId,
		eventType,
		paymentRef,
		gatewayPaymentId: body.gatewayPaymentId,
		gatewayOrderId: body.gatewayOrderId,
		signatureVerified,
	});

	await Promise.resolve(clientAddress(request));
	return json({ ok: true, ...result });
});
