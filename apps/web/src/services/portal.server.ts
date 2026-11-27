import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { apiError } from '@/lib/api.server';
import { db, isDatabaseConfigured } from '@/lib/db.server';
import { createNotification, recordAuditLog } from '@/services/audit.server';

export async function saveDemoRequest(params: {
	doctorName: string;
	mobile: string;
	email?: string;
	clinicName?: string;
	city?: string;
	specialty?: string;
	timeWindow?: string;
	sourcePath?: string;
	ipAddress?: string | null;
}): Promise<{ leadId: string; persisted: boolean }> {
	const leadId = `MQ-DEMO-${randomUUID().slice(0, 8).toUpperCase()}`;

	if (!isDatabaseConfigured()) {
		return { leadId, persisted: false };
	}

	const created = await db.$transaction(async (tx) => {
		const row = await tx.demoRequest.create({
			data: {
				leadCode: leadId,
				doctorName: params.doctorName,
				mobile: params.mobile,
				email: params.email || null,
				clinicName: params.clinicName || null,
				city: params.city || null,
				specialty: params.specialty || null,
				timeWindow: params.timeWindow || null,
				sourcePath: params.sourcePath || '/',
			},
		});

		await createNotification({
			tx,
			recipientRole: 'FOUNDER_OPS',
			category: 'DEMO_ALERT',
			channel: 'WHATSAPP_AND_EMAIL',
			title: `New Demo Request (${leadId})`,
			message: `${params.clinicName || 'Clinic'} (${params.city || 'India'}) requested a walkthrough for ${params.specialty || 'Outpatient EMR'}.`,
			metadata: { leadId, sourcePath: params.sourcePath || '/' },
		});

		await recordAuditLog({
			tx,
			action: 'PORTAL_DEMO_REQUEST_CREATED',
			entityType: 'demo_requests',
			entityId: row.id,
			metadata: { leadId, specialty: params.specialty || 'unspecified' },
			ipAddress: params.ipAddress,
		});

		return row;
	});

	return { leadId: created.leadCode, persisted: true };
}

export async function savePlanCheckout(params: {
	planId: string;
	planName: string;
	billingCycle: string;
	gateway: string;
	baseAmountInr: number;
	gstAmountInr: number;
	totalAmountInr: number;
	doctorName: string;
	clinicName: string;
	mobile: string;
	email: string;
	userId?: string | null;
	ipAddress?: string | null;
}): Promise<{ paymentRef: string; persisted: boolean }> {
	const paymentRef = `MQ-PAY-${randomUUID().slice(0, 8).toUpperCase()}`;

	if (!isDatabaseConfigured()) {
		return { paymentRef, persisted: false };
	}

	await db.$transaction(async (tx) => {
		const catalog = await tx.subscriptionPlanCatalog.findUnique({ where: { slug: params.planId } });

		const subscription = await tx.subscription.create({
			data: {
				userId: params.userId ?? null,
				planCode: params.planId,
				planName: params.planName,
				billingCycle: params.billingCycle,
				baseAmountInr: params.baseAmountInr,
				gstAmountInr: params.gstAmountInr,
				totalAmountInr: params.totalAmountInr,
				status: 'PENDING_HANDOVER',
			},
		});

		// Store zero raw card/CVV/bank fields per PRD-1 Section 5.
		const transaction = await tx.paymentTransaction.create({
			data: {
				paymentRef,
				subscriptionId: subscription.id,
				planCatalogId: catalog?.id ?? null,
				planSlug: params.planId,
				planName: params.planName,
				billingCycle: params.billingCycle,
				gateway: params.gateway.toUpperCase(),
				baseAmountInr: params.baseAmountInr,
				gstAmountInr: params.gstAmountInr,
				totalAmountInr: params.totalAmountInr,
				doctorName: params.doctorName,
				clinicName: params.clinicName,
				mobile: params.mobile,
				email: params.email,
				status: 'INITIATED',
			},
		});

		await tx.credentialHandover.create({
			data: {
				transactionId: transaction.id,
				subscriptionId: subscription.id,
				doctorEmail: params.email,
				doctorMobile: params.mobile,
				status: 'PENDING_VERIFICATION',
				slaWindow: '2-4 business hours',
			},
		});

		await tx.clinicRegistration.create({
			data: {
				userId: params.userId ?? null,
				doctorName: params.doctorName,
				clinicName: params.clinicName,
				mobile: params.mobile,
				email: params.email,
				verificationStatus: 'PENDING',
			},
		});

		await createNotification({
			tx,
			recipientRole: 'FOUNDER_OPS',
			category: 'PAYMENT_INITIATED',
			channel: 'WHATSAPP_AND_EMAIL',
			title: `Plan Checkout Initiated (${paymentRef})`,
			message: `${params.planName} (${params.billingCycle}) via ${params.gateway} — Total ₹${params.totalAmountInr}. Manual Phase-1 credential handover pending.`,
			metadata: { paymentRef, planSlug: params.planId, gateway: params.gateway },
		});

		await recordAuditLog({
			tx,
			actorUserId: params.userId ?? null,
			action: 'PORTAL_CHECKOUT_INITIATED',
			entityType: 'payment_transactions',
			entityId: transaction.id,
			metadata: { paymentRef, planSlug: params.planId, totalAmountInr: params.totalAmountInr },
			ipAddress: params.ipAddress,
		});
	});

	return { paymentRef, persisted: true };
}

