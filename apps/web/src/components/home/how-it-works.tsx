import { Link } from 'react-router';
import { ArrowRight, CreditCard, KeyRound, UserCheck } from 'lucide-react';

export function HowItWorks() {
	return (
		<section id="how-it-works" className="section how-section" aria-labelledby="onboarding-title">
			<div className="section-heading">
				<div className="section-marker">
					<h2 id="onboarding-title">
						Live in 2–4 business hours.<br />
						Verified human handover.
					</h2>
				</div>
				<p>
					Digitize your outpatient workflow right away. Our operations team verifies every practitioner account and delivers your dedicated workspace credentials directly.
				</p>
			</div>
			<div className="steps">
				<article>
					<span className="step-number">01</span>
					<CreditCard />
					<h3>Request a Demo or Select Plan</h3>
					<p>
						Book a personalized walkthrough or complete upfront plan checkout (Starter Pack or Premium AI) via Razorpay or Cashfree.
					</p>
				</article>
				<article>
					<span className="step-number">02</span>
					<UserCheck />
					<h3>Payment &amp; Practitioner Verification</h3>
					<p>
						Operations confirms payment settlement, verifies medical registration details, and provisions your isolated per-doctor database.
					</p>
				</article>
				<article>
					<span className="step-number">03</span>
					<KeyRound />
					<h3>Credential Handover on WhatsApp &amp; Email</h3>
					<p>
						Receive your personalized <strong>md.mediquore.com</strong> login URL, temporary credentials, and quick-start guide within 2–4 business hours.
					</p>
				</article>
			</div>
			<Link to="/plans" className="text-link">
				Compare plans &amp; start onboarding <ArrowRight size={18} />
			</Link>
		</section>
	);
}
