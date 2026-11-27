import { apiError, json, readJsonBody, withApi } from '@/lib/api.server';
import { recordManualCredentialHandover } from '@/services/portal.server';
import { requireAuthenticatedUser } from '@/services/tenant-guard.server';

type HandoverBody = {
	paymentRef?: string;
	workspaceUrl?: string;
	notes?: string;
};

export const action = withApi(async ({ request }) => {
	if (request.method !== 'POST') {
		return apiError(405, 'Method not allowed');
	}

	const user = await requireAuthenticatedUser(request);
	if (!user.isSuperAdmin && !user.permissions.includes('ops.handover')) {
		return apiError(403, 'Forbidden: Founder / Operations handover role required.');
	}

	const body = await readJsonBody<HandoverBody>(request);
	const paymentRef = body.paymentRef?.trim() ?? '';
	if (!paymentRef) {
		return apiError(400, 'paymentRef is required.');
	}

	const handover = await recordManualCredentialHandover({
		paymentRef,
		adminUserId: user.id,
		workspaceUrl: body.workspaceUrl?.trim(),
		notes: body.notes?.trim(),
	});

	return json({ ok: true, handover });
});
