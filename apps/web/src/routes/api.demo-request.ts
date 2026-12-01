import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import logger from '@/lib/logger.server';
import { clientAddress } from '@/lib/rate-limit.server';
import { isValidEmail, isValidIndianMobile, normalizeIndianMobile } from '@/lib/validation';
import { saveDemoRequest } from '@/services/portal.server';

type DemoPayload = {
	doctorName?: string;
	mobile?: string;
	email?: string;
	clinicName?: string;
	city?: string;
	specialty?: string;
	timeWindow?: string;
	sourcePath?: string;
};

export const action = withApi(async ({ request }) => {
	if (request.method !== 'POST') {
		return apiError(405, 'Method not allowed');
	}

	const body = await readJsonBody<DemoPayload>(request, 64 * 1024);
	const doctorName = body.doctorName?.trim() ?? '';
	const mobile = normalizeIndianMobile(body.mobile ?? '');
	const email = body.email?.trim() || undefined;
	const clinicName = body.clinicName?.trim() || undefined;
	const city = body.city?.trim() || undefined;
	const specialty = body.specialty?.trim() || undefined;
	const timeWindow = body.timeWindow?.trim() || undefined;
	const sourcePath = body.sourcePath?.trim() || undefined;

	if (doctorName.length < 2 || doctorName.length > 160) {
		return apiError(400, 'Doctor name must be between 2 and 160 characters.');
	}
	if (!isValidIndianMobile(mobile)) {
		return apiError(400, 'A valid 10-digit Indian mobile / WhatsApp number is required.');
	}
	if (email && !isValidEmail(email)) {
		return apiError(400, 'Please provide a valid email address.');
	}
	if ((clinicName && clinicName.length > 180) || (city && city.length > 100) || (specialty && specialty.length > 120) || (timeWindow && timeWindow.length > 120)) {
		return apiError(400, 'One or more optional fields exceed the allowed character limit.');
	}

	const { leadId, persisted } = await saveDemoRequest({
		doctorName,
		mobile,
		email,
		clinicName,
		city,
		specialty,
		timeWindow,
		sourcePath,
		ipAddress: clientAddress(request),
	});

	// PII-scrubbed audit log per PRD Section 5
	logger.info(
		`[demo-request] leadId=${leadId} persisted=${persisted} specialty=${specialty || 'unspecified'} city=${city || 'unspecified'}`,
	);

	return json({
		ok: true,
		leadId,
		callbackWindow: 'Within 2–4 business hours',
	});
});
