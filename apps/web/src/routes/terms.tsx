import type { Route } from './+types/terms';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import { LegalContent } from '@/components/legal/legal-content';
import { termsSections } from '@/data/legal';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'Terms of Use — MediQuore',
			description:
				'Review MediQuore Terms of Use, three-surface ecosystem scope, Phase-1 manual credential handover, GST pricing, and non-emergency disclaimers.',
			image: SITE.hero,
		},
	);
}

export default function Terms() {
	return (
		<main id="main" className="page-main">
			<LegalContent title="Terms of Use" sections={termsSections} />
		</main>
	);
}
