import { randomUUID } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { apiError } from '@/lib/api.server';
import { verifyCashfreeWebhookSignature } from '@/lib/cashfree.server';
import { db, isDatabaseConfigured } from '@/lib/db.server';
import logger from '@/lib/logger.server';
import { createNotification, recordAuditLog } from '@/services/audit.server';
import {
	sendAppointmentRequestEmail,
	sendContactEmail,
	sendDemoRequestEmail,
	sendPlanCheckoutEmail,
} from '@/lib/mailer.server';

function shortCode(prefix: string): string {
	return `${prefix}-${randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}`;
}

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
	const leadId = shortCode('MQ-DEMO');

	if (!isDatabaseConfigured()) {
		void sendDemoRequestEmail({
			leadId,
			doctorName: params.doctorName,
			mobile: params.mobile,
			email: params.email,
			clinicName: params.clinicName,
			city: params.city,
			specialty: params.specialty,
			timeWindow: params.timeWindow,
			sourcePath: params.sourcePath,
		});
		return { leadId, persisted: false };
	}

	const created = await db.$transaction(async (tx) => {
		const row = await tx.demoRequest.create({
			data: {
				leadCode: leadId,
				doctorName: params.doctorName.slice(0, 160),
				mobile: params.mobile.slice(0, 32),
				email: params.email ? params.email.slice(0, 254) : null,
				clinicName: params.clinicName ? params.clinicName.slice(0, 180) : null,
				city: params.city ? params.city.slice(0, 100) : null,
				specialty: params.specialty ? params.specialty.slice(0, 120) : null,
				timeWindow: params.timeWindow ? params.timeWindow.slice(0, 120) : null,
				sourcePath: (params.sourcePath || '/').slice(0, 120),
			},
		});

		await Promise.all([
			createNotification({
				tx,
				recipientRole: 'FOUNDER_OPS',
				category: 'DEMO_ALERT',
				channel: 'WHATSAPP_AND_EMAIL',
				title: `New Demo Request (${leadId})`,
				message: `${params.clinicName || 'Clinic'} (${params.city || 'India'}) requested a walkthrough for ${params.specialty || 'Outpatient EMR'}.`,
				metadata: { leadId, sourcePath: params.sourcePath || '/' },
			}),
			recordAuditLog({
				tx,
				action: 'PORTAL_DEMO_REQUEST_CREATED',
				entityType: 'demo_requests',
				entityId: row.id,
				metadata: { leadId, specialty: params.specialty || 'unspecified' },
				ipAddress: params.ipAddress,
			}),
		]);

		return row;
	});

	// Fire-and-forget email notification — never blocks the response.
	void sendDemoRequestEmail({
		leadId: created.leadCode,
		doctorName: params.doctorName,
		mobile: params.mobile,
		email: params.email,
		clinicName: params.clinicName,
		city: params.city,
		specialty: params.specialty,
		timeWindow: params.timeWindow,
		sourcePath: params.sourcePath,
	});

	return { leadId: created.leadCode, persisted: true };
}

