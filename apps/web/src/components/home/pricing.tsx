import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Check } from 'lucide-react';
import { subscriptionPlans } from '@/data/mediquore';
import { calculateGstBreakup, formatInr } from '@/lib/validation';

export function Pricing() {
	const [cycle, setCycle] = useState<'monthly' | 'annual'>('annual');

	return (
		<section id="pricing" className="section pricing-section" aria-labelledby="pricing-title">
			<div className="section-heading">
				<div className="section-marker">
					<h2 id="pricing-title">
						Predictable pricing.<br />
						0% consultation commission.
					</h2>
				</div>
				<p>
					Choose monthly or annual billing with upfront GST disclosure, WhatsApp/SMS credit bundles, and 2–4 business hour credential handover.
				</p>
			</div>

			<div className="billing-toggle" role="group" aria-label="Billing cycle">
				<button
					type="button"
					aria-pressed={cycle === 'annual'}
					onClick={() => setCycle('annual')}
				>
					Annual Billing (Save 2 Months)
				</button>
				<button
					type="button"
					aria-pressed={cycle === 'monthly'}
					onClick={() => setCycle('monthly')}
				>
					Monthly Billing
				</button>
			</div>

			<div className="pricing-grid">
				{subscriptionPlans.map((plan) => {
					const { baseAmountInr: price, gstAmountInr: gst, totalAmountInr: total } = calculateGstBreakup(
						cycle === 'monthly' ? plan.monthlyInr : plan.annualInr,
					);
					return (
						<article
							key={plan.id}
							className={`price-card${plan.id === 'ai-addon' ? ' membership' : ''}`}
						>
							{plan.badge && <span className="membership-tag">{plan.badge}</span>}
										<h3>{plan.name}</h3>
							<p>{plan.tagline}</p>
							<div className="price">
								<strong>{formatInr(price)}</strong>
								<span>/ {cycle === 'monthly' ? 'month' : 'year'}</span>
							</div>
							<p className="gst-note">
								+ 18% GST ({formatInr(gst)}) · Total {formatInr(total)}
							</p>
							<ul>
								{plan.features.map((feat) => (
									<li key={feat}>
										<Check />
										<span>{feat}</span>
									</li>
								))}
							</ul>
							<Link
								className={`btn ${plan.id === 'ai-addon' ? 'btn-primary' : 'btn-dark'}`}
								to={`/plans?plan=${plan.id}&cycle=${cycle}`}
							>
								Buy {plan.name} <ArrowRight size={16} />
							</Link>
							<p className="price-small">{plan.creditsLabel}</p>
						</article>
					);
				})}
			</div>

			<p className="pricing-footer">
				Secured by Cashfree Payments (UPI, Cards &amp; NetBanking). Upon payment confirmation, your personalized <strong>md.mediquore.com</strong> login URL, temporary credentials, and quick-start guide are delivered manually via WhatsApp and email within 2–4 business hours.
			</p>
		</section>
	);
}
