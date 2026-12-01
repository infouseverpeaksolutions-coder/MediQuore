import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import { db, isDatabaseConfigured } from '@/lib/db.server';
import { clientAddress } from '@/lib/rate-limit.server';
import { isValidEmail, isValidIndianMobile, normalizeIndianMobile } from '@/lib/validation';
import { createPublicAppointmentRequest } from '@/services/portal.server';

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

export const loader = withApi(
	async ({ request }) => {
		const cacheHeaders = { 'Cache-Control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=600' };

		if (!isDatabaseConfigured()) {
			return json({ doctors: [] }, { headers: cacheHeaders });
		}

		const url = new URL(request.url);
		const specialty = url.searchParams.get('specialty')?.trim().slice(0, 120) || undefined;
		const city = url.searchParams.get('city')?.trim().slice(0, 100) || undefined;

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

		return json({ doctors }, { headers: cacheHeaders });
	},
	{ rateLimitTier: 'publicRead' },
);

export const action = withApi(async ({ request }) => {
	if (request.method !== 'POST') {
		return apiError(405, 'Method not allowed');
	}

	const body = await readJsonBody<PublicAppointmentBody>(request, 64 * 1024);
	const patientName = body.patientName?.trim() ?? '';
	const patientMobile = normalizeIndianMobile(body.patientMobile ?? '');
	const patientEmail = body.patientEmail?.trim() || undefined;
	const preferredDate = body.preferredDate?.trim() || undefined;
	const preferredSlot = body.preferredSlot?.trim() || undefined;
	const notes = body.notes?.trim() || undefined;
	const doctorSlug = body.doctorSlug?.trim() || undefined;

	if (patientName.length < 2 || patientName.length > 160 || !isValidIndianMobile(patientMobile)) {
		return apiError(400, 'Patient name (2–160 chars) and valid 10-digit mobile number are required.');
	}
	if (patientEmail && !isValidEmail(patientEmail)) {
		return apiError(400, 'Please enter a valid patient email address.');
	}
	if (preferredDate) {
		const parsed = new Date(preferredDate);
		const year = parsed.getUTCFullYear();
		if (Number.isNaN(parsed.getTime()) || year < 1900 || year > 2100) {
			return apiError(400, 'Invalid preferredDate format.');
		}
	}
	if ((preferredSlot && preferredSlot.length > 60) || (notes && notes.length > 300) || (doctorSlug && doctorSlug.length > 100)) {
		return apiError(400, 'One or more fields exceed the allowed character limit.');
	}

	const mode = body.preferredMode === 'TELECONSULT' ? 'TELECONSULT' : 'IN_CLINIC';
	const result = await createPublicAppointmentRequest({
		doctorSlug,
		patientName,
		patientMobile,
		patientEmail,
		preferredMode: mode,
		preferredDate,
		preferredSlot,
		notes,
		ipAddress: clientAddress(request),
	});

	return json({
		ok: true,
		requestCode: result.requestCode,
		message: 'Appointment request recorded for clinic coordinator confirmation.',
	});
});