export function verifyWebhookSignature(params: {
	rawBody: string;
	signature: string;
	gateway: 'RAZORPAY' | 'CASHFREE';
}): boolean {
	const secret =
		params.gateway === 'RAZORPAY'
			? process.env.RAZORPAY_WEBHOOK_SECRET?.trim()
			: process.env.CASHFREE_WEBHOOK_SECRET?.trim();

	if (!secret || !params.signature) return false;

	const expectedHex = createHmac('sha256', secret).update(params.rawBody).digest('hex');
	const a = Buffer.from(expectedHex);
	const b = Buffer.from(params.signature.trim());
	return a.length === b.length && timingSafeEqual(a, b);
}

export async function processVerifiedPaymentWebhook(params: {
	gateway: 'RAZORPAY' | 'CASHFREE';
	eventId: string;
	eventType: string;
	paymentRef: string;
	gatewayPaymentId?: string;
	gatewayOrderId?: string;
	signatureVerified: boolean;
}) {
	if (!isDatabaseConfigured()) {
		throw apiError(503, 'Database connection is not configured yet.');
	}

	return db.$transaction(async (tx) => {
		const duplicate = await tx.paymentWebhookEvent.findUnique({ where: { eventId: params.eventId } });
		if (duplicate) {
			return { alreadyProcessed: true, paymentRef: params.paymentRef };
		}

		const txn = await tx.paymentTransaction.findUnique({ where: { paymentRef: params.paymentRef } });

		await tx.paymentWebhookEvent.create({
			data: {
				transactionId: txn?.id ?? null,
				gateway: params.gateway,
				eventId: params.eventId,
				eventType: params.eventType,
				paymentRef: params.paymentRef,
				signatureVerified: params.signatureVerified,
				status: params.signatureVerified ? 'VERIFIED' : 'REJECTED_SIGNATURE',
				processedAt: new Date(),
			},
		});

		if (!params.signatureVerified) {
			throw apiError(401, 'Invalid payment webhook signature.');
		}

		if (txn && (params.eventType === 'payment.captured' || params.eventType === 'PAYMENT_SUCCESS_WEBHOOK')) {
			await tx.paymentTransaction.update({
				where: { id: txn.id },
				data: {
					status: 'PAID',
					gatewayPaymentId: params.gatewayPaymentId ?? txn.gatewayPaymentId,
					gatewayOrderId: params.gatewayOrderId ?? txn.gatewayOrderId,
				},
			});

			await tx.credentialHandover.updateMany({
				where: { transactionId: txn.id, status: 'PENDING_VERIFICATION' },
				data: { status: 'PAYMENT_VERIFIED' },
			});

			await createNotification({
				tx,
				recipientRole: 'FOUNDER_OPS',
				category: 'PAYMENT_VERIFIED',
				channel: 'WHATSAPP_AND_EMAIL',
				title: `Payment Verified: Manual Handover Due (${params.paymentRef})`,
				message: `Verified settlement for ${txn.planName}. Complete practitioner verification and deliver md.mediquore.com credentials within 2–4 business hours.`,
				metadata: { paymentRef: params.paymentRef, transactionId: txn.id },
			});

			await recordAuditLog({
				tx,
				action: 'PORTAL_PAYMENT_WEBHOOK_VERIFIED',
				entityType: 'payment_transactions',
				entityId: txn.id,
				metadata: { paymentRef: params.paymentRef, gateway: params.gateway },
			});
		}

		return { alreadyProcessed: false, paymentRef: params.paymentRef };
	});
}

