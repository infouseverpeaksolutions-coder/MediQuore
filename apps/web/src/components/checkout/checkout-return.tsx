import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router';
import { CalendarClock, CheckCircle2, CircleCheck } from 'lucide-react';
import { SITE } from '@/constants/site';
import { formatInr } from '@/lib/validation';

export function CheckoutReturn({
	success,
	orderStatus,
	verifiedOrderId,
	verifiedAmount,
}: {
	success: boolean;
	orderStatus?: string | null;
	verifiedOrderId?: string | null;
	verifiedAmount?: number | null;
}) {
	const [params] = useSearchParams();
	const paymentRef = verifiedOrderId || params.get('order_id') || params.get('ref') || 'MQ-PAY-VERIFIED';
	const plan = params.get('plan') || 'MediQuore Subscription';
	const cycle = params.get('cycle') || 'monthly';
	const gateway = params.get('gateway') || 'Cashfree';
	const clinic = params.get('clinic');
	const rawTotal = params.get('total');
	const parsedTotal = rawTotal !== null ? Number(rawTotal) : Number.NaN;
	const displayTotal =
		verifiedAmount && Number.isFinite(verifiedAmount) && verifiedAmount > 0
			? verifiedAmount
			: Number.isFinite(parsedTotal) && parsedTotal > 0
				? parsedTotal
				: null;

	const paymentIncomplete =
		Boolean(orderStatus) && orderStatus !== 'PAID';

	useEffect(() => {
		if (success && !paymentIncomplete) {
			try {
				localStorage.removeItem('e-commerce-cart');
			} catch {
				// Ignore storage access errors
			}
		}
	}, [success, paymentIncomplete]);

	if (!success || paymentIncomplete) {
		return (
			<section className="return-section">
				<CalendarClock />
				<h1>{paymentIncomplete ? 'Payment not completed yet.' : 'Checkout was cancelled.'}</h1>
				<p>
					{paymentIncomplete
						? `Order ${paymentRef} is currently marked as ${orderStatus} at Cashfree Payments. No subscription has been activated yet. You can retry checkout or request a guided demo.`
						: 'No payment was captured for this attempt and no subscription was activated. You can review plan features or request a personalized demo whenever you’re ready.'}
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
			<h1>{orderStatus === 'PAID' ? 'Payment Verified via Cashfree' : 'Payment Reference Confirmed'}</h1>
			<p>
				Thank you for choosing <strong>{plan}</strong> ({cycle}){clinic ? ` for ${clinic}` : ''}.
				Your payment settlement via <strong>{gateway}</strong>{displayTotal ? ` (${formatInr(displayTotal)} incl. GST)` : ''} has been logged with reference <strong>{paymentRef}</strong>.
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
