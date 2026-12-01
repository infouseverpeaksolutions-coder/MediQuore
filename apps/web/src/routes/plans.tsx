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
					Cloud EMR &amp; VITA AI SaaS software subscriptions by <strong>{SITE.legalName}</strong> (a software product of{' '}
					<a href={SITE.parentUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--mq-green-deep)', fontWeight: 600 }}>
						{SITE.parentCompany}
					</a>
					). All prices are listed in <strong>Indian Rupees (INR)</strong> with upfront 18% GST disclosure, alert credits, isolated per-doctor databases, and manual md.mediquore.com setup in 2–4 business hours.
				</p>
			</div>
			<PlanOptions />
		</main>
	);
}
