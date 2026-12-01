import { Plus } from 'lucide-react';
import { faqs } from '@/data/mediquore';

export function Faq() {
	return (
		<section id="faq" className="section faq-section deferred-section" aria-labelledby="faq-title">
			<div className="section-marker">
					<h2 id="faq-title">
					Clear answers on onboarding,<br />
					GST, and data privacy.
				</h2>
				<p>
					Everything clinics, doctors, and administrators need to know before booking a walkthrough or starting a subscription.
				</p>
			</div>
			<div className="faq-list">
				{faqs.map((faq) => (
					<details key={faq.question}>
						<summary>
							{faq.question}
							<Plus size={18} />
						</summary>
						<p>{faq.answer}</p>
					</details>
				))}
			</div>
		</section>
	);
}
