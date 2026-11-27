import type { Route } from './+types/refund-policy';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import { LegalContent } from '@/components/legal/legal-content';
import { refundSections } from '@/data/legal';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'Refund & Cancellation Policy — MediQuore',
			description:
				'View MediQuore subscription cancellation rules, 7-day onboarding refund eligibility, Razorpay/Cashfree settlement timelines, and GST credit notes.',
			image: SITE.hero,
		},
	);
}

export default function RefundPolicy() {
	return (
		<main id="main" className="page-main">
			<LegalContent title="Refund &amp; Cancellation Policy" sections={refundSections} />
		</main>
	);
}
