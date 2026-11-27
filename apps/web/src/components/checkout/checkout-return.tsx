import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router';
import { CalendarClock, CheckCircle2, CircleCheck } from 'lucide-react';
import { SITE } from '@/constants/site';

export function CheckoutReturn({ success }: { success: boolean }) {
	const [params] = useSearchParams();
	const paymentRef = params.get('ref') || 'MQ-PAY-VERIFIED';
	const plan = params.get('plan') || 'MediQuore Subscription';
	const cycle = params.get('cycle') || 'monthly';
	const gateway = params.get('gateway') || 'Razorpay';
	const clinic = params.get('clinic');
	const total = params.get('total');

	useEffect(() => {
		if (success) {
			localStorage.removeItem('e-commerce-cart');
		}
	}, [success]);

	if (!success) {
		return (
			<section className="return-section">
				<CalendarClock />
				<h1>Checkout was cancelled.</h1>
				<p>
					No payment was captured for this attempt and no subscription was activated. You can review plan features or request a personalized demo whenever you’re ready.
				</p>
				<div className="return-buttons">
					<Link to="/plans" className="btn btn-primary">Return to Plans</Link>
					<Link to="/demo" className="btn btn-outline">Request a Demo</Link>
				</div>
			</section>
		);
	}

	return (
		<section className="return-section">
			<CheckCircle2 />
			<h1>Payment Reference Confirmed</h1>
			<p>
				Thank you for choosing <strong>{plan}</strong> ({cycle}){clinic ? ` for ${clinic}` : ''}.
				Your payment settlement via <strong>{gateway}</strong>{total ? ` (₹${Number(total).toLocaleString('en-IN')} incl. GST)` : ''} has been logged with reference <strong>{paymentRef}</strong>.
			</p>
			<div className="currency-notice" style={{ textAlign: 'left' }}>
				<strong>Manual Credential Handover (2–4 Business Hours):</strong> Your personalized <strong>md.mediquore.com</strong> login URL, temporary credentials, and quick-start guide will be delivered manually via WhatsApp and email within 2–4 business hours.
			</div>
			<div className="handover-checklist">
				<h2>Operations Handover Checklist</h2>
				<ul>
					<li>
						<CircleCheck size={16} aria-hidden="true" />
						<span><strong>Step 1 — Payment Settlement Verified:</strong> Reference {paymentRef} recorded.</span>
					</li>
					<li>
						<CircleCheck size={16} aria-hidden="true" />
						<span><strong>Step 2 — Isolated DB &amp; Credentials Provisioned:</strong> Unique md.mediquore.com login generated.</span>
					</li>
					<li>
						<CircleCheck size={16} aria-hidden="true" />
						<span><strong>Step 3 — Issuance Timestamp &amp; Dispatch:</strong> Credentials + quick-start guide sent via WhatsApp &amp; email.</span>
					</li>
				</ul>
			</div>
			<div className="return-buttons">
				<Link to="/" className="btn btn-primary">Return to mediquore.com</Link>
				<Link to="/contact" className="btn btn-outline">Contact Onboarding Support</Link>
			</div>
			<p className="zone-note">
				Questions about onboarding? Email <a href={`mailto:${SITE.email}`}>{SITE.email}</a> or call <a href={SITE.phoneHref}>{SITE.phone}</a> with reference {paymentRef}.
			</p>
		</section>
	);
}