export async function savePlanCheckout(params: {
	paymentRef?: string;
	planId: string;
	planName: string;
	billingCycle: string;
	gateway?: string;
	gatewayOrderId?: string | null;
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
	const paymentRef = params.paymentRef || shortCode('MQ-PAY');
	const gateway = 'Cashfree';

	if (!isDatabaseConfigured()) {
		void sendPlanCheckoutEmail({
			paymentRef,
			planName: params.planName,
			billingCycle: params.billingCycle,
			gateway,
			totalAmountInr: params.totalAmountInr,
			doctorName: params.doctorName,
			clinicName: params.clinicName,
			mobile: params.mobile,
			email: params.email,
		});
		return { paymentRef, persisted: false };
	}

	await db.$transaction(async (tx) => {
		const catalog = await tx.subscriptionPlanCatalog.findUnique({
			where: { slug: params.planId },
			select: { id: true },
		});

		const subscription = await tx.subscription.create({
			data: {
				userId: params.userId ?? null,
				planCode: params.planId.slice(0, 60),
				planName: params.planName.slice(0, 140),
				billingCycle: params.billingCycle.slice(0, 20),
				baseAmountInr: params.baseAmountInr,
				gstAmountInr: params.gstAmountInr,
				totalAmountInr: params.totalAmountInr,
				status: 'PENDING_HANDOVER',
			},
			select: { id: true },
		});

		// Store zero raw card/CVV/bank fields per PRD-1 Section 5.
		const transaction = await tx.paymentTransaction.create({
			data: {
				paymentRef,
				subscriptionId: subscription.id,
				planCatalogId: catalog?.id ?? null,
				planSlug: params.planId.slice(0, 60),
				planName: params.planName.slice(0, 140),
				billingCycle: params.billingCycle.slice(0, 20),
				gateway: 'CASHFREE',
				gatewayOrderId: params.gatewayOrderId ?? null,
				baseAmountInr: params.baseAmountInr,
				gstAmountInr: params.gstAmountInr,
				totalAmountInr: params.totalAmountInr,
				doctorName: params.doctorName.slice(0, 160),
				clinicName: params.clinicName.slice(0, 180),
				mobile: params.mobile.slice(0, 32),
				email: params.email.slice(0, 254),
				status: 'INITIATED',
			},
			select: { id: true },
		});

		await Promise.all([
			tx.credentialHandover.create({
				data: {
					transactionId: transaction.id,
					subscriptionId: subscription.id,
					doctorEmail: params.email.slice(0, 254),
					doctorMobile: params.mobile.slice(0, 32),
					status: 'PENDING_VERIFICATION',
					slaWindow: '2-4 business hours',
				},
			}),
			tx.clinicRegistration.create({
				data: {
					userId: params.userId ?? null,
					doctorName: params.doctorName.slice(0, 160),
					clinicName: params.clinicName.slice(0, 180),
					mobile: params.mobile.slice(0, 32),
					email: params.email.slice(0, 254),
					verificationStatus: 'PENDING',
				},
			}),
			createNotification({
				tx,
				recipientRole: 'FOUNDER_OPS',
				category: 'PAYMENT_INITIATED',
				channel: 'WHATSAPP_AND_EMAIL',
				title: `Plan Checkout Initiated (${paymentRef})`,
				message: `${params.planName} (${params.billingCycle}) via ${gateway} — Total ₹${params.totalAmountInr}. Manual Phase-1 credential handover pending.`,
				metadata: { paymentRef, planSlug: params.planId, gateway },
			}),
			recordAuditLog({
				tx,
				actorUserId: params.userId ?? null,
				action: 'PORTAL_CHECKOUT_INITIATED',
				entityType: 'payment_transactions',
				entityId: transaction.id,
				metadata: { paymentRef, planSlug: params.planId, totalAmountInr: params.totalAmountInr },
				ipAddress: params.ipAddress,
			}),
		]);
	});

	void sendPlanCheckoutEmail({
		paymentRef,
		planName: params.planName,
		billingCycle: params.billingCycle,
		gateway,
		totalAmountInr: params.totalAmountInr,
		doctorName: params.doctorName,
		clinicName: params.clinicName,
		mobile: params.mobile,
		email: params.email,
	});

	return { paymentRef, persisted: true };
}

export function verifyWebhookSignature(params: {
	rawBody: string;
	signature: string;
	timestamp?: string | null;
}): boolean {
	return verifyCashfreeWebhookSignature({
		rawBody: params.rawBody,
		signature: params.signature,
		timestamp: params.timestamp,
	});
}

export async function processVerifiedPaymentWebhook(params: {
	gateway?: 'CASHFREE';
	eventId: string;
	eventType: string;
	paymentRef: string;
	gatewayPaymentId?: string;
	gatewayOrderId?: string;
	orderAmount?: number;
	paymentStatus?: string;
	signatureVerified: boolean;
	ipAddress?: string | null;
}) {
	const gateway = 'CASHFREE';
	if (!isDatabaseConfigured()) {
		throw apiError(503, 'Database connection is not configured yet.');
	}

	// Reject unverified signatures before inspecting/writing idempotency keys so
	// forged payloads cannot poison future genuine webhook eventIds.
	if (!params.signatureVerified) {
		await recordAuditLog({
			action: 'PORTAL_PAYMENT_WEBHOOK_REJECTED',
			entityType: 'payment_webhook_events',
			entityId: params.paymentRef,
			metadata: {
				eventId: params.eventId,
				gateway,
				eventType: params.eventType,
			},
			ipAddress: params.ipAddress,
		});
		throw apiError(401, 'Invalid payment webhook signature.');
	}

	try {
		return await db.$transaction(async (tx) => {
			const duplicate = await tx.paymentWebhookEvent.findUnique({
				where: { eventId: params.eventId },
				select: { id: true },
			});
			if (duplicate) {
				return { alreadyProcessed: true, paymentRef: params.paymentRef };
			}

			const txn = await tx.paymentTransaction.findUnique({ where: { paymentRef: params.paymentRef } });

			await tx.paymentWebhookEvent.create({
				data: {
					transactionId: txn?.id ?? null,
					gateway,
					eventId: params.eventId.slice(0, 120),
					eventType: params.eventType.slice(0, 80),
					paymentRef: params.paymentRef.slice(0, 60),
					signatureVerified: true,
					status: 'VERIFIED',
					processedAt: new Date(),
				},
			});

			const isSuccessEvent =
				(params.eventType === 'PAYMENT_SUCCESS_WEBHOOK' || params.eventType === 'ORDER_PAID') &&
				(!params.paymentStatus || params.paymentStatus === 'SUCCESS' || params.paymentStatus === 'PAID');
			const isFailureEvent =
				params.eventType === 'PAYMENT_FAILED_WEBHOOK' ||
				params.eventType === 'PAYMENT_USER_DROPPED_WEBHOOK' ||
				params.eventType === 'ORDER_EXPIRED';

			if (txn && isSuccessEvent) {
				const amountMatches =
					params.orderAmount === undefined ||
					!Number.isFinite(params.orderAmount) ||
					Math.round(params.orderAmount) === txn.totalAmountInr;

				if (!amountMatches) {
					logger.warn(`[webhook] Amount mismatch for ${params.paymentRef}: expected ${txn.totalAmountInr}, got ${params.orderAmount}`);
					await recordAuditLog({
						tx,
						action: 'PORTAL_PAYMENT_AMOUNT_MISMATCH',
						entityType: 'payment_transactions',
						entityId: txn.id,
						metadata: { paymentRef: params.paymentRef, expected: txn.totalAmountInr, received: params.orderAmount },
					});
					return { alreadyProcessed: false, paymentRef: params.paymentRef };
				}

				await Promise.all([
					tx.paymentTransaction.update({
						where: { id: txn.id },
						data: {
							status: 'PAID',
							gatewayPaymentId: params.gatewayPaymentId ?? txn.gatewayPaymentId,
							gatewayOrderId: params.gatewayOrderId ?? txn.gatewayOrderId,
						},
					}),
					tx.credentialHandover.updateMany({
						where: { transactionId: txn.id, status: 'PENDING_VERIFICATION' },
						data: { status: 'PAYMENT_VERIFIED' },
					}),
					createNotification({
						tx,
						recipientRole: 'FOUNDER_OPS',
						category: 'PAYMENT_VERIFIED',
						channel: 'WHATSAPP_AND_EMAIL',
						title: `Payment Verified: Manual Handover Due (${params.paymentRef})`,
						message: `Verified settlement for ${txn.planName}. Complete practitioner verification and deliver md.mediquore.com credentials within 2–4 business hours.`,
						metadata: { paymentRef: params.paymentRef, transactionId: txn.id },
					}),
					recordAuditLog({
						tx,
						action: 'PORTAL_PAYMENT_WEBHOOK_VERIFIED',
						entityType: 'payment_transactions',
						entityId: txn.id,
						metadata: { paymentRef: params.paymentRef, gateway },
					}),
				]);
			} else if (txn && isFailureEvent && txn.status === 'INITIATED') {
				await tx.paymentTransaction.update({
					where: { id: txn.id },
					data: {
						status: 'FAILED',
						gatewayPaymentId: params.gatewayPaymentId ?? txn.gatewayPaymentId,
					},
				});
			}

			return { alreadyProcessed: false, paymentRef: params.paymentRef };
		});
	} catch (error) {
		if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
			return { alreadyProcessed: true, paymentRef: params.paymentRef };
		}
		throw error;
	}
}