export async function recordManualCredentialHandover(params: {
	paymentRef: string;
	adminUserId: string;
	workspaceUrl?: string;
	notes?: string;
}) {
	if (!isDatabaseConfigured()) {
		throw apiError(503, 'Database connection is not configured yet.');
	}

	return db.$transaction(async (tx) => {
		const txn = await tx.paymentTransaction.findUnique({ where: { paymentRef: params.paymentRef } });
		if (!txn) {
			throw apiError(404, 'Payment transaction reference not found.');
		}

		const now = new Date();
		const updated = await tx.credentialHandover.update({
			where: { transactionId: txn.id },
			data: {
				status: 'DELIVERED',
				verifiedByUserId: params.adminUserId,
				workspaceUrl: params.workspaceUrl || 'https://md.mediquore.com',
				issuedAt: now,
				deliveredAt: now,
				notes: params.notes ?? 'Manual credentials issued and delivered via WhatsApp & email.',
			},
		});

		if (txn.subscriptionId) {
			const periodEnd = new Date(now);
			if (txn.billingCycle === 'annual') {
				periodEnd.setUTCFullYear(periodEnd.getUTCFullYear() + 1);
			} else {
				periodEnd.setUTCMonth(periodEnd.getUTCMonth() + 1);
			}
			await tx.subscription.update({
				where: { id: txn.subscriptionId },
				data: {
					status: 'ACTIVE',
					currentPeriodStart: now,
					currentPeriodEnd: periodEnd,
				},
			});
		}

		await recordAuditLog({
			tx,
			actorUserId: params.adminUserId,
			action: 'PORTAL_CREDENTIAL_HANDOVER_DELIVERED',
			entityType: 'credential_handovers',
			entityId: updated.id,
			metadata: { paymentRef: params.paymentRef, issuedAt: now.toISOString() },
		});

		return updated;
	});
}

export async function saveContactSubmission(params: {
	name: string;
	email: string;
	topic: string;
	message: string;
	ipAddress?: string | null;
}): Promise<{ ticketId: string; persisted: boolean }> {
	const ticketId = `MQ-SUP-${randomUUID().slice(0, 8).toUpperCase()}`;

	if (!isDatabaseConfigured()) {
		return { ticketId, persisted: false };
	}

	const created = await db.$transaction(async (tx) => {
		const row = await tx.contactSubmission.create({
			data: {
				ticketCode: ticketId,
				name: params.name,
				email: params.email,
				topic: params.topic,
				message: params.message,
			},
		});

		await createNotification({
			tx,
			recipientRole: 'SUPPORT_OPS',
			category: 'CONTACT_INQUIRY',
			title: `New Contact Ticket (${ticketId})`,
			message: `Topic: ${params.topic}`,
			metadata: { ticketId, topic: params.topic },
		});

		await recordAuditLog({
			tx,
			action: 'PORTAL_CONTACT_CREATED',
			entityType: 'contact_submissions',
			entityId: row.id,
			metadata: { ticketId, topic: params.topic },
			ipAddress: params.ipAddress,
		});

		return row;
	});

	return { ticketId: created.ticketCode, persisted: true };
}

export async function createPublicAppointmentRequest(params: {
	doctorSlug?: string;
	patientName: string;
	patientMobile: string;
	patientEmail?: string;
	preferredMode: 'IN_CLINIC' | 'TELECONSULT';
	preferredDate?: string;
	preferredSlot?: string;
	notes?: string;
	ipAddress?: string | null;
}): Promise<{ requestCode: string }> {
	if (!isDatabaseConfigured()) {
		throw apiError(503, 'Database connection is not configured yet.');
	}

	const requestCode = `MQ-APT-${randomUUID().slice(0, 8).toUpperCase()}`;

	await db.$transaction(async (tx) => {
		const doctor = params.doctorSlug
			? await tx.publicDoctorProfile.findFirst({ where: { slug: params.doctorSlug, isPublished: true } })
			: null;
		const bookingLink = doctor
			? await tx.publicBookingLink.findFirst({ where: { publicDoctorId: doctor.id, isActive: true } })
			: null;

		const created = await tx.publicAppointmentRequest.create({
			data: {
				requestCode,
				publicDoctorId: doctor?.id ?? null,
				bookingLinkId: bookingLink?.id ?? null,
				patientName: params.patientName,
				patientMobile: params.patientMobile,
				patientEmail: params.patientEmail ?? null,
				preferredMode: params.preferredMode,
				preferredDate: params.preferredDate ? new Date(params.preferredDate) : null,
				preferredSlot: params.preferredSlot ?? null,
				notes: params.notes ?? null,
			},
		});

		await createNotification({
			tx,
			recipientRole: 'CLINIC_COORDINATOR',
			category: 'PUBLIC_APPOINTMENT_REQUEST',
			title: `New Public Appointment Request (${requestCode})`,
			message: `${params.preferredMode} appointment request received for coordinator callback.`,
			metadata: { requestCode, doctorSlug: params.doctorSlug ?? 'general' },
		});

		await recordAuditLog({
			tx,
			action: 'PORTAL_APPOINTMENT_REQUEST_CREATED',
			entityType: 'public_appointment_requests',
			entityId: created.id,
			metadata: { requestCode, preferredMode: params.preferredMode },
			ipAddress: params.ipAddress,
		});
	});

	return { requestCode };
}
