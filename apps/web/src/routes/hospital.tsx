import { useState } from 'react';
import {
	ArrowDown,
	ArrowRight,
	BarChart3,
	BedDouble,
	Bot,
	Building2,
	CalendarCheck,
	Check,
	ClipboardList,
	CreditCard,
	FileText,
	Lock,
	Pill,
	ShieldAlert,
	ShieldCheck,
	Stethoscope,
	Users,
} from 'lucide-react';
import type { Route } from './+types/hospital';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import {
	accommodationAdvancedFeatures,
	accommodationCoreFeatures,
	coreHospitalFeatures,
	expiryAlertBuckets,
	hospitalChallenges,
	hospitalPlans,
	orviaAiFeatures,
	pharmacyModuleFeatures,
	securityArchitectureItems,
	unifiedPlatformPillars,
	type CoreHospitalFeature,
} from '@/data/hospital';
import { PharmacyExpiryTable } from '@/components/hospital/pharmacy-expiry-table';
import { HospitalDemoForm } from '@/components/hospital/hospital-demo-form';

const FEATURE_ICONS: Record<CoreHospitalFeature['icon'], typeof Building2> = {
	Building2,
	Stethoscope,
	Users,
	ClipboardList,
	CalendarCheck,
	FileText,
	Pill,
	CreditCard,
	BarChart3,
};

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'Complete Hospital Management Software — MediQuore',
			description:
				'Manage doctors, patients, appointments, medical records, FEFO pharmacy expiry tracking, room & bed accommodation, billing, and ORVIA AI assistance on one connected platform.',
			image: SITE.lifestyle,
			jsonLd: {
				'@context': 'https://schema.org',
				'@type': 'SoftwareApplication',
				name: 'MediQuore Hospital Management Software',
				applicationCategory: 'MedicalApplication',
				operatingSystem: 'Web',
				provider: { '@type': 'Organization', name: SITE.name },
			},
		},
	);
}

