import type { Route } from './+types/plans';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import { PlanOptions } from '@/components/plans/plan-options';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'Subscription Plans & GST Pricing — MediQuore',
			description:
				'Compare Starter Pack and Premium AI monthly and annual pricing with transparent 18% GST disclosure and Cashfree Payments checkout.',
			image: SITE.hero,
			jsonLd: {
				'@context': 'https://schema.org',
				'@type': 'Service',
				name: 'MediQuore Clinic EMR & VITA AI Subscriptions',
				provider: { '@type': 'Organization', name: SITE.name },
			},
		},
	);
}

export default function Plans() {
	return (
		<main id="main" className="page-main">
			<div className="page-top">
					<h1>
					Starter Pack &amp;<br />
					Premium AI.
				</h1>
				<p>
					All plans include upfront 18% GST disclosure, WhatsApp/SMS alert credits, dedicated per-doctor database isolation, and manual md.mediquore.com credential handover within 2–4 business hours.
				</p>
			</div>
			<PlanOptions />
		</main>
	);
}
