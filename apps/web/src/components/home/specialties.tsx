import { useState } from 'react';
import { ArrowRight, Check, Stethoscope } from 'lucide-react';
import { Link } from 'react-router';
import { clinicalSpecialties } from '@/data/mediquore';

const CATEGORIES = ['All Specialties', 'Primary & Chronic', 'Family & Skin', 'Specialized Care'] as const;

export function SpecialtiesShowcase() {
	const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('All Specialties');
	const filtered = selectedCategory === 'All Specialties'
		? clinicalSpecialties.slice(0, 6)
		: clinicalSpecialties.filter((spec) => spec.category === selectedCategory);

	return (
		<section id="specialties" className="directory-band deferred-section" aria-labelledby="specialties-title">
			<div className="section">
				<div className="section-heading">
					<div className="section-marker">
						<h2 id="specialties-title">
							Tailored across 16+ specialties.<br />
							Structured for your OPD flow.
						</h2>
					</div>
					<Link className="text-link" to="/specialties">
						Explore all clinical specialties <ArrowRight size={17} />
					</Link>
				</div>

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

				<div className="directory-grid">
					{filtered.map((spec) => (
						<article className="doctor-card" key={spec.slug}>
							<div>
								<div className="doctor-card-top">
									<div>
										<h3>{spec.name}</h3>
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

				<p className="zone-note" style={{ marginTop: 22 }}>
					Prescriptions and care notes support 14+ Indian regional languages with customizable clinic templates inside md.mediquore.com.
				</p>
			</div>
		</section>
	);
}