export default function HospitalPage() {
	const [selectedPlanLabel, setSelectedPlanLabel] = useState<string>(
		'Hospital Enterprise (Large & Multi-Speciality)',
	);

	const scrollToDemoWithPlan = (label?: string) => {
		if (label) {
			setSelectedPlanLabel(label);
		}
		const target = document.getElementById('hospital-demo');
		if (target) {
			const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
			target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
			const firstInput = target.querySelector<HTMLInputElement>('input');
			if (firstInput) {
				window.setTimeout(() => firstInput.focus({ preventScroll: true }), prefersReduced ? 0 : 400);
			}
		}
	};

	return (
		<main id="main" className="page-main">
			{/* SECTION 1: HERO */}
			<section className="hero hosp-hero" aria-labelledby="hospital-hero-title">
				<img
					className="hero-image"
					src={SITE.lifestyle}
					alt="Medical team reviewing connected hospital workflows inside MediQuore"
					width={1920}
					height={1080}
					fetchPriority="high"
				/>
				<div className="hero-shade" />
				<div className="hero-grid" />
				<div className="hero-content">
					<h1 id="hospital-hero-title">Complete Hospital Management Software</h1>
					<p>
						Manage doctors, patients, appointments, medical records, pharmacy, billing and hospital operations through one intelligent, connected platform.
					</p>
					<div className="hero-buttons">
						<a
							href="#hospital-demo"
							className="btn btn-primary"
							onClick={(e) => {
								e.preventDefault();
								scrollToDemoWithPlan();
							}}
						>
							Book a Hospital Demo <ArrowRight size={18} aria-hidden="true" />
						</a>
						<a href="#hospital-features" className="btn btn-glass">
							Explore Features <ArrowDown size={17} aria-hidden="true" />
						</a>
					</div>
				</div>
			</section>

			{/* SECTION 2: HOSPITAL CHALLENGES */}
			<section className="section" aria-labelledby="hospital-challenges-title">
				<div className="section-heading">
					<div className="section-marker">
						<h2 id="hospital-challenges-title">
							Why disconnected hospital systems<br />
							slow clinical care down.
						</h2>
					</div>
					<p>
						Replace fragmented registers, isolated billing counters, and manual bed trackers with coordinated workflows across every department.
					</p>
				</div>

				<div className="hosp-challenge-grid">
					{hospitalChallenges.map((challenge) => (
						<article key={challenge.id} className="doctor-card">
							<div>
								<h3 style={{ fontSize: 18, fontWeight: 600 }}>{challenge.title}</h3>
								<p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--mq-text-secondary)', marginTop: 10 }}>
									{challenge.detail}
								</p>
							</div>
						</article>
					))}
				</div>
			</section>

			{/* SECTION 3: UNIFIED HOSPITAL PLATFORM */}
			<section className="approach" aria-labelledby="unified-platform-title">
				<div className="section">
					<div className="section-heading" style={{ alignItems: 'flex-start' }}>
						<div className="section-marker">
							<h2 id="unified-platform-title" style={{ color: '#ffffff' }}>
								One connected hospital platform.<br />
								<span>Every team on the same real-time ledger.</span>
							</h2>
						</div>
						<p style={{ color: '#cde0d8' }}>
							Unify clinical rooms, reception counters, inpatient wards, pharmacy counters, and billing teams under controlled role-based permissions.
						</p>
					</div>

					<div className="hosp-unified-grid">
						{unifiedPlatformPillars.map((pillar) => (
							<article key={pillar.id} className="surface-card">
								<div className="surface-card-head">
									<strong>{pillar.title}</strong>
									<span className="surface-domain">Connected</span>
								</div>
								<p>{pillar.summary}</p>
							</article>
						))}
					</div>
				</div>
			</section>

			{/* SECTION 4: CORE HOSPITAL FEATURES */}
			<section id="hospital-features" className="section" aria-labelledby="core-features-title">
				<div className="section-heading">
					<div className="section-marker">
						<h2 id="core-features-title">
							Nine core modules built for<br />
							modern hospital operations.
						</h2>
					</div>
					<p>
						Every module shares consistent patient, doctor, and invoice records while isolating sensitive operations per hospital and branch.
					</p>
				</div>

				<div className="hosp-features-grid">
					{coreHospitalFeatures.map((feat) => {
						const IconComponent = FEATURE_ICONS[feat.icon];
						return (
							<article key={feat.id} className="doctor-card">
								<div>
									<div className="doctor-card-top">
										<h3 style={{ fontSize: 18, fontWeight: 600 }}>{feat.title}</h3>
										<span className="hosp-feature-icon" aria-hidden="true">
											<IconComponent size={20} />
										</span>
									</div>
									<p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--mq-text-secondary)', marginTop: 12 }}>
										{feat.description}
									</p>
								</div>
							</article>
						);
					})}
				</div>
			</section>

			{/* SECTION 5: PHARMACY MANAGEMENT & BATCH EXPIRY TRACKING */}
			<section id="hospital-pharmacy" className="ai-band deferred-section" aria-labelledby="pharmacy-title">
				<div className="section">
					<div className="section-heading">
						<div className="section-marker">
							<h2 id="pharmacy-title">
								Pharmacy Management with<br />
								FEFO &amp; automated expiry blocking.
							</h2>
						</div>
						<p>
							Track suppliers, batch manufacturing and expiry dates, low stock alerts, barcode dispensing, returns, and integrated pharmacy billing.
						</p>
					</div>

					<div className="hosp-chip-grid" aria-label="Pharmacy capabilities">
						{pharmacyModuleFeatures.map((item) => (
							<span key={item} className="language-chip" style={{ background: '#ffffff' }}>
								{item}
							</span>
						))}
					</div>

					<div className="hosp-expiry-alerts-grid">
						{expiryAlertBuckets.map((bucket) => (
							<article key={bucket.level} className="hosp-alert-card">
								<span className={`hosp-alert-badge is-${bucket.level.toLowerCase()}`}>{bucket.level}</span>
								<h4>{bucket.rule}</h4>
								<p>{bucket.behavior}</p>
							</article>
						))}
					</div>

					<PharmacyExpiryTable />

					<div className="currency-notice hosp-server-note">
						<ShieldAlert size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
						<div>
							<strong>Automated Daily Expiry Checks &amp; Server-Enforced Blocking:</strong> Batches are checked daily for Expired, Critical (&le;30 days), and Upcoming (&le;60 days) thresholds, sorted by First Expiry, First Out (FEFO), and strictly rejected by server dispensing transactions whenever past expiry.
						</div>
					</div>
				</div>
			</section>

			{/* SECTION 6: HOSPITAL ACCOMMODATION MANAGEMENT */}
			<section id="hospital-accommodation" className="section deferred-section" aria-labelledby="accommodation-title">
				<div className="section-heading">
					<div className="section-marker">
						<h2 id="accommodation-title">
							Hospital Accommodation,<br />
							ward, and bed management.
						</h2>
					</div>
					<p>
						Coordinate admissions, room allocations, ICU and general ward capacity, patient transfers, housekeeping status, and bed billing across buildings.
					</p>
				</div>

				<div className="b2b-grid-2" style={{ marginTop: 32 }}>
					<article className="doctor-card">
						<div>
							<div className="doctor-card-top">
								<div>
									<h3 style={{ fontSize: 20, fontWeight: 600 }}>Core Accommodation Workflows</h3>
									<p className="doctor-card-meta">Daily inpatient &amp; front-desk coordination</p>
								</div>
								<span className="hosp-feature-icon" aria-hidden="true">
									<BedDouble size={20} />
								</span>
							</div>
							<ul className="specialty-module-list" style={{ marginTop: 18 }}>
								{accommodationCoreFeatures.map((feat) => (
									<li key={feat}>
										<Check size={15} aria-hidden="true" />
										<span>{feat}</span>
									</li>
								))}
							</ul>
						</div>
					</article>

					<article className="doctor-card" style={{ background: 'var(--mq-mint-pale)' }}>
						<div>
							<div className="doctor-card-top">
								<div>
									<h3 style={{ fontSize: 20, fontWeight: 600 }}>Advanced Multi-Facility Controls</h3>
									<p className="doctor-card-meta">Enterprise ward, ICU &amp; staff housing support</p>
								</div>
								<span className="hosp-feature-icon" aria-hidden="true">
									<Building2 size={20} />
								</span>
							</div>
							<ul className="specialty-module-list" style={{ marginTop: 18 }}>
								{accommodationAdvancedFeatures.map((feat) => (
									<li key={feat}>
										<Check size={15} aria-hidden="true" />
										<span>{feat}</span>
									</li>
								))}
							</ul>
							<p style={{ fontSize: 12, color: 'var(--mq-text-secondary)', marginTop: 18, lineHeight: 1.7 }}>
								Every bed state transition, room transfer, and housekeeping update executes inside transactional hospital-scoped services with audit logging.
							</p>
						</div>
					</article>
				</div>
			</section>

			{/* SECTION 7: AI CLINICAL ASSISTANT — ORVIA AI */}
			<section id="hospital-ai" className="approach deferred-section" aria-labelledby="orvia-ai-title">
				<div className="section">
					<div className="hosp-ai-split">
						<div>
							<div className="section-marker">
								<h2 id="orvia-ai-title" style={{ color: '#ffffff' }}>
									ORVIA AI.<br />
									<span>Documentation assistance for clinical teams.</span>
								</h2>
							</div>
							<p style={{ color: '#cde0d8', fontSize: 14, lineHeight: 1.8, marginTop: 20 }}>
								Reduce manual charting overhead across inpatient and outpatient departments with structured clinical drafting, patient record summaries, and operational hospital insights.
							</p>

							<div className="hosp-ai-disclaimer" role="note">
								<Bot size={20} aria-hidden="true" style={{ color: 'var(--mq-green)', flexShrink: 0, marginTop: 2 }} />
								<div>
									<strong>Clinician Review Required:</strong> AI-generated clinical summaries, note drafts, and prescription suggestions from ORVIA AI must be reviewed and approved by an authorized healthcare professional before being used in patient care. ORVIA AI is a documentation assistant, not an autonomous doctor.
								</div>
							</div>
						</div>

						<div className="doctor-card" style={{ background: '#112920', borderColor: '#2ccb9140', color: '#ffffff' }}>
							<h3 style={{ fontSize: 19, fontWeight: 600, color: '#ffffff' }}>ORVIA AI Capabilities</h3>
							<ul className="specialty-module-list" style={{ borderColor: '#ffffff1f', marginTop: 16 }}>
								{orviaAiFeatures.map((item) => (
									<li key={item} style={{ color: '#e6f2ed' }}>
										<Check size={15} style={{ color: 'var(--mq-green)' }} aria-hidden="true" />
										<span>{item}</span>
									</li>
								))}
							</ul>
						</div>
					</div>
				</div>
			</section>

			{/* SECTION 8: HOSPITAL SUBSCRIPTION PLANS */}
			<section id="hospital-plans" className="section pricing-section deferred-section" aria-labelledby="hospital-plans-title">
				<div className="section-heading">
					<div className="section-marker">
						<h2 id="hospital-plans-title">
							Hospital plans tailored to<br />
							your beds, branches, and teams.
						</h2>
					</div>
					<p>
						Choose Hospital Standard for single facilities or Hospital Enterprise for multi-branch operations with pharmacy, accommodation, and ORVIA AI.
					</p>
				</div>

				<div className="pricing-grid">
					{hospitalPlans.map((plan) => (
						<article key={plan.id} className={`price-card${plan.highlighted ? ' membership' : ''}`}>
							<span className="membership-tag">{plan.badge}</span>
							<h3>{plan.name}</h3>
							<p>Target: <strong>{plan.target}</strong></p>

							<div className="price" style={{ marginTop: 18 }}>
								<strong style={{ fontSize: 30, letterSpacing: '-0.8px' }}>{plan.ctaLabel}</strong>
							</div>

							<ul>
								{plan.features.map((feat) => (
									<li key={feat}>
										<Check aria-hidden="true" />
										<span>{feat}</span>
									</li>
								))}
							</ul>

							{plan.addons.length > 0 && (
								<div className="hosp-addons-box">
									<strong>Optional Paid Add-ons:</strong>
									<ul>
										{plan.addons.map((addon) => (
											<li key={addon}>
												<Check aria-hidden="true" />
												<span>{addon}</span>
											</li>
										))}
									</ul>
								</div>
							)}

							<button
								type="button"
								className={`btn ${plan.highlighted ? 'btn-primary' : 'btn-dark'}`}
								onClick={() => scrollToDemoWithPlan(`${plan.name} (${plan.target})`)}
							>
								{plan.ctaLabel} <ArrowRight size={16} aria-hidden="true" />
							</button>
						</article>
					))}
				</div>
			</section>

			{/* SECTION 9: SECURITY AND DATA MANAGEMENT */}
			<section id="hospital-security" className="ai-band deferred-section" aria-labelledby="hospital-security-title">
				<div className="section">
					<div className="section-heading">
						<div className="section-marker">
							<h2 id="hospital-security-title">
								Security and structured<br />
								hospital data isolation.
							</h2>
						</div>
						<p>
							Built on isolated tenant boundaries, server-side authorization checks, encrypted transport, and traceable medical and financial audit logging.
						</p>
					</div>

					<div className="hosp-security-grid">
						{securityArchitectureItems.map((sec) => (
							<article key={sec.title} className="doctor-card">
								<div>
									<div className="doctor-card-top">
										<h3 style={{ fontSize: 17, fontWeight: 600 }}>{sec.title}</h3>
										<span className="hosp-feature-icon" aria-hidden="true">
											{sec.title === 'Audit Logs' ? <ShieldCheck size={19} /> : <Lock size={19} />}
										</span>
									</div>
									<p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--mq-text-secondary)', marginTop: 10 }}>
										{sec.description}
									</p>
								</div>
							</article>
						))}
					</div>
				</div>
			</section>

			{/* SECTION 10: FINAL CTA & SCHEDULE A DEMO FORM */}
			<section id="hospital-demo" className="demo-band deferred-section" aria-labelledby="hospital-cta-title">
				<div className="section demo-grid">
					<div className="demo-copy">
						<div className="section-marker">
							<h2 id="hospital-cta-title">Transform Your Hospital Operations with MediQuore</h2>
						</div>
						<p>
							Connect hospital departments, simplify daily workflows and deliver a more organized healthcare experience.
						</p>
						<div className="hero-buttons" style={{ marginTop: 26 }}>
							<button
								type="button"
								className="btn btn-primary"
								onClick={() => scrollToDemoWithPlan()}
							>
								Schedule a Demo <ArrowRight size={17} aria-hidden="true" />
							</button>
						</div>
						<ul className="demo-highlights">
							<li>
								<ShieldCheck size={18} aria-hidden="true" />
								<span>Live walkthrough tailored to beds, pharmacy FEFO workflows &amp; branch count</span>
							</li>
							<li>
								<ShieldCheck size={18} aria-hidden="true" />
								<span>Hospital-scoped MySQL tenant isolation &amp; role permission demo</span>
							</li>
							<li>
								<ShieldCheck size={18} aria-hidden="true" />
								<span>Direct callback and quote from MediQuore onboarding specialists</span>
							</li>
						</ul>
					</div>

					<HospitalDemoForm selectedTierLabel={selectedPlanLabel} />
				</div>
			</section>
		</main>
	);
}
