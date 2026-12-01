import type { Route } from './+types/subscriptions';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import { requireAuth } from '@/lib/require-auth';
import { MembershipPanel } from '@/components/account/membership-panel';

export function headers() {
	return { 'Cache-Control': 'private, no-store' };
}

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'Workspace & Billing — MediQuore',
			description: 'Manage your MediQuore clinic subscription and md.mediquore.com workspace status.',
			image: SITE.hero,
			noindex: true,
		},
	);
}

export function clientLoader() {
	requireAuth('/login?next=/subscriptions');
	return {};
}
clientLoader.hydrate = true as const;

export function HydrateFallback() {
	return (
		<main id="main" className="loading-state">
			<span className="spinner" /> Loading your workspace…
		</main>
	);
}

export default function Subscriptions() {
	return (
		<main id="main" className="page-main">
			<MembershipPanel />
		</main>
	);
}
