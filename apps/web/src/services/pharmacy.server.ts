import { Prisma } from '@prisma/client';
import { apiError } from '@/lib/api.server';
import { db } from '@/lib/db.server';
import { createNotification, recordAuditLog } from '@/services/audit.server';

export type ExpiryAlertLevel = 'EXPIRED' | 'CRITICAL' | 'UPCOMING' | 'SAFE';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function startOfUtcDay(date: Date = new Date()): Date {
	return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

/**
 * Classifies batch expiry:
 * - EXPIRED: expiryDate < today
 * - CRITICAL: within 30 days
 * - UPCOMING: 31 to 60 days
 * - SAFE: more than 60 days
 */
export function classifyBatchExpiry(expiryDate: Date, referenceDate: Date = new Date()): {
	level: ExpiryAlertLevel;
	daysRemaining: number;
} {
	const todayUtc = startOfUtcDay(referenceDate).getTime();
	const expiryUtc = startOfUtcDay(expiryDate).getTime();
	const daysRemaining = Math.floor((expiryUtc - todayUtc) / MS_PER_DAY);

	if (daysRemaining < 0) return { level: 'EXPIRED', daysRemaining };
	if (daysRemaining <= 30) return { level: 'CRITICAL', daysRemaining };
	if (daysRemaining <= 60) return { level: 'UPCOMING', daysRemaining };
	return { level: 'SAFE', daysRemaining };
}

export async function listBatchesWithExpiryAlerts(params: {
	hospitalId: string;
	branchId?: string | null;
}) {
	const batches = await db.medicineBatch.findMany({
		where: {
			hospitalId: params.hospitalId,
			...(params.branchId ? { branchId: params.branchId } : {}),
		},
		include: {
			medicine: true,
			supplier: true,
		},
		orderBy: { expiryDate: 'asc' },
	});

	return batches.map((batch) => {
		const expiryStatus = classifyBatchExpiry(batch.expiryDate);
		return {
			id: batch.id,
			medicineId: batch.medicineId,
			medicineName: batch.medicine.name,
			sku: batch.medicine.sku,
			batchNumber: batch.batchNumber,
			manufacturingDate: batch.manufacturingDate.toISOString().slice(0, 10),
			expiryDate: batch.expiryDate.toISOString().slice(0, 10),
			purchaseDate: batch.purchaseDate.toISOString().slice(0, 10),
			availableQuantity: batch.availableQuantity,
			supplierName: batch.supplier?.name ?? 'Unassigned',
			alertLevel: expiryStatus.level,
			daysRemaining: expiryStatus.daysRemaining,
			isBlockedForDispense: expiryStatus.level === 'EXPIRED' || batch.isBlocked,
		};
	});
}

/**
 * Automated daily expiry check generating dashboard alerts for Expired, Critical (<=30d), and Upcoming (<=60d) batches.
 */
export async function runDailyExpiryCheck(params: {
	hospitalId: string;
	actorUserId?: string | null;
}) {
	const todayUtc = startOfUtcDay();
	const windowEnd = new Date(todayUtc.getTime() + 60 * MS_PER_DAY);

	const expiringBatches = await db.medicineBatch.findMany({
		where: {
			hospitalId: params.hospitalId,
			availableQuantity: { gt: 0 },
			expiryDate: { lte: windowEnd },
		},
		include: { medicine: true },
		orderBy: { expiryDate: 'asc' },
	});

	const summary = { expired: 0, critical: 0, upcoming: 0 };

	for (const batch of expiringBatches) {
		const { level, daysRemaining } = classifyBatchExpiry(batch.expiryDate, todayUtc);
		if (level === 'EXPIRED') {
			summary.expired += 1;
			if (!batch.isBlocked) {
				await db.medicineBatch.update({
					where: { id: batch.id },
					data: { isBlocked: true },
				});
			}
		} else if (level === 'CRITICAL') {
			summary.critical += 1;
		} else if (level === 'UPCOMING') {
			summary.upcoming += 1;
		}

		if (level !== 'SAFE') {
			await createNotification({
				hospitalId: params.hospitalId,
				recipientRole: 'PHARMACY_MANAGER',
				category: 'PHARMACY_EXPIRY',
				title: `${level}: ${batch.medicine.name} (Batch ${batch.batchNumber})`,
				message:
					level === 'EXPIRED'
						? `Batch ${batch.batchNumber} expired ${Math.abs(daysRemaining)} day(s) ago and is blocked from dispensing.`
						: `Batch ${batch.batchNumber} (${batch.availableQuantity} units) expires in ${daysRemaining} day(s).`,
				metadata: { batchId: batch.id, medicineId: batch.medicineId, alertLevel: level },
			});
		}
	}

	await recordAuditLog({
		hospitalId: params.hospitalId,
		actorUserId: params.actorUserId ?? null,
		action: 'PHARMACY_DAILY_EXPIRY_CHECK',
		entityType: 'medicine_batches',
		entityId: params.hospitalId,
		metadata: summary,
	});

	return summary;
}

export type DispenseLineInput = {
	medicineId: string;
	quantity: number;
	batchId?: string;
};

/**
 * FEFO (First Expiry, First Out) transactional dispensing & billing.
 * Automatically blocks expired or manually blocked batches on the server inside the DB transaction.
 */
export async function dispenseMedicineFefo(params: {
	hospitalId: string;
	branchId?: string | null;
	actorUserId: string;
	patientId?: string | null;
	prescriptionId?: string | null;
	items: DispenseLineInput[];
	ipAddress?: string | null;
}) {
	if (!params.items.length) {
		throw apiError(400, 'At least one medicine item is required for dispensing.');
	}

	const todayUtc = startOfUtcDay();

	return db.$transaction(async (tx) => {
		const allocatedLines: Array<{
			medicineId: string;
			medicineBatchId: string;
			batchNumber: string;
			description: string;
			quantity: number;
			unitPrice: Prisma.Decimal;
			lineTotal: Prisma.Decimal;
		}> = [];

		let subtotal = new Prisma.Decimal(0);

		for (const reqItem of params.items) {
			if (!Number.isInteger(reqItem.quantity) || reqItem.quantity <= 0) {
				throw apiError(400, 'Dispense quantity must be a positive integer.');
			}

			const medicine = await tx.medicine.findFirst({
				where: { id: reqItem.medicineId, hospitalId: params.hospitalId, isActive: true },
			});
			if (!medicine) {
				throw apiError(404, `Medicine not found for authorized hospital.`);
			}

			if (reqItem.batchId) {
				const selected = await tx.medicineBatch.findFirst({
					where: {
						id: reqItem.batchId,
						hospitalId: params.hospitalId,
						medicineId: medicine.id,
						...(params.branchId ? { branchId: params.branchId } : {}),
					},
				});

				if (!selected) {
					throw apiError(404, 'Requested batch does not belong to this hospital/branch.');
				}

				const expiryState = classifyBatchExpiry(selected.expiryDate, todayUtc);
				if (expiryState.level === 'EXPIRED' || selected.isBlocked) {
					throw apiError(400, `Blocked: batch ${selected.batchNumber} is expired or quarantined.`);
				}

				if (selected.availableQuantity < reqItem.quantity) {
					throw apiError(400, `Insufficient stock in batch ${selected.batchNumber}.`);
				}

				const updated = await tx.medicineBatch.updateMany({
					where: { id: selected.id, availableQuantity: { gte: reqItem.quantity } },
					data: { availableQuantity: { decrement: reqItem.quantity } },
				});
				if (updated.count === 0) {
					throw apiError(409, 'Concurrent inventory modification detected; please retry.');
				}

				const unitPrice = selected.unitSellInr.greaterThan(0) ? selected.unitSellInr : medicine.unitPriceInr;
				const lineTotal = unitPrice.mul(reqItem.quantity);
				subtotal = subtotal.add(lineTotal);

				allocatedLines.push({
					medicineId: medicine.id,
					medicineBatchId: selected.id,
					batchNumber: selected.batchNumber,
					description: `${medicine.name} (Batch ${selected.batchNumber})`,
					quantity: reqItem.quantity,
					unitPrice,
					lineTotal,
				});
				continue;
			}

			// FEFO query: strictly exclude expired batches (`expiryDate >= todayUtc`) and sort earliest expiry first.
			const candidateBatches = await tx.medicineBatch.findMany({
				where: {
					hospitalId: params.hospitalId,
					...(params.branchId ? { branchId: params.branchId } : {}),
					medicineId: medicine.id,
					availableQuantity: { gt: 0 },
					isBlocked: false,
					expiryDate: { gte: todayUtc },
				},
				orderBy: { expiryDate: 'asc' },
			});

			let remaining = reqItem.quantity;
			for (const batch of candidateBatches) {
				if (remaining <= 0) break;
				const take = Math.min(remaining, batch.availableQuantity);
				const decremented = await tx.medicineBatch.updateMany({
					where: { id: batch.id, availableQuantity: { gte: take } },
					data: { availableQuantity: { decrement: take } },
				});
				if (decremented.count === 0) {
					throw apiError(409, 'Concurrent stock update occurred during FEFO dispense.');
				}

				const unitPrice = batch.unitSellInr.greaterThan(0) ? batch.unitSellInr : medicine.unitPriceInr;
				const lineTotal = unitPrice.mul(take);
				subtotal = subtotal.add(lineTotal);
				allocatedLines.push({
					medicineId: medicine.id,
					medicineBatchId: batch.id,
					batchNumber: batch.batchNumber,
					description: `${medicine.name} (FEFO Batch ${batch.batchNumber})`,
					quantity: take,
					unitPrice,
					lineTotal,
				});
				remaining -= take;
			}

			if (remaining > 0) {
				throw apiError(
					400,
					`Insufficient non-expired stock for ${medicine.name}; ${remaining} unit(s) unavailable.`,
				);
			}
		}

		const suffix = `${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
		const invoice = await tx.invoice.create({
			data: {
				hospitalId: params.hospitalId,
				branchId: params.branchId ?? null,
				patientId: params.patientId ?? null,
				invoiceNumber: `INV-PH-${suffix}`,
				subtotalInr: subtotal,
				gstAmountInr: new Prisma.Decimal(0),
				totalAmountInr: subtotal,
				paidAmountInr: subtotal,
				status: 'PAID',
				items: {
					create: allocatedLines.map((line) => ({
						category: 'PHARMACY',
						description: line.description,
						quantity: line.quantity,
						unitPriceInr: line.unitPrice,
						totalInr: line.lineTotal,
					})),
				},
			},
		});

		const sale = await tx.pharmacySale.create({
			data: {
				hospitalId: params.hospitalId,
				branchId: params.branchId ?? null,
				patientId: params.patientId ?? null,
				prescriptionId: params.prescriptionId ?? null,
				invoiceId: invoice.id,
				saleNumber: `SALE-${suffix}`,
				subtotalInr: subtotal,
				gstAmountInr: new Prisma.Decimal(0),
				totalAmountInr: subtotal,
				status: 'COMPLETED',
				items: {
					create: allocatedLines.map((line) => ({
						medicineId: line.medicineId,
						medicineBatchId: line.medicineBatchId,
						quantity: line.quantity,
						unitPriceInr: line.unitPrice,
						lineTotalInr: line.lineTotal,
					})),
				},
			},
			include: { items: true },
		});

		await recordAuditLog({
			tx,
			hospitalId: params.hospitalId,
			actorUserId: params.actorUserId,
			action: 'PHARMACY_DISPENSE_FEFO',
			entityType: 'pharmacy_sales',
			entityId: sale.id,
			metadata: {
				saleNumber: sale.saleNumber,
				invoiceId: invoice.id,
				itemCount: allocatedLines.length,
			},
			ipAddress: params.ipAddress,
		});

		return { sale, invoice };
	});
}
