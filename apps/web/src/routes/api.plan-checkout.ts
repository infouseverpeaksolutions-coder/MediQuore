import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import logger from '@/lib/logger.server';
import { clientAddress } from '@/lib/rate-limit.server';
import { verifyBearerSession } from '@/services/auth.server';
import { savePlanCheckout } from '@/services/portal.server';

type CheckoutPayload = {
	planId?: string;
	planName?: string;
	billingCycle?: string;
	gateway?: string;
	baseAmountInr?: number;
	gstAmountInr?: number;
	totalAmountInr?: number;
	doctorName?: string;
	clinicName?: string;
	mobile?: string;
	email?: string;
};

const MOBILE_REGEX = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;

export const action = withApi(async ({ request }) => {
	if (request.method !== 'POST') {
		return apiError(405, 'Method not allowed');
	}

	const body = await readJsonBody<CheckoutPayload>(request);
	const doctorName = body.doctorName?.trim() ?? '';
	const clinicName = body.clinicName?.trim() ?? '';
	const mobile = body.mobile?.trim().replaceAll(/\s+/g, '') ?? '';
	const email = body.email?.trim() ?? '';

	if (doctorName.length < 2 || clinicName.length < 2) {
		return apiError(400, 'Doctor name and clinic name are required.');
	}
	if (!MOBILE_REGEX.test(mobile)) {
		return apiError(400, 'A valid 10-digit WhatsApp / mobile number is required.');
	}
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
		return apiError(400, 'A valid email address is required.');
	}

	const sessionUser = await verifyBearerSession(request);
	const { paymentRef, persisted } = await savePlanCheckout({
		planId: body.planId || 'solo-starter',
		planName: body.planName || 'Starter Pack',
		billingCycle: body.billingCycle || 'annual',
		gateway: body.gateway || 'Razorpay',
		baseAmountInr: Number(body.baseAmountInr || 0),
		gstAmountInr: Number(body.gstAmountInr || 0),
		totalAmountInr: Number(body.totalAmountInr || 0),
		doctorName,
		clinicName,
		mobile,
		email,
		userId: sessionUser?.id ?? null,
		ipAddress: clientAddress(request),
	});

	// PII-scrubbed log: no phone, email, or payment instrument fields stored or logged
	logger.info(
		`[plan-checkout] ref=${paymentRef} persisted=${persisted} plan=${body.planId || 'unknown'} cycle=${body.billingCycle || 'annual'} gateway=${body.gateway || 'Razorpay'} totalInr=${body.totalAmountInr || 0}`,
	);

	return json({
		ok: true,
		paymentRef,
		handoverWindow: '2–4 business hours via WhatsApp & email',
	});
});
