import { Quote } from 'lucide-react';
import { personaHighlights } from '@/data/mediquore';

export function Reviews() {
	return (
		<section className="reviews-band deferred-section" aria-labelledby="personas-title">
			<div className="section">
				<div className="section-heading">
					<div className="section-marker">
							<h2 id="personas-title">
							Built for solo practitioners,<br />
							polyclinics, and hospital teams.
						</h2>
					</div>
					<p>
						Every workflow on mediquore.com streamlines clinic digitization.<br />
						<small>Designed for doctors, clinic owners, and care administrators.</small>
					</p>
				</div>
				<div className="review-grid">
					{personaHighlights.map((persona) => (
						<article key={persona.name}>
							<Quote className="quote-icon" size={24} />
							<blockquote>“{persona.quote}”</blockquote>
							<div className="review-person">
								<span>{persona.initials}</span>
								<div>
									<strong>{persona.name}</strong>
									<small>{persona.context}</small>
								</div>
							</div>
						</article>
					))}
				</div>
			</div>
		</section>
	);
}
