import { Link } from 'react-router';
import { ArrowRight, Check } from 'lucide-react';
import { coreCapabilities } from '@/data/mediquore';

export function CareServices() {
	return (
		<section id="care" className="section care-section deferred-section" aria-labelledby="capabilities-title">
			<div className="section-marker">
					<h2 id="capabilities-title">
					Faster OPD workflows.<br />
					Full control over your practice.
				</h2>
			</div>
			<div className="service-rows">
				{coreCapabilities.map((item) => (
					<article className="service-row" key={item.number}>
						<div className="service-copy">
							<h3>{item.title}</h3>
							<p>{item.description}</p>
							<ul>
								{item.points.map((point) => (
									<li key={point}>
										<Check size={15} />
										{point}
									</li>
								))}
							</ul>
							<Link className="btn btn-outline" to={item.ctaTo}>
								{item.ctaLabel}
								<ArrowRight size={16} />
							</Link>
						</div>
						<div className="service-photo">
							<img src={item.image} alt={item.alt} width={1024} height={576} loading="lazy" />
							<span className="photo-corner" />
						</div>
					</article>
				))}
			</div>
		</section>
	);
}
