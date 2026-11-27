import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import { listBatchesWithExpiryAlerts } from '@/services/pharmacy.server';
import { requireHospitalAccess } from '@/services/tenant-guard.server';

type ListBatchesBody = {
	hospitalId?: string;
	branchId?: string;
};

export const action = withApi(async ({ request }) => {
	if (request.method !== 'POST') {
		return apiError(405, 'Method not allowed');
	}

	const body = await readJsonBody<ListBatchesBody>(request).catch(() => ({} as ListBatchesBody));
	const ctx = await requireHospitalAccess(request, body.hospitalId, 'pharmacy.read');

	const batches = await listBatchesWithExpiryAlerts({
		hospitalId: ctx.hospitalId,
		branchId: body.branchId ?? ctx.branchId,
	});

	return json({ ok: true, hospitalId: ctx.hospitalId, batches });
});
