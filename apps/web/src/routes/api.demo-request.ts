import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import logger from '@/lib/logger.server';
import { clientAddress } from '@/lib/rate-limit.server';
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

const MOBILE_REGEX = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;

export const action = withApi(async ({ request }) => {
	if (request.method !== 'POST') {
		return apiError(405, 'Method not allowed');
	}

	const body = await readJsonBody<DemoPayload>(request);
	const doctorName = body.doctorName?.trim() ?? '';
	const mobile = body.mobile?.trim().replaceAll(/\s+/g, '') ?? '';

	if (doctorName.length < 2) {
		return apiError(400, 'Doctor name is required.');
	}
	if (!MOBILE_REGEX.test(mobile)) {
		return apiError(400, 'A valid 10-digit Indian mobile / WhatsApp number is required.');
	}

	const { leadId, persisted } = await saveDemoRequest({
		doctorName,
		mobile,
		email: body.email?.trim(),
		clinicName: body.clinicName?.trim(),
		city: body.city?.trim(),
		specialty: body.specialty?.trim(),
		timeWindow: body.timeWindow?.trim(),
		sourcePath: body.sourcePath?.trim(),
		ipAddress: clientAddress(request),
	});

	// PII-scrubbed audit log per PRD Section 5
	logger.info(
		`[demo-request] leadId=${leadId} persisted=${persisted} specialty=${body.specialty || 'unspecified'} city=${body.city || 'unspecified'}`,
	);

	return json({
		ok: true,
		leadId,
		callbackWindow: 'Within 2–4 business hours',
	});
});
