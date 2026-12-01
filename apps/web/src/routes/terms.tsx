import type { Route } from './+types/terms';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import { LegalContent } from '@/components/legal/legal-content';
import { termsSections } from '@/data/legal';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'Terms & Conditions — MediQuore',
			description:
				'Review MediQuore Terms & Conditions, practitioner NMC/MCI eligibility, Phase-1 manual credential handover, INR GST pricing, intellectual property, and Indian governing law.',
			image: SITE.hero,
		},
	);
}

export default function Terms() {
	return (
		<main id="main" className="page-main">
			<LegalContent title="Terms & Conditions" sections={termsSections} />
		</main>
	);
}
