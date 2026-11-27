import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Check, Languages, Stethoscope } from 'lucide-react';
import type { Route } from './+types/specialties';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import { clinicalSpecialties, supportedLanguages } from '@/data/mediquore';

const CATEGORIES = ['All Specialties', 'Primary & Chronic', 'Family & Skin', 'Specialized Care'] as const;

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'Clinical Specialties & Multi-Language EMR — MediQuore',
			description:
				'Explore 16+ medical specialty workflows—from Diabetology and Cardiology to Pediatrics and Dermatology—plus regional prescriptions in 14+ Indian languages.',
			image: SITE.hero,
		},
	);
}

export default function SpecialtiesPage() {
	const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('All Specialties');
	const filtered = selectedCategory === 'All Specialties'
		? clinicalSpecialties
		: clinicalSpecialties.filter((spec) => spec.category === selectedCategory);

	return (
		<main id="main" className="page-main">
			<div className="page-top">
				<h1>
					Built for 16+ clinical specialties.<br />
					Readable in 14+ Indian languages.
				</h1>
				<p>
					Every medical branch documents care differently. MediQuore EMR configures chief complaint presets, vitals flowsheets, dosage guidelines, and follow-up cadence around your specialty—never forcing generic forms.
				</p>
				<div className="filter-pills" role="group" aria-label="Filter clinical specialties">
					{CATEGORIES.map((category) => (
						<button
							key={category}
							type="button"
							aria-pressed={selectedCategory === category}
							onClick={() => setSelectedCategory(category)}
						>
							{category}
						</button>
					))}
				</div>
			</div>

			<section className="section" style={{ paddingTop: 12 }}>
				<div className="directory-grid" style={{ marginTop: 0 }}>
					{filtered.map((spec) => (
						<article className="doctor-card" key={spec.slug}>
							<div>
								<div className="doctor-card-top">
									<div>
										<h2 style={{ fontSize: 19, fontWeight: 600 }}>{spec.name}</h2>
										<p className="doctor-card-meta">{spec.category} EMR Workflow</p>
									</div>
									<span className="doctor-avatar" aria-hidden="true">
										<Stethoscope size={20} />
									</span>
								</div>
								<p className="doctor-card-meta" style={{ marginTop: 12, lineHeight: 1.7 }}>
									{spec.summary}
								</p>
							</div>
							<ul className="specialty-module-list">
								{spec.modules.map((mod) => (
									<li key={mod}>
										<Check size={14} aria-hidden="true" />
										<span>{mod}</span>
									</li>
								))}
							</ul>
						</article>
					))}
				</div>

				<div className="checkout-panel" style={{ maxWidth: 'none', marginTop: 44 }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--mq-green-deep)' }}>
						<Languages size={20} aria-hidden="true" />
						<h2 style={{ fontSize: 22, fontWeight: 600 }}>Regional Patient Instruction &amp; Rx Translation</h2>
					</div>
					<p style={{ fontSize: 13, color: 'var(--mq-text-secondary)', lineHeight: 1.75, marginTop: 10 }}>
						Generate signed outpatient prescriptions and automated WhatsApp timing reminders across major Indian languages so families follow post-visit care accurately.
					</p>
					<div className="language-chip-grid">
						{supportedLanguages.map((lang) => (
							<span key={lang} className="language-chip">{lang}</span>
						))}
					</div>
					<div className="hero-buttons" style={{ marginTop: 26 }}>
						<Link to="/demo" className="btn btn-primary">
							Request a Specialty Walkthrough <ArrowRight size={16} />
						</Link>
						<Link to="/plans" className="btn btn-outline">
							Compare Clinic Plans
						</Link>
					</div>
				</div>
			</section>
		</main>
	);
}
