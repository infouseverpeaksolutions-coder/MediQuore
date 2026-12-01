import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import logger from '@/lib/logger.server';
import { clientAddress } from '@/lib/rate-limit.server';
import { isValidEmail } from '@/lib/validation';
import { saveContactSubmission } from '@/services/portal.server';

type ContactPayload = {
	name?: string;
	email?: string;
	topic?: string;
	message?: string;
};

export const action = withApi(async ({ request }) => {
	if (request.method !== 'POST') {
		return apiError(405, 'Method not allowed');
	}

	const body = await readJsonBody<ContactPayload>(request, 64 * 1024);
	const name = body.name?.trim() ?? '';
	const email = body.email?.trim() ?? '';
	const topic = body.topic?.trim() || 'General';
	const message = body.message?.trim() ?? '';

	if (name.length < 2 || name.length > 160 || !isValidEmail(email) || message.length < 10 || message.length > 5000) {
		return apiError(400, 'Please provide your name (2–160 chars), a valid email address, and a message (10–5000 chars).');
	}
	if (topic.length > 120) {
		return apiError(400, 'Selected topic is too long.');
	}

	const { ticketId, persisted } = await saveContactSubmission({
		name,
		email,
		topic,
		message,
		ipAddress: clientAddress(request),
	});

	logger.info(`[contact] ticketId=${ticketId} persisted=${persisted} topic=${topic}`);

	return json({ ok: true, ticketId });
});
