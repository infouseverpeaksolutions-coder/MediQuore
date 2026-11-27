import { Link } from 'react-router';
import { ArrowRight, Check } from 'lucide-react';
import type { Route } from './+types/solutions';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import { ecosystemSurfaces, practiceSolutions } from '@/data/mediquore';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'Solutions for Doctors, Clinics & Hospitals — MediQuore',
			description:
				'Discover how MediQuore adapts to solo practitioners, multi-specialty polyclinics, and hospitals with isolated clinical privacy and zero commission.',
			image: SITE.hero,
		},
	);
}

export default function SolutionsPage() {
	return (
		<main id="main" className="page-main">
			<div className="page-top">
				<h1>
					Built for solo doctors,<br />
					polyclinics, and multi-department hospitals.
				</h1>
				<p>
					Whether running an independent consultation room or coordinating OPD and inpatient workflows across departments, MediQuore gives your clinical team full operational autonomy.
				</p>
			</div>

			<section className="section" style={{ paddingTop: 12 }}>
				<div className="solutions-stack">
					{practiceSolutions.map((sol) => (
						<article key={sol.id} id={sol.id} className="solution-row">
							<div>
								<span className="solution-audience">{sol.audience}</span>
								<h2>{sol.headline}</h2>
								<p>{sol.summary}</p>
								<p className="solution-plan-note">Recommended tier: <strong>{sol.recommendedPlan}</strong></p>
							</div>
							<div>
								<ul className="specialty-module-list" style={{ borderTop: 0, paddingTop: 0 }}>
									{sol.capabilities.map((cap) => (
										<li key={cap}>
											<Check size={15} aria-hidden="true" />
											<span>{cap}</span>
										</li>
									))}
								</ul>
								<div className="hero-buttons" style={{ marginTop: 22 }}>
									<Link to="/demo" className="btn btn-primary" style={{ minHeight: 44, padding: '10px 18px', fontSize: 12 }}>
										Request Tailored Demo <ArrowRight size={15} />
									</Link>
									<Link to="/plans" className="btn btn-outline" style={{ minHeight: 44, padding: '10px 18px', fontSize: 12 }}>
										View Subscription Plans
									</Link>
								</div>
							</div>
						</article>
					))}
				</div>
			</section>

			<section className="approach" style={{ marginTop: 20 }}>
				<div className="section" style={{ paddingBlock: 72 }}>
					<div className="section-marker">
						<h2 style={{ color: '#ffffff' }}>
							Three separated surfaces.<br />
							<span>Zero patient marketplace overlap.</span>
						</h2>
					</div>
					<div className="b2b-grid-3" style={{ marginTop: 32 }}>
						{ecosystemSurfaces.map((surface) => (
							<article key={surface.domain} className="surface-card">
								<div className="surface-card-head">
									<strong>{surface.title}</strong>
									<span className="surface-domain">{surface.domain}</span>
								</div>
								<p>{surface.description}</p>
							</article>
						))}
					</div>
				</div>
			</section>
		</main>
	);
}
