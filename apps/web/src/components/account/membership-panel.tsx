import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useMembership } from '@/hooks/use-membership';

export function MembershipPanel() {
	const { user, logout } = useAuth();
	const membership = useMembership({ poll: true });
	const [busy, setBusy] = useState(false);
	const navigate = useNavigate();
	const active = membership.active;
	const pendingHandover = !active
		? membership.subscriptions.find((sub) => sub.status === 'incomplete') ?? null
		: null;

	async function manage() {
		setBusy(true);
		await membership.manage();
		setBusy(false);
	}

	return (
		<section className="account-section">
			<div className="account-heading">
				<div>
					<h1>Your MediQuore Workspace</h1>
					<p>{user?.name ? `Welcome, ${String(user.name).split(' ')[0]}.` : 'Welcome back.'} {user?.email}</p>
				</div>
				<button type="button" className="text-button" onClick={() => { logout(); navigate('/login'); }}>
					Log out
				</button>
			</div>
			<div className="account-grid">
				<div className="account-panel">
					{membership.activating ? (
						<>
							<h2>Activating your membership…</h2>
							<p>We’re waiting for payment confirmation. This usually takes a few moments. Please don’t purchase another membership.</p>
							<div className="loading-state" style={{ minHeight: 70, margin: 20 }}>
								<span className="spinner" />Connecting your subscription
							</div>
						</>
					) : membership.loading ? (
						<div className="loading-state" style={{ minHeight: 160, margin: 20 }}>
							<span className="spinner" />Loading workspace status…
						</div>
					) : membership.processing && !active ? (
						<>
							<h2>Your payment is still processing.</h2>
							<p>Your subscription hasn’t appeared yet. Please check again in a moment rather than paying a second time.</p>
							<button type="button" onClick={membership.reload} className="btn btn-outline">Check again</button>
						</>
					) : membership.error && !active ? (
						<>
							<h2>Let’s try that again.</h2>
							<p>We couldn’t confirm your subscription status.</p>
						</>
					) : active ? (
						<>
							<h2>{active.product_title}</h2>
							<span className="status-badge">{active.status === 'trialing' ? 'Trialing' : 'Active'}</span>
							<dl className="account-details">
								<dt>Billing period</dt>
								<dd>{active.billing_interval}</dd>
							</dl>
							<dl className="account-details">
								<dt>Current period ends</dt>
								<dd>{active.current_period_end ? new Date(active.current_period_end).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : 'Awaiting billing details'}</dd>
							</dl>
							<button type="button" className="btn btn-primary" disabled={busy} onClick={manage}>
								{busy ? 'Opening billing…' : 'Manage subscription'}<ArrowRight size={16} />
							</button>
							<p>Manage billing, payment details, and cancellation securely in your billing portal.</p>
							<Link to="/plans" className="text-link">View pricing &amp; options <ArrowRight size={16} /></Link>
						</>
					) : pendingHandover ? (
						<>
							<h2>{pendingHandover.product_title}</h2>
							<span className="status-badge">Pending Credential Handover (2–4 Business Hours)</span>
							<dl className="account-details">
								<dt>Billing period</dt>
								<dd>{pendingHandover.billing_interval}</dd>
							</dl>
							<p>
								Your checkout is logged and under practitioner verification. Operations will deliver your dedicated{' '}
								<strong>md.mediquore.com</strong> credentials via WhatsApp and email within 2–4 business hours of payment settlement.
							</p>
							<Link to="/contact" className="btn btn-outline">Contact Onboarding Support <ArrowRight size={16} /></Link>
						</>
					) : (
						<>
							<h2>Set up your clinic workspace.</h2>
							<p>You don’t have an active plan yet. Explore Starter Pack or Premium AI to launch your clinic workspace.</p>
							<Link to="/plans" className="btn btn-primary">Explore plans <ArrowRight size={16} /></Link>
						</>
					)}
					{membership.error && (
						<div className="error-notice" role="alert">
							{membership.error}
							<button type="button" className="text-button" style={{ display: 'block', marginTop: 10 }} onClick={membership.reload}>Try again</button>
						</div>
					)}
				</div>
				<aside className="account-panel account-side">
					<h2>md.mediquore.com Handover</h2>
					<p>Verified practitioner login URLs, isolated per-doctor databases, and quick-start guides are delivered manually within 2–4 business hours after payment confirmation.</p>
					<Link to="/platform" className="btn btn-outline">Explore EMR platform <ArrowRight size={16} /></Link>
					<p className="account-notice">No clinical records are stored on the public mediquore.com portal.</p>
				</aside>
			</div>
			<p className="account-notice">MediQuore is not an emergency service. In India, call 112 or 108 if you need urgent medical attention.</p>
		</section>
	);
}
