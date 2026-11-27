import type { Route } from './+types/demo';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import { DemoRequestForm } from '@/components/forms/demo-request-form';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'Request a Demo — MediQuore',
			description:
				'Schedule a personalized walkthrough of MediQuore clinic EMR, teleconsultation, VITA AI voice-to-prescription drafting, and WhatsApp patient alerts.',
			image: SITE.hero,
		},
	);
}

export default function DemoPage() {
	return (
		<main id="main" className="page-main" style={{ background: 'var(--mq-mint-pale)', paddingBottom: 72 }}>
			<div className="page-top">
					<h1>
					Book a personalized<br />
					MediQuore walkthrough.
				</h1>
				<p>
					Share your clinic details and preferred callback window. Our founder and onboarding team receives an instant alert and responds within 2–4 business hours.
				</p>
			</div>
			<div className="section" style={{ paddingTop: 12, paddingBottom: 0, maxWidth: 760 }}>
				<DemoRequestForm />
			</div>
		</main>
	);
}
