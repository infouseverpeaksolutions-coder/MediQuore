import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import { clientAddress } from '@/lib/rate-limit.server';
import { dispenseMedicineFefo, type DispenseLineInput } from '@/services/pharmacy.server';
import { requireHospitalAccess } from '@/services/tenant-guard.server';

type DispenseBody = {
	hospitalId?: string;
	branchId?: string;
	patientId?: string;
	prescriptionId?: string;
	items?: DispenseLineInput[];
};

export const action = withApi(async ({ request }) => {
	if (request.method !== 'POST') {
		return apiError(405, 'Method not allowed');
	}

	const body = await readJsonBody<DispenseBody>(request);
	const ctx = await requireHospitalAccess(request, body.hospitalId, 'pharmacy.dispense');

	if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 100) {
		return apiError(400, 'Dispense items array (1–100 items) is required.');
	}

	const result = await dispenseMedicineFefo({
		hospitalId: ctx.hospitalId,
		branchId: body.branchId ?? ctx.branchId,
		actorUserId: ctx.user.id,
		patientId: body.patientId,
		prescriptionId: body.prescriptionId,
		items: body.items,
		ipAddress: clientAddress(request),
	});

	return json({ ok: true, ...result });
});
