import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import { db, isDatabaseConfigured } from '@/lib/db.server';
import { clientAddress } from '@/lib/rate-limit.server';
import { createPublicAppointmentRequest } from '@/services/portal.server';

const MOBILE_REGEX = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;

type PublicAppointmentBody = {
	doctorSlug?: string;
	patientName?: string;
	patientMobile?: string;
	patientEmail?: string;
	preferredMode?: 'IN_CLINIC' | 'TELECONSULT';
	preferredDate?: string;
	preferredSlot?: string;
	notes?: string;
};

export const loader = withApi(async ({ request }) => {
	if (!isDatabaseConfigured()) {
		return json({ doctors: [] });
	}

	const url = new URL(request.url);
	const specialty = url.searchParams.get('specialty')?.trim() || undefined;
	const city = url.searchParams.get('city')?.trim() || undefined;

	const doctors = await db.publicDoctorProfile.findMany({
		where: {
			isPublished: true,
			...(specialty ? { specialty } : {}),
			...(city ? { city } : {}),
		},
		include: {
			bookingLinks: { where: { isActive: true }, select: { slug: true, path: true } },
		},
		take: 50,
	});

	return json({ doctors });
});

export const action = withApi(async ({ request }) => {
	if (request.method !== 'POST') {
		return apiError(405, 'Method not allowed');
	}

	const body = await readJsonBody<PublicAppointmentBody>(request);
	const patientName = body.patientName?.trim() ?? '';
	const patientMobile = body.patientMobile?.trim().replaceAll(/\s+/g, '') ?? '';

	if (patientName.length < 2 || !MOBILE_REGEX.test(patientMobile)) {
		return apiError(400, 'Patient name and valid 10-digit mobile number are required.');
	}

	const mode = body.preferredMode === 'TELECONSULT' ? 'TELECONSULT' : 'IN_CLINIC';
	const result = await createPublicAppointmentRequest({
		doctorSlug: body.doctorSlug?.trim(),
		patientName,
		patientMobile,
		patientEmail: body.patientEmail?.trim(),
		preferredMode: mode,
		preferredDate: body.preferredDate,
		preferredSlot: body.preferredSlot?.trim(),
		notes: body.notes?.trim(),
		ipAddress: clientAddress(request),
	});

	return json({
		ok: true,
		requestCode: result.requestCode,
		message: 'Appointment request recorded for clinic coordinator confirmation.',
	});
});
