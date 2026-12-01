import { randomUUID } from 'node:crypto';
import { subscriptionPlans } from '@/data/mediquore';
import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import { createCashfreeOrder, isCashfreeConfigured } from '@/lib/cashfree.server';
import logger from '@/lib/logger.server';
import { clientAddress } from '@/lib/rate-limit.server';
import { siteOrigin } from '@/lib/site-origin.server';
import {
	calculateGstBreakup,
	isValidEmail,
	isValidIndianMobile,
	normalizeIndianMobile,
} from '@/lib/validation';
import { verifyBearerSession } from '@/services/auth.server';
import { savePlanCheckout } from '@/services/portal.server';

type CheckoutPayload = {
	planId?: string;
	billingCycle?: string;
	doctorName?: string;
	clinicName?: string;
	mobile?: string;
	email?: string;
};

export const action = withApi(async ({ request }) => {
	if (request.method !== 'POST') {
		return apiError(405, 'Method not allowed');
	}

	const body = await readJsonBody<CheckoutPayload>(request, 64 * 1024);
	const doctorName = body.doctorName?.trim() ?? '';
	const clinicName = body.clinicName?.trim() ?? '';
	const mobile = normalizeIndianMobile(body.mobile ?? '');
	const email = body.email?.trim() ?? '';

	if (doctorName.length < 2 || doctorName.length > 160 || clinicName.length < 2 || clinicName.length > 180) {
		return apiError(400, 'Doctor name (2–160 chars) and clinic name (2–180 chars) are required.');
	}
	if (!isValidIndianMobile(mobile)) {
		return apiError(400, 'A valid 10-digit WhatsApp / mobile number is required.');
	}
	if (!isValidEmail(email)) {
		return apiError(400, 'A valid email address is required.');
	}

	// Derive authoritative plan pricing & 18% GST on the server rather than trusting client totals.
	const plan = subscriptionPlans.find((item) => item.id === body.planId);
	if (!plan) {
		return apiError(400, 'Invalid subscription plan selected.');
	}

	const billingCycle = body.billingCycle === 'monthly' ? 'monthly' : 'annual';
	const gateway = 'Cashfree';
	const pricing = calculateGstBreakup(billingCycle === 'monthly' ? plan.monthlyInr : plan.annualInr);
	const paymentRef = `MQ-PAY-${randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}`;

	let cashfreeOrder: Awaited<ReturnType<typeof createCashfreeOrder>> = null;
	if (isCashfreeConfigured()) {
		const origin = siteOrigin(request);
		const returnParams = new URLSearchParams({
			plan: plan.name,
			cycle: billingCycle,
			gateway,
			total: String(pricing.totalAmountInr),
			clinic: clinicName,
		});
		const returnUrl = `${origin}/checkout/success?order_id={order_id}&${returnParams.toString()}`;

		try {
			cashfreeOrder = await createCashfreeOrder({
				orderId: paymentRef,
				amountInr: pricing.totalAmountInr,
				customerIdSeed: `mq_${mobile}`,
				customerName: doctorName,
				customerEmail: email,
				customerPhone: mobile,
				returnUrl,
				orderNote: `${plan.name} (${billingCycle}) — ${clinicName}`,
			});
		} catch (error) {
			return apiError(
				502,
				error instanceof Error ? error.message : 'Unable to connect to Cashfree Payments right now.',
			);
		}
	}

	const sessionUser = await verifyBearerSession(request);
	const { persisted } = await savePlanCheckout({
		paymentRef,
		planId: plan.id,
		planName: plan.name,
		billingCycle,
		gateway,
		gatewayOrderId: cashfreeOrder?.cfOrderId ?? null,
		baseAmountInr: pricing.baseAmountInr,
		gstAmountInr: pricing.gstAmountInr,
		totalAmountInr: pricing.totalAmountInr,
		doctorName,
		clinicName,
		mobile,
		email,
		userId: sessionUser?.id ?? null,
		ipAddress: clientAddress(request),
	});

	// PII-scrubbed log: no phone, email, or payment instrument fields stored or logged
	logger.info(
		`[plan-checkout] ref=${paymentRef} persisted=${persisted} plan=${plan.id} cycle=${billingCycle} gateway=${gateway} cashfreeSession=${Boolean(cashfreeOrder?.paymentSessionId)} totalInr=${pricing.totalAmountInr}`,
	);

	return json({
		ok: true,
		paymentRef,
		gateway,
		paymentSessionId: cashfreeOrder?.paymentSessionId ?? null,
		cashfreeMode: cashfreeOrder?.mode ?? null,
		handoverWindow: '2–4 business hours via WhatsApp & email',
	});
});
