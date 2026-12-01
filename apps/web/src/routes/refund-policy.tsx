
import type { Route } from './+types/refund-policy';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import { LegalContent } from '@/components/legal/legal-content';
import { refundSections } from '@/data/legal';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'Refunds & Cancellations Policy — MediQuore',
			description:
				'View MediQuore subscription cancellation rules, 7-day onboarding refund eligibility, Cashfree Payments settlement timelines, and GST credit notes.',
			image: SITE.hero,
		},
	);
}

export default function RefundPolicy() {
	return (
		<main id="main" className="page-main">
			<LegalContent title="Refunds & Cancellations Policy" sections={refundSections} />
		</main>
	);
}