export async function syncCashfreeOrderReturnStatus(params: {
	orderId: string;
	orderStatus: string;
	cfOrderId?: string;
	orderAmount?: number;
}): Promise<void> {
	if (!isDatabaseConfigured()) {
		return;
	}

	await db.$transaction(async (tx) => {
		const txn = await tx.paymentTransaction.findUnique({ where: { paymentRef: params.orderId } });
		if (!txn) return;

		if (params.orderStatus === 'PAID' && txn.status !== 'PAID') {
			const amountMatches =
				params.orderAmount === undefined ||
				!Number.isFinite(params.orderAmount) ||
				Math.round(params.orderAmount) === txn.totalAmountInr;
			if (!amountMatches) {
				logger.warn(`[cashfree-return] Amount mismatch for ${params.orderId}: expected ${txn.totalAmountInr}, got ${params.orderAmount}`);
				return;
			}

			await Promise.all([
				tx.paymentTransaction.update({
					where: { id: txn.id },
					data: {
						status: 'PAID',
						gatewayOrderId: params.cfOrderId || txn.gatewayOrderId,
					},
				}),
				tx.credentialHandover.updateMany({
					where: { transactionId: txn.id, status: 'PENDING_VERIFICATION' },
					data: { status: 'PAYMENT_VERIFIED' },
				}),
				createNotification({
					tx,
					recipientRole: 'FOUNDER_OPS',
					category: 'PAYMENT_VERIFIED',
					channel: 'WHATSAPP_AND_EMAIL',
					title: `Cashfree Payment Verified (${params.orderId})`,
					message: `Verified settlement for ${txn.planName}. Complete practitioner verification and deliver md.mediquore.com credentials within 2–4 business hours.`,
					metadata: { paymentRef: params.orderId, transactionId: txn.id },
				}),
				recordAuditLog({
					tx,
					action: 'PORTAL_CASHFREE_RETURN_VERIFIED',
					entityType: 'payment_transactions',
					entityId: txn.id,
					metadata: { paymentRef: params.orderId, orderStatus: params.orderStatus },
				}),
			]);
		} else if (
			(params.orderStatus === 'EXPIRED' || params.orderStatus === 'TERMINATED') &&
			txn.status === 'INITIATED'
		) {
			await tx.paymentTransaction.update({
				where: { id: txn.id },
				data: { status: 'FAILED' },
			});
		}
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
				workspaceUrl: (params.workspaceUrl || 'https://md.mediquore.com').slice(0, 200),
				issuedAt: now,
				deliveredAt: now,
				notes: (params.notes ?? 'Manual credentials issued and delivered via WhatsApp & email.').slice(0, 2000),
			},
		});

		const postUpdates: Promise<unknown>[] = [
			recordAuditLog({
				tx,
				actorUserId: params.adminUserId,
				action: 'PORTAL_CREDENTIAL_HANDOVER_DELIVERED',
				entityType: 'credential_handovers',
				entityId: updated.id,
				metadata: { paymentRef: params.paymentRef, issuedAt: now.toISOString() },
			}),
		];

		if (txn.subscriptionId) {
			const periodEnd = new Date(now);
			if (txn.billingCycle === 'annual') {
				periodEnd.setUTCFullYear(periodEnd.getUTCFullYear() + 1);
			} else {
				periodEnd.setUTCMonth(periodEnd.getUTCMonth() + 1);
			}
			postUpdates.push(
				tx.subscription.update({
					where: { id: txn.subscriptionId },
					data: {
						status: 'ACTIVE',
						currentPeriodStart: now,
						currentPeriodEnd: periodEnd,
					},
				}),
			);
		}

		await Promise.all(postUpdates);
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
	const ticketId = shortCode('MQ-SUP');

	if (!isDatabaseConfigured()) {
		void sendContactEmail({
			ticketId,
			name: params.name,
			email: params.email,
			topic: params.topic,
			message: params.message,
		});
		return { ticketId, persisted: false };
	}

	const created = await db.$transaction(async (tx) => {
		const row = await tx.contactSubmission.create({
			data: {
				ticketCode: ticketId,
				name: params.name.slice(0, 160),
				email: params.email.slice(0, 254),
				topic: params.topic.slice(0, 120),
				message: params.message.slice(0, 5000),
			},
		});

		await Promise.all([
			createNotification({
				tx,
				recipientRole: 'SUPPORT_OPS',
				category: 'CONTACT_INQUIRY',
				title: `New Contact Ticket (${ticketId})`,
				message: `Topic: ${params.topic.slice(0, 120)}`,
				metadata: { ticketId, topic: params.topic },
			}),
			recordAuditLog({
				tx,
				action: 'PORTAL_CONTACT_CREATED',
				entityType: 'contact_submissions',
				entityId: row.id,
				metadata: { ticketId, topic: params.topic },
				ipAddress: params.ipAddress,
			}),
		]);

		return row;
	});

	// Fire-and-forget email notification — never blocks the response.
	void sendContactEmail({
		ticketId: created.ticketCode,
		name: params.name,
		email: params.email,
		topic: params.topic,
		message: params.message,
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

	let parsedPreferredDate: Date | null = null;
	if (params.preferredDate) {
		parsedPreferredDate = new Date(params.preferredDate);
		const year = parsedPreferredDate.getUTCFullYear();
		if (Number.isNaN(parsedPreferredDate.getTime()) || year < 1900 || year > 2100) {
			throw apiError(400, 'Invalid preferredDate format.');
		}
	}

	const requestCode = shortCode('MQ-APT');

	await db.$transaction(async (tx) => {
		const doctor = params.doctorSlug
			? await tx.publicDoctorProfile.findFirst({
					where: { slug: params.doctorSlug, isPublished: true },
					select: { id: true },
				})
			: null;
		const bookingLink = doctor
			? await tx.publicBookingLink.findFirst({
					where: { publicDoctorId: doctor.id, isActive: true },
					select: { id: true },
				})
			: null;

		const created = await tx.publicAppointmentRequest.create({
			data: {
				requestCode,
				publicDoctorId: doctor?.id ?? null,
				bookingLinkId: bookingLink?.id ?? null,
				patientName: params.patientName.slice(0, 160),
				patientMobile: params.patientMobile.slice(0, 32),
				patientEmail: params.patientEmail ? params.patientEmail.slice(0, 254) : null,
				preferredMode: params.preferredMode,
				preferredDate: parsedPreferredDate,
				preferredSlot: params.preferredSlot ? params.preferredSlot.slice(0, 60) : null,
				notes: params.notes ? params.notes.slice(0, 300) : null,
			},
			select: { id: true },
		});

		await Promise.all([
			createNotification({
				tx,
				recipientRole: 'CLINIC_COORDINATOR',
				category: 'PUBLIC_APPOINTMENT_REQUEST',
				title: `New Public Appointment Request (${requestCode})`,
				message: `${params.preferredMode} appointment request received for coordinator callback.`,
				metadata: { requestCode, doctorSlug: params.doctorSlug ?? 'general' },
			}),
			recordAuditLog({
				tx,
				action: 'PORTAL_APPOINTMENT_REQUEST_CREATED',
				entityType: 'public_appointment_requests',
				entityId: created.id,
				metadata: { requestCode, preferredMode: params.preferredMode },
				ipAddress: params.ipAddress,
			}),
		]);
	});

	void sendAppointmentRequestEmail({
		requestCode,
		patientName: params.patientName,
		patientMobile: params.patientMobile,
		patientEmail: params.patientEmail,
		preferredMode: params.preferredMode,
		preferredDate: params.preferredDate,
		preferredSlot: params.preferredSlot,
		doctorSlug: params.doctorSlug,
		notes: params.notes,
	});

	return { requestCode };
}
