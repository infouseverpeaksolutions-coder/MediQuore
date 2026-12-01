import { Link } from 'react-router';
import { SITE } from '@/constants/site';
import type { LegalSection } from '@/data/legal';

export function LegalContent({ title, sections }: { title: string; sections: LegalSection[] }) {
	return (
		<section className="legal-section">
			<h1>{title}</h1>
			<p>
				Last updated: December 2026 · Operated by <strong>{SITE.legalName}</strong> (a digital SaaS product of{' '}
				<a href={SITE.parentUrl} target="_blank" rel="noopener noreferrer">
					{SITE.parentCompany} — {SITE.parentDomain}
				</a>
				) · Applicable to {SITE.domain}, {SITE.mdDomain}, and MediQuore Patient Companion App.
			</p>
			{sections.map((section) => (
				<article key={section.title}>
					<h2>{section.title}</h2>
					<p>{section.text}</p>
					{section.bullets && section.bullets.length > 0 && (
						<ul style={{ marginTop: 10, paddingLeft: 20, color: 'var(--mq-text-secondary)', fontSize: 14, lineHeight: 1.85 }}>
							{section.bullets.map((bullet) => (
								<li key={bullet} style={{ marginTop: 4 }}>{bullet}</li>
							))}
						</ul>
					)}
				</article>
			))}
			<p style={{ marginTop: 28 }}>
				Questions for <strong>{SITE.legalName}</strong>? Email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>, call <a href={SITE.phoneHref}>{SITE.phone}</a>, write to {SITE.address}, visit our <Link to="/contact">Contact Us</Link> page, or <Link to="/">return to MediQuore</Link>.
			</p>
		</section>
	);
}
