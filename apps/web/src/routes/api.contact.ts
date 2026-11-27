import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import logger from '@/lib/logger.server';
import { clientAddress } from '@/lib/rate-limit.server';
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

	const body = await readJsonBody<ContactPayload>(request);
	const name = body.name?.trim() ?? '';
	const email = body.email?.trim() ?? '';
	const message = body.message?.trim() ?? '';

	if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 10) {
		return apiError(400, 'Please provide your name, a valid email address, and a message of at least 10 characters.');
	}

	const { ticketId, persisted } = await saveContactSubmission({
		name,
		email,
		topic: body.topic?.trim() || 'General',
		message,
		ipAddress: clientAddress(request),
	});

	logger.info(`[contact] ticketId=${ticketId} persisted=${persisted} topic=${body.topic || 'General'}`);

	return json({ ok: true, ticketId });
});
