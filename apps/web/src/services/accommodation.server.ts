import type { AllocationType, HousekeepingStatus } from '@prisma/client';
import { apiError } from '@/lib/api.server';
import { db } from '@/lib/db.server';
import { recordAuditLog } from '@/services/audit.server';

export async function allocateBedTransaction(params: {
	hospitalId: string;
	branchId?: string | null;
	actorUserId: string;
	bedId: string;
	admissionId?: string | null;
	allocationType: AllocationType;
	notes?: string;
	ipAddress?: string | null;
}) {
	return db.$transaction(async (tx) => {
		const bed = await tx.bed.findFirst({
			where: {
				id: params.bedId,
				hospitalId: params.hospitalId,
				...(params.branchId ? { branchId: params.branchId } : {}),
			},
			include: { room: true },
		});

		if (!bed) {
			throw apiError(404, 'Bed not found in the authorized hospital/branch.');
		}

		if (bed.status !== 'AVAILABLE' && bed.status !== 'RESERVED') {
			throw apiError(409, `Bed ${bed.bedNumber} is currently ${bed.status} and cannot be allocated.`);
		}

		if (bed.room.housekeepingStatus === 'MAINTENANCE') {
			throw apiError(409, `Room ${bed.room.roomNumber} is currently under maintenance.`);
		}

		// Verify admission belongs to this hospital and is active, then close prior bed allocation atomically.
		if (params.admissionId) {
			const admission = await tx.admission.findFirst({
				where: { id: params.admissionId, hospitalId: params.hospitalId },
				select: { id: true, status: true },
			});
			if (!admission) {
				throw apiError(404, 'Admission record not found in authorized hospital.');
			}
			if (admission.status === 'DISCHARGED') {
				throw apiError(409, 'Cannot allocate a bed to an already discharged admission.');
			}

			const previous = await tx.bedAllocation.findFirst({
				where: { hospitalId: params.hospitalId, admissionId: params.admissionId, isActive: true },
			});
			if (previous) {
				await Promise.all([
					tx.bedAllocation.update({
						where: { id: previous.id },
						data: { isActive: false, allocatedTo: new Date() },
					}),
					tx.bed.update({
						where: { id: previous.bedId },
						data: { status: 'AVAILABLE' },
					}),
					tx.room.update({
						where: { id: previous.roomId },
						data: { housekeepingStatus: 'DIRTY' },
					}),
				]);
			}
		}

		// Close any lingering reservation allocation on the target bed before assigning a new active allocation.
		if (bed.status === 'RESERVED') {
			await tx.bedAllocation.updateMany({
				where: { hospitalId: params.hospitalId, bedId: bed.id, isActive: true },
				data: { isActive: false, allocatedTo: new Date() },
			});
		}

		const nextBedStatus = params.allocationType === 'RESERVATION' ? 'RESERVED' : 'OCCUPIED';
		const updatedBed = await tx.bed.updateMany({
			where: { id: bed.id, status: { in: ['AVAILABLE', 'RESERVED'] } },
			data: { status: nextBedStatus },
		});
		if (updatedBed.count === 0) {
			throw apiError(409, 'Bed allocation conflict; please choose another bed.');
		}

		const allocation = await tx.bedAllocation.create({
			data: {
				hospitalId: params.hospitalId,
				branchId: bed.branchId,
				admissionId: params.admissionId ?? null,
				roomId: bed.roomId,
				bedId: bed.id,
				allocationType: params.allocationType,
				isActive: true,
				notes: params.notes ?? null,
			},
		});

		await recordAuditLog({
			tx,
			hospitalId: params.hospitalId,
			actorUserId: params.actorUserId,
			action: 'BED_ALLOCATE',
			entityType: 'bed_allocations',
			entityId: allocation.id,
			metadata: {
				bedId: bed.id,
				roomId: bed.roomId,
				allocationType: params.allocationType,
			},
			ipAddress: params.ipAddress,
		});

		return allocation;
	});
}

export async function updateHousekeepingStatus(params: {
	hospitalId: string;
	branchId?: string | null;
	actorUserId: string;
	roomId: string;
	status: HousekeepingStatus;
	ipAddress?: string | null;
}) {
	const updated = await db.room.updateMany({
		where: {
			id: params.roomId,
			hospitalId: params.hospitalId,
			...(params.branchId ? { branchId: params.branchId } : {}),
		},
		data: { housekeepingStatus: params.status },
	});
	if (updated.count === 0) {
		throw apiError(404, 'Room not found in the authorized hospital.');
	}

	await recordAuditLog({
		hospitalId: params.hospitalId,
		actorUserId: params.actorUserId,
		action: 'ROOM_HOUSEKEEPING_UPDATE',
		entityType: 'rooms',
		entityId: params.roomId,
		metadata: { status: params.status },
		ipAddress: params.ipAddress,
	});
}
