import type { Route } from './+types/accessibility';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import { LegalContent } from '@/components/legal/legal-content';
import { accessibilitySections } from '@/data/legal';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'Accessibility Statement — MediQuore',
			description:
				'Learn about MediQuore’s WCAG 2.1 Level AA accessibility standards, keyboard navigation, 360px responsive design, and feedback contact.',
			image: SITE.hero,
		},
	);
}

export default function Accessibility() {
	return (
		<main id="main" className="page-main">
			<LegalContent title="Accessibility Statement" sections={accessibilitySections} />
		</main>
	);
}
