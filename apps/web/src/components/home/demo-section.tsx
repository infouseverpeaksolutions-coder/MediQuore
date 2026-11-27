import { CheckCircle2 } from 'lucide-react';
import { DemoRequestForm } from '@/components/forms/demo-request-form';

export function DemoSection() {
	return (
		<section id="demo" className="demo-band" aria-labelledby="demo-section-title">
			<div className="section demo-grid">
				<div className="demo-copy">
					<div className="section-marker">
							<h2 id="demo-section-title">
							See MediQuore tailored to your clinic workflow.
						</h2>
					</div>
					<p>
						Schedule a 20-minute guided walkthrough with our onboarding team. We cover outpatient EMR speed, VITA AI voice-to-Rx drafting, and WhatsApp patient alert bundles.
					</p>
					<ul className="demo-highlights">
						<li>
							<CheckCircle2 size={18} />
							<span>Instant sales &amp; founder alert triggered on submission</span>
						</li>
						<li>
							<CheckCircle2 size={18} />
							<span>Starter Pack vs. Premium AI comparison &amp; WhatsApp credit sizing</span>
						</li>
						<li>
							<CheckCircle2 size={18} />
							<span>Clear Phase-1 credential handover timeline (2–4 business hours post-checkout)</span>
						</li>
					</ul>
				</div>
				<DemoRequestForm />
			</div>
		</section>
	);
}
