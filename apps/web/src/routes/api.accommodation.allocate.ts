import type { AllocationType } from '@prisma/client';
import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import { clientAddress } from '@/lib/rate-limit.server';
import { allocateBedTransaction } from '@/services/accommodation.server';
import { requireHospitalAccess } from '@/services/tenant-guard.server';

type AllocateBody = {
	hospitalId?: string;
	branchId?: string;
	bedId?: string;
	admissionId?: string;
	allocationType?: AllocationType;
	notes?: string;
};

const VALID_TYPES = new Set<AllocationType>(['PATIENT', 'ATTENDANT', 'STAFF', 'RESERVATION']);

export const action = withApi(async ({ request }) => {
	if (request.method !== 'POST') {
		return apiError(405, 'Method not allowed');
	}

	const body = await readJsonBody<AllocateBody>(request);
	const ctx = await requireHospitalAccess(request, body.hospitalId, 'accommodation.manage');

	if (!body.bedId) {
		return apiError(400, 'bedId is required.');
	}

	const allocationType: AllocationType =
		body.allocationType && VALID_TYPES.has(body.allocationType) ? body.allocationType : 'PATIENT';

	const allocation = await allocateBedTransaction({
		hospitalId: ctx.hospitalId,
		branchId: body.branchId ?? ctx.branchId,
		actorUserId: ctx.user.id,
		bedId: body.bedId,
		admissionId: body.admissionId,
		allocationType,
		notes: body.notes,
		ipAddress: clientAddress(request),
	});

	return json({ ok: true, allocation });
});
