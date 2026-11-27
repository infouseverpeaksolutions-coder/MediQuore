import { Link } from 'react-router';
import { ArrowRight, Check, Database, Layers, Lock, ShieldCheck } from 'lucide-react';
import type { Route } from './+types/platform';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import { platformModules } from '@/data/mediquore';
import { DemoSection } from '@/components/home/demo-section';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'EMR Software, VITA AI & Patient App — MediQuore',
			description:
				'Explore MediQuore Outpatient EMR, VITA AI ambient voice-to-prescription drafting, practice analytics, mobile access, and multi-language patient continuity.',
			image: SITE.hero,
			jsonLd: {
				'@context': 'https://schema.org',
				'@type': 'SoftwareApplication',
				name: 'MediQuore EMR & VITA AI',
				applicationCategory: 'MedicalApplication',
				operatingSystem: 'Web, Android, iOS',
			},
		},
	);
}

export default function PlatformPage() {
	return (
		<main id="main" className="page-main">
			<div className="page-top">
				<h1>
					AI-powered clinic EMR,<br />
					practice insights, and patient continuity.
				</h1>
				<p>
					Every module inside <strong>md.mediquore.com</strong> is built to cut charting time, protect isolated clinical databases, and keep patients aligned across 14+ Indian languages.
				</p>
				<div className="hero-buttons" style={{ marginTop: 24 }}>
					<Link to="/demo" className="btn btn-primary">
						Request a Live Demo <ArrowRight size={17} />
					</Link>
					<Link to="/plans" className="btn btn-outline">
						Compare Plans &amp; GST Pricing
					</Link>
				</div>
			</div>

			<section className="section" style={{ paddingTop: 20 }}>
				<div className="b2b-grid-2">
					{platformModules.map((mod) => (
						<article key={mod.id} id={mod.id} className="doctor-card">
							<div>
								<h2 style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.4px' }}>{mod.name}</h2>
								<p className="doctor-card-meta" style={{ fontSize: 13, fontWeight: 600, color: 'var(--mq-green-deep)', marginTop: 6 }}>
									{mod.tagline}
								</p>
								<p style={{ fontSize: 13, color: 'var(--mq-text-secondary)', lineHeight: 1.75, marginTop: 12 }}>
									{mod.description}
								</p>
							</div>
							<ul className="specialty-module-list">
								{mod.highlights.map((item) => (
									<li key={item}>
										<Check size={14} aria-hidden="true" />
										<span>{item}</span>
									</li>
								))}
							</ul>
						</article>
					))}
				</div>

				<div className="trust-strip-grid" aria-label="Security and architecture foundations">
					<div>
						<Database size={20} aria-hidden="true" />
						<strong>Dedicated Per-Doctor Database</strong>
						<p>Clinical records stay isolated per practitioner boundary with zero shared pool across clinics.</p>
					</div>
					<div>
						<Lock size={20} aria-hidden="true" />
						<strong>India DPDP &amp; ABDM Ready</strong>
						<p>Designed around Indian privacy compliance, HTTPS encryption, and structured health standards.</p>
					</div>
					<div>
						<Layers size={20} aria-hidden="true" />
						<strong>Clinician-Approved AI</strong>
						<p>VITA AI prepares structured drafts; the prescribing doctor reviews and locks every line.</p>
					</div>
					<div>
						<ShieldCheck size={20} aria-hidden="true" />
						<strong>0% Consultation Commission</strong>
						<p>Predictable monthly or annual SaaS plans with transparent 18% GST and manual handover.</p>
					</div>
				</div>
			</section>

			<DemoSection />
		</main>
	);
}
