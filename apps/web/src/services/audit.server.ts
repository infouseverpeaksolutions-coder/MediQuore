import { createHash } from 'node:crypto';
import type { Prisma } from '@prisma/client';
import { db, isDatabaseConfigured } from '@/lib/db.server';
import logger from '@/lib/logger.server';

const SENSITIVE_KEY_PATTERN = /(password|token|secret|card|cvv|account|iban|upi|mobile|phone|email|address)/i;

export function hashIp(ip: string | null | undefined): string | null {
	if (!ip) return null;
	return createHash('sha256').update(ip).digest('hex');
}

/**
 * Removes sensitive credential, payment instrument, and direct PII keys before persisting audit metadata.
 */
export function scrubMetadata(value: Record<string, unknown> | undefined | null): Prisma.InputJsonValue | undefined {
	if (!value) return undefined;

	const clean: Record<string, Prisma.InputJsonValue | null> = {};
	for (const [key, val] of Object.entries(value)) {
		if (SENSITIVE_KEY_PATTERN.test(key)) {
			clean[key] = '[REDACTED]';
		} else if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean' || val === null) {
			clean[key] = val;
		} else if (Array.isArray(val) || typeof val === 'object') {
			clean[key] = JSON.parse(JSON.stringify(val)) as Prisma.InputJsonValue;
		}
	}
	return clean;
}

export async function recordAuditLog(params: {
	hospitalId?: string | null;
	actorUserId?: string | null;
	action: string;
	entityType: string;
	entityId: string;
	metadata?: Record<string, unknown>;
	ipAddress?: string | null;
	tx?: Prisma.TransactionClient;
}): Promise<void> {
	if (!isDatabaseConfigured() && !params.tx) return;

	const client = params.tx ?? db;
	try {
		await client.auditLog.create({
			data: {
				hospitalId: params.hospitalId ?? null,
				actorUserId: params.actorUserId ?? null,
				action: params.action,
				entityType: params.entityType,
				entityId: params.entityId,
				metadataJson: scrubMetadata(params.metadata),
				ipHash: hashIp(params.ipAddress),
			},
		});
	} catch (error) {
		logger.warn(
			`[audit] skipped log write action=${params.action}: ${error instanceof Error ? error.message : 'unknown error'}`,
		);
	}
}

export async function createNotification(params: {
	hospitalId?: string | null;
	recipientRole: string;
	category: string;
	channel?: string;
	title: string;
	message: string;
	metadata?: Record<string, unknown>;
	tx?: Prisma.TransactionClient;
}): Promise<void> {
	if (!isDatabaseConfigured() && !params.tx) return;

	const client = params.tx ?? db;
	try {
		await client.notification.create({
			data: {
				hospitalId: params.hospitalId ?? null,
				recipientRole: params.recipientRole,
				category: params.category,
				channel: params.channel ?? 'IN_APP',
				title: params.title,
				message: params.message,
				metadataJson: scrubMetadata(params.metadata),
			},
		});
	} catch (error) {
		logger.warn(
			`[notification] skipped write category=${params.category}: ${error instanceof Error ? error.message : 'unknown error'}`,
		);
	}
}
