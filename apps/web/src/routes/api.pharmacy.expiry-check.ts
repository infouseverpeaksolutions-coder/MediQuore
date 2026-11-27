import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import { runDailyExpiryCheck } from '@/services/pharmacy.server';
import { requireHospitalAccess } from '@/services/tenant-guard.server';

type ExpiryCheckBody = {
	hospitalId?: string;
};

export const action = withApi(async ({ request }) => {
	if (request.method !== 'POST') {
		return apiError(405, 'Method not allowed');
	}

	const body = await readJsonBody<ExpiryCheckBody>(request).catch(() => ({} as ExpiryCheckBody));
	const ctx = await requireHospitalAccess(request, body.hospitalId, 'pharmacy.read');

	const summary = await runDailyExpiryCheck({
		hospitalId: ctx.hospitalId,
		actorUserId: ctx.user.id,
	});

	return json({ ok: true, hospitalId: ctx.hospitalId, summary });
});
