import { ArrowUpRight } from 'lucide-react';
import { SITE } from '@/constants/site';
import { ecosystemSurfaces } from '@/data/mediquore';

export function Approach() {
	return (
		<section id="ecosystem" className="approach" aria-labelledby="ecosystem-title">
			<div className="approach-inner">
				<div className="approach-copy">
					<div className="section-marker">
							<h2 id="ecosystem-title">
							Three connected surfaces.<br />
							<span>One seamless clinical workflow.</span>
						</h2>
					</div>
					<p>
						MediQuore separates public acquisition, isolated clinical EMR operations, and automated patient reminders so doctors launch quickly without sacrificing privacy.
					</p>
					<div className="surface-cards">
						{ecosystemSurfaces.map((surface) => (
							<article className="surface-card" key={surface.domain}>
								<div className="surface-card-head">
									<strong>{surface.title}</strong>
									<span className="surface-domain">{surface.domain}</span>
								</div>
								<p>{surface.description}</p>
							</article>
						))}
					</div>
					<a className="text-link light" href="#ai-showcase">
						Explore VITA AI &amp; interactive previews <ArrowUpRight size={18} />
					</a>
				</div>
				<div className="approach-photo">
					<img
						src={SITE.home}
						alt="Doctor sharing a digital clinical tablet with a young patient in the clinic"
						width={1024}
						height={1024}
						loading="lazy"
					/>
					<span className="image-caption">
						MEDIQUORE.COM → MD.MEDIQUORE.COM → PATIENT APP
					</span>
				</div>
			</div>
		</section>
	);
}
