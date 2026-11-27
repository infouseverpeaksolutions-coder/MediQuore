import type { Route } from './+types/privacy';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import { LegalContent } from '@/components/legal/legal-content';
import { privacySections } from '@/data/legal';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'Privacy Policy (India DPDP) — MediQuore',
			description:
				'Read MediQuore’s Privacy Policy covering India DPDP Act 2023 alignment, dedicated per-doctor database isolation, data minimization, and payment gateway security.',
			image: SITE.hero,
		},
	);
}

export default function Privacy() {
	return (
		<main id="main" className="page-main">
			<LegalContent title="Privacy Policy &amp; DPDP Transparency" sections={privacySections} />
		</main>
	);
}
