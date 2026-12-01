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

	const body = await readJsonBody<HandoverBody>(request, 64 * 1024);
	const paymentRef = body.paymentRef?.trim() ?? '';
	if (!paymentRef || paymentRef.length > 60) {
		return apiError(400, 'A valid paymentRef is required.');
	}

	const workspaceUrl = body.workspaceUrl?.trim();
	if (workspaceUrl) {
		if (workspaceUrl.length > 200 || !/^https?:\/\//i.test(workspaceUrl) || !URL.canParse(workspaceUrl)) {
			return apiError(400, 'workspaceUrl must be a valid HTTP(S) URL up to 200 characters.');
		}
	}

	const handover = await recordManualCredentialHandover({
		paymentRef,
		adminUserId: user.id,
		workspaceUrl,
		notes: body.notes?.trim().slice(0, 2000),
	});

	return json({ ok: true, handover });
});
