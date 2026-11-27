import { Link } from 'react-router';
import { SITE } from '@/constants/site';
import type { LegalSection } from '@/data/legal';

export function LegalContent({ title, sections }: { title: string; sections: LegalSection[] }) {
	return (
		<section className="legal-section">
			<h1>{title}</h1>
			<p>
				Last updated: November 2026 · Applicable to {SITE.domain} (MediQuore Public Website &amp; Onboarding Portal).
			</p>
			{sections.map((section) => (
				<article key={section.title}>
					<h2>{section.title}</h2>
					<p>{section.text}</p>
				</article>
			))}
			<p>
				Questions? Email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>, visit our <Link to="/contact">Contact page</Link>, or <Link to="/">return to MediQuore</Link>.
			</p>
		</section>
	);
}
