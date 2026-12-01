import { Link } from 'react-router';
import { ArrowRight, Database, HeartHandshake, Lock, ShieldCheck } from 'lucide-react';
import type { Route } from './+types/about';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import { ecosystemSurfaces } from '@/data/mediquore';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'About MediQuore — Doctor-First Clinic Software & Privacy',
			description:
				'Learn about MediQuore’s doctor-first engineering mission, zero-commission model, isolated per-doctor clinical databases, and verified human onboarding.',
			image: SITE.hero,
		},
	);
}

export default function AboutPage() {
	return (
		<main id="main" className="page-main">
			<div className="page-top">
				<h1>
					Where tech meets care.<br />
					Built doctor-first across India.
				</h1>
				<p>
					<strong>{SITE.legalName}</strong> — a digital healthcare SaaS product by{' '}
					<a href={SITE.parentUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--mq-green-deep)', fontWeight: 600 }}>
						{SITE.parentCompany} ({SITE.parentDomain})
					</a>{' '}
					— builds clinical software that returns consultation time back to physicians, preserves strict patient data boundaries under India DPDP standards, and operates without commission cuts.
				</p>
			</div>

			<section className="section" style={{ paddingTop: 12 }}>
				<div className="b2b-grid-2">
					<article className="doctor-card">
						<div>
							<h2 style={{ fontSize: 22, fontWeight: 600 }}>Doctor-First Autonomy</h2>
							<p style={{ fontSize: 13, color: 'var(--mq-text-secondary)', lineHeight: 1.8, marginTop: 12 }}>
								We do not operate a public doctor ranking directory or take commissions on your clinical consultations. MediQuore equips doctors, clinics, and hospitals with clean digital infrastructure under your own practice brand.
							</p>
						</div>
						<div className="about-icon-row">
							<HeartHandshake size={18} aria-hidden="true" />
							<span>100% clinic ownership of consultations and patient trust</span>
						</div>
					</article>

					<article className="doctor-card">
						<div>
							<h2 style={{ fontSize: 22, fontWeight: 600 }}>Per-Doctor Database Isolation</h2>
							<p style={{ fontSize: 13, color: 'var(--mq-text-secondary)', lineHeight: 1.8, marginTop: 12 }}>
								Unlike shared public portals, verified practices inside <strong>md.mediquore.com</strong> run on dedicated per-doctor database boundaries aligned with India’s Digital Personal Data Protection (DPDP) Act, 2023.
							</p>
						</div>
						<div className="about-icon-row">
							<Database size={18} aria-hidden="true" />
							<span>Isolated clinical data architecture + PII-scrubbed public logs</span>
						</div>
					</article>

					<article className="doctor-card">
						<div>
							<h2 style={{ fontSize: 22, fontWeight: 600 }}>Clinician-in-the-Loop AI</h2>
							<p style={{ fontSize: 13, color: 'var(--mq-text-secondary)', lineHeight: 1.8, marginTop: 12 }}>
								VITA AI ambient voice-to-prescription drafting reduces repetitive keyboard typing during outpatient visits—structuring complaints, vitals, and multi-language instructions solely for clinician review and sign-off.
							</p>
						</div>
						<div className="about-icon-row">
							<ShieldCheck size={18} aria-hidden="true" />
							<span>Doctor always reviews and approves every prescription line</span>
						</div>
					</article>

					<article className="doctor-card">
						<div>
							<h2 style={{ fontSize: 22, fontWeight: 600 }}>Verified 2–4 Hour Handover</h2>
							<p style={{ fontSize: 13, color: 'var(--mq-text-secondary)', lineHeight: 1.8, marginTop: 12 }}>
								Every Phase-1 workspace on <strong>md.mediquore.com</strong> is manually verified for medical credentials and configured by operations within 2–4 business hours of payment settlement via Cashfree Payments.
							</p>
						</div>
						<div className="about-icon-row">
							<Lock size={18} aria-hidden="true" />
							<span>Direct WhatsApp &amp; email credential delivery with onboarding support</span>
						</div>
					</article>
				</div>

				<div className="b2b-grid-3" style={{ marginTop: 36 }}>
					{ecosystemSurfaces.map((surface) => (
						<article key={surface.domain} className="doctor-card" style={{ background: 'var(--mq-mint-pale)' }}>
							<div>
								<h3 style={{ fontSize: 17, fontWeight: 600 }}>{surface.title}</h3>
								<p className="doctor-card-meta" style={{ fontWeight: 600, color: 'var(--mq-green-deep)', marginTop: 4 }}>{surface.domain}</p>
								<p style={{ fontSize: 13, color: 'var(--mq-text-secondary)', lineHeight: 1.7, marginTop: 10 }}>
									{surface.description}
								</p>
							</div>
						</article>
					))}
				</div>

				<div className="hero-buttons" style={{ marginTop: 36 }}>
					<Link to="/demo" className="btn btn-primary">
						Book a Guided Walkthrough <ArrowRight size={17} />
					</Link>
					<Link to="/plans" className="btn btn-outline">
						View Subscription Plans
					</Link>
					<Link to="/contact" className="btn btn-outline">
						Contact MediQuore Team
					</Link>
				</div>

				<p style={{ fontSize: 13, color: 'var(--mq-text-secondary)', marginTop: 28 }}>
					<strong>{SITE.legalName}</strong> is a digital software product operated by{' '}
					<a
						className="footer-powered-link"
						href={SITE.parentUrl}
						target="_blank"
						rel="noopener noreferrer"
					>
						{SITE.parentCompany} ({SITE.parentDomain})
					</a>
					.
				</p>
			</section>
		</main>
	);
}
