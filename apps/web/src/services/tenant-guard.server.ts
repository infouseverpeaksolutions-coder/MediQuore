import { apiError } from '@/lib/api.server';
import { db } from '@/lib/db.server';
import { verifyBearerSession, type PublicAuthUser } from '@/services/auth.server';

export type AuthorizedHospitalContext = {
	user: PublicAuthUser;
	hospitalId: string;
	branchId: string | null;
};

/**
 * Verifies the caller's session token from MySQL. Never trusts client-supplied user ids.
 */
export async function requireAuthenticatedUser(request: Request): Promise<PublicAuthUser> {
	const user = await verifyBearerSession(request);
	if (!user) {
		throw apiError(401, 'Unauthorized');
	}
	return user;
}

/**
 * Enforces multi-hospital tenant isolation on the server.
 * Untrusted `requestedHospitalId` inputs cannot cross hospital boundaries unless the caller is verified super-admin
 * or holds an explicit role assignment in that hospital.
 */
export async function requireHospitalAccess(
	request: Request,
	requestedHospitalId?: string | null,
	requiredPermission?: string,
): Promise<AuthorizedHospitalContext> {
	const user = await requireAuthenticatedUser(request);

	if (requiredPermission && !user.isSuperAdmin && !user.permissions.includes(requiredPermission)) {
		throw apiError(403, `Missing required permission: ${requiredPermission}`);
	}

	if (user.isSuperAdmin) {
		const targetHospitalId = requestedHospitalId?.trim() || user.hospitalId;
		if (!targetHospitalId) {
			throw apiError(400, 'hospitalId is required for super-admin operations.');
		}
		return { user, hospitalId: targetHospitalId, branchId: user.branchId };
	}

	// Regular users can only access a hospital present in their verified profile or UserRole memberships.
	const targetHospitalId = requestedHospitalId?.trim() || user.hospitalId;
	if (!targetHospitalId) {
		throw apiError(403, 'Account is not linked to an authorized hospital workspace.');
	}

	if (user.hospitalId !== targetHospitalId) {
		const membership = await db.userRole.findFirst({
			where: { userId: user.id, hospitalId: targetHospitalId },
		});
		if (!membership) {
			throw apiError(403, 'Forbidden: access denied for requested hospital tenant.');
		}
		return { user, hospitalId: targetHospitalId, branchId: membership.branchId ?? user.branchId };
	}

	return { user, hospitalId: targetHospitalId, branchId: user.branchId };
}
