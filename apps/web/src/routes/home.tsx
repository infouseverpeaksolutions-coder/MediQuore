import type { Route } from './+types/home';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import { faqs } from '@/data/mediquore';
import { Hero } from '@/components/home/hero';
import { Approach } from '@/components/home/approach';
import { HowItWorks } from '@/components/home/how-it-works';
import { AiShowcase } from '@/components/home/ai-showcase';
import { CareServices } from '@/components/home/care-services';
import { SpecialtiesShowcase } from '@/components/home/specialties';
import { Doctors } from '@/components/home/doctors';
import { Pricing } from '@/components/home/pricing';
import { DemoSection } from '@/components/home/demo-section';
import { Reviews } from '@/components/home/reviews';
import { Faq } from '@/components/home/faq';
import { FinalCta } from '@/components/home/final-cta';

export const links: Route.LinksFunction = () => [
	{ rel: 'preload', as: 'image', href: '/hero-doctor.jpg', fetchPriority: 'high' },
];

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'MediQuore — Where Tech Meets Care. | AI Clinic EMR & Practice Platform',
			description:
				'mediquore.com is the public onboarding portal for MediQuore: zero-commission outpatient EMR, VITA AI voice-to-prescription drafting, multi-specialty workflows, and isolated per-doctor databases.',
			image: SITE.hero,
			jsonLd: [
				{
					'@context': 'https://schema.org',
					'@type': 'WebSite',
					name: SITE.name,
					url: 'https://mediquore.com',
					description: 'AI-powered clinic EMR, teleconsultation workflows, VITA AI voice-to-prescription drafting, and patient continuity platform.',
				},
				{
					'@context': 'https://schema.org',
					'@type': 'Organization',
					name: SITE.name,
					legalName: SITE.legalName,
					url: 'https://mediquore.com',
					logo: `https://mediquore.com${SITE.logoFullNew}`,
					parentOrganization: {
						'@type': 'Organization',
						name: SITE.parentCompany,
						url: SITE.parentUrl,
					},
					...(SITE.socialProfiles.length > 0 ? { sameAs: SITE.socialProfiles } : {}),
					email: SITE.email,
					telephone: SITE.phone,
					address: {
						'@type': 'PostalAddress',
						streetAddress: 'Gravity Mall, 5th Floor, Vijay Nagar',
						addressLocality: 'Indore',
						addressRegion: 'Madhya Pradesh',
						postalCode: '452010',
						addressCountry: 'IN',
					},
				},
				{
					'@context': 'https://schema.org',
					'@type': 'FAQPage',
					mainEntity: faqs.map((faq) => ({
						'@type': 'Question',
						name: faq.question,
						acceptedAnswer: {
							'@type': 'Answer',
							text: faq.answer,
						},
					})),
				},
			],
		},
	);
}

export default function HomePage() {
	return (
		<main id="main">
			<Hero />
			<Approach />
			<HowItWorks />
			<AiShowcase />
			<CareServices />
			<SpecialtiesShowcase />
			<Doctors />
			<Pricing />
			<DemoSection />
			<Reviews />
			<Faq />
			<FinalCta />
		</main>
	);
}
