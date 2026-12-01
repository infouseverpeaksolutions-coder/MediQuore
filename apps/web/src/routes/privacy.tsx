import type { Route } from './+types/privacy';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import { LegalContent } from '@/components/legal/legal-content';
import { privacySections } from '@/data/legal';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'Privacy Policy — MediQuore',
			description:
				'Read MediQuore’s Privacy Policy covering mediquore.com, md.mediquore.com, Patient Companion App, India DPDP Act 2023, IT Act SPDI Rules, and Cashfree payment security.',
			image: SITE.hero,
		},
	);
}

export default function Privacy() {
	return (
		<main id="main" className="page-main">
			<LegalContent title="Privacy Policy" sections={privacySections} />
		</main>
	);
}
