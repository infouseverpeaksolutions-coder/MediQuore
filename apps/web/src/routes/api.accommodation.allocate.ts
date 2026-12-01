import type { AllocationType, HousekeepingStatus } from '@prisma/client';
import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import { clientAddress } from '@/lib/rate-limit.server';
import { allocateBedTransaction, updateHousekeepingStatus } from '@/services/accommodation.server';
import { requireHospitalAccess } from '@/services/tenant-guard.server';

type AllocateBody = {
	action?: 'allocate' | 'housekeeping';
	hospitalId?: string;
	branchId?: string;
	bedId?: string;
	roomId?: string;
	housekeepingStatus?: HousekeepingStatus;
	admissionId?: string;
	allocationType?: AllocationType;
	notes?: string;
};

const VALID_TYPES = new Set<AllocationType>(['PATIENT', 'ATTENDANT', 'STAFF', 'RESERVATION']);
const VALID_HOUSEKEEPING = new Set<HousekeepingStatus>(['CLEAN', 'DIRTY', 'INSPECTING', 'MAINTENANCE']);

export const action = withApi(async ({ request }) => {
	if (request.method !== 'POST') {
		return apiError(405, 'Method not allowed');
	}

	const body = await readJsonBody<AllocateBody>(request);
	const ctx = await requireHospitalAccess(request, body.hospitalId, 'accommodation.manage');
	const branchId = body.branchId ?? ctx.branchId;
	const ipAddress = clientAddress(request);

	if (body.action === 'housekeeping') {
		if (!body.roomId || !body.housekeepingStatus || !VALID_HOUSEKEEPING.has(body.housekeepingStatus)) {
			return apiError(400, 'roomId and valid housekeepingStatus (CLEAN, DIRTY, INSPECTING, MAINTENANCE) are required.');
		}

		await updateHousekeepingStatus({
			hospitalId: ctx.hospitalId,
			branchId,
			actorUserId: ctx.user.id,
			roomId: body.roomId,
			status: body.housekeepingStatus,
			ipAddress,
		});

		return json({ ok: true, roomId: body.roomId, housekeepingStatus: body.housekeepingStatus });
	}

	if (!body.bedId) {
		return apiError(400, 'bedId is required.');
	}

	const allocationType: AllocationType =
		body.allocationType && VALID_TYPES.has(body.allocationType) ? body.allocationType : 'PATIENT';

	const allocation = await allocateBedTransaction({
		hospitalId: ctx.hospitalId,
		branchId,
		actorUserId: ctx.user.id,
		bedId: body.bedId,
		admissionId: body.admissionId,
		allocationType,
		notes: body.notes,
		ipAddress,
	});

	return json({ ok: true, allocation });
});
