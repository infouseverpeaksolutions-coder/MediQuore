import { useId, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { AlertCircle, ArrowRight, Check, Lock } from 'lucide-react';
import authSession from '@/lib/auth-session';
import { subscriptionPlans, type SubscriptionPlan } from '@/data/mediquore';
import { calculateGstBreakup, formatInr, isValidEmail, isValidIndianMobile } from '@/lib/validation';

type CheckoutField = 'doctorName' | 'clinicName' | 'mobile' | 'email';

type CashfreeSdkInstance = {
	checkout: (options: {
		paymentSessionId: string;
		redirectTarget?: '_self' | '_blank' | '_top' | '_modal';
	}) => Promise<{ error?: { message?: string } } | undefined>;
};

declare global {
	interface Window {
		Cashfree?: (options: { mode: 'sandbox' | 'production' }) => CashfreeSdkInstance;
	}
}

let cashfreeSdkPromise: Promise<void> | null = null;

function loadCashfreeSdk(): Promise<void> {
	if (typeof window === 'undefined') {
		return Promise.reject(new Error('Cashfree SDK requires a browser environment.'));
	}
	if (window.Cashfree) {
		return Promise.resolve();
	}
	if (!cashfreeSdkPromise) {
		cashfreeSdkPromise = new Promise<void>((resolve, reject) => {
			const script = document.createElement('script');
			script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
			script.async = true;
			const timer = window.setTimeout(() => {
				cashfreeSdkPromise = null;
				script.remove();
				reject(new Error('Cashfree Payments SDK timed out.'));
			}, 15_000);
			script.onload = () => {
				window.clearTimeout(timer);
				resolve();
			};
			script.onerror = () => {
				window.clearTimeout(timer);
				cashfreeSdkPromise = null;
				reject(new Error('Failed to load Cashfree Payments SDK.'));
			};
			document.head.appendChild(script);
		});
	}
	return cashfreeSdkPromise;
}

export function PlanOptions() {
	const [params] = useSearchParams();
	const navigate = useNavigate();
	const baseId = useId();

	const planParam = params.get('plan');
	const normalizedPlanParam =
		planParam === 'starter-pack'
			? 'solo-starter'
			: planParam === 'premium-ai'
				? 'ai-addon'
				: planParam;
	const initialPlan = subscriptionPlans.find((p) => p.id === normalizedPlanParam)?.id ?? 'ai-addon';
	const initialCycle = params.get('cycle') === 'monthly' ? 'monthly' : 'annual';

	const [cycle, setCycle] = useState<'monthly' | 'annual'>(initialCycle);
	const [selectedPlanId, setSelectedPlanId] = useState<SubscriptionPlan['id']>(initialPlan);
	const gateway = 'Cashfree' as const;

	const [doctorName, setDoctorName] = useState('');
	const [clinicName, setClinicName] = useState('');
	const [mobile, setMobile] = useState('');
	const [email, setEmail] = useState('');
	const [touched, setTouched] = useState<Record<CheckoutField, boolean>>({
		doctorName: false,
		clinicName: false,
		mobile: false,
		email: false,
	});
	const [liveAnnouncement, setLiveAnnouncement] = useState('');
	const [submitting, setSubmitting] = useState(false);
	const [serverError, setServerError] = useState('');

	const activePlan = subscriptionPlans.find((p) => p.id === selectedPlanId) ?? subscriptionPlans[1];
	const { baseAmountInr: basePrice, gstAmountInr: gstAmount, totalAmountInr: totalAmount } = calculateGstBreakup(
		cycle === 'monthly' ? activePlan.monthlyInr : activePlan.annualInr,
	);

	const validate = (key: CheckoutField, value: string): string => {
		const trimmed = value.trim();
		if (key === 'doctorName') {
			return trimmed.length >= 2 ? '' : 'Enter the primary doctor’s name.';
		}
		if (key === 'clinicName') {
			return trimmed.length >= 2 ? '' : 'Enter your clinic or practice name.';
		}
		if (key === 'mobile') {
			return isValidIndianMobile(trimmed)
				? ''
				: 'Enter a valid 10-digit WhatsApp / mobile number for credential delivery.';
		}
		if (key === 'email') {
			return isValidEmail(trimmed)
				? ''
				: 'Enter a valid email address in the format doctor@clinic.com.';
		}
		return '';
	};

	const errors: Record<CheckoutField, string> = {
		doctorName: touched.doctorName ? validate('doctorName', doctorName) : '',
		clinicName: touched.clinicName ? validate('clinicName', clinicName) : '',
		mobile: touched.mobile ? validate('mobile', mobile) : '',
		email: touched.email ? validate('email', email) : '',
	};

	const handleCheckoutSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setServerError('');

		const e1 = validate('doctorName', doctorName);
		const e2 = validate('clinicName', clinicName);
		const e3 = validate('mobile', mobile);
		const e4 = validate('email', email);
		setTouched({ doctorName: true, clinicName: true, mobile: true, email: true });

		if (e1 || e2 || e3 || e4) {
			const firstId = e1
				? `${baseId}-doctor`
				: e2
					? `${baseId}-clinic`
					: e3
						? `${baseId}-mobile`
						: `${baseId}-email`;
			document.getElementById(firstId)?.focus();
			setLiveAnnouncement(e1 || e2 || e3 || e4);
			return;
		}

		setSubmitting(true);
		try {
			const token = authSession.getToken();
			const res = await fetch('/api/plan-checkout', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					...(token ? { Authorization: `Bearer ${token}` } : {}),
				},
				body: JSON.stringify({
					planId: activePlan.id,
					planName: activePlan.name,
					billingCycle: cycle,
					gateway,
					baseAmountInr: basePrice,
					gstAmountInr: gstAmount,
					totalAmountInr: totalAmount,
					doctorName: doctorName.trim(),
					clinicName: clinicName.trim(),
					mobile: mobile.trim(),
					email: email.trim(),
				}),
			});
			const data = (await res.json().catch(() => null)) as
				| {
						error?: string;
						paymentRef?: string;
						paymentSessionId?: string | null;
						cashfreeMode?: 'sandbox' | 'production' | null;
				  }
				| null;
			if (!res.ok || !data?.paymentRef) {
				setServerError(data?.error || 'Could not initiate checkout. Please try again.');
				return;
			}

			if (data.paymentSessionId && data.cashfreeMode) {
				try {
					await loadCashfreeSdk();
				} catch {
					setServerError('Unable to load Cashfree Payments checkout script. Please disable strict blockers or try again.');
					return;
				}
				const cashfree = window.Cashfree?.({ mode: data.cashfreeMode });
				if (!cashfree) {
					setServerError('Could not initialize Cashfree checkout. Please try again.');
					return;
				}
				const result = await cashfree.checkout({
					paymentSessionId: data.paymentSessionId,
					redirectTarget: '_self',
				});
				if (result?.error) {
					setServerError(result.error.message || 'Cashfree checkout was cancelled.');
				}
				return;
			}

			const qs = new URLSearchParams({
				ref: data.paymentRef,
				plan: activePlan.name,
				cycle,
				gateway,
				total: String(totalAmount),
				clinic: clinicName.trim(),
			});
			navigate(`/checkout/success?${qs.toString()}`);
		} catch {
			setServerError('Network error while preparing payment gateway checkout. Please try again.');
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<section className="section pricing-section" style={{ paddingTop: 20 }}>
			<div className="billing-toggle" role="group" aria-label="Billing cycle">
				<button type="button" aria-pressed={cycle === 'annual'} onClick={() => setCycle('annual')}>
					Annual Billing (Save 2 Months)
				</button>
				<button type="button" aria-pressed={cycle === 'monthly'} onClick={() => setCycle('monthly')}>
					Monthly Billing
				</button>
			</div>

			<div className="pricing-grid">
				{subscriptionPlans.map((plan) => {
					const { baseAmountInr: price, gstAmountInr: gst, totalAmountInr: total } = calculateGstBreakup(
						cycle === 'monthly' ? plan.monthlyInr : plan.annualInr,
					);
					const isSelected = plan.id === selectedPlanId;
					return (
						<article
							key={plan.id}
							className={`price-card${isSelected ? ' membership' : ''}`}
							style={isSelected ? { borderWidth: 2, borderColor: 'var(--mq-green-dark)' } : undefined}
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
							<button
								type="button"
								className={`btn ${isSelected ? 'btn-primary' : 'btn-outline'}`}
								onClick={() => {
									setSelectedPlanId(plan.id);
									const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
									document
										.getElementById('checkout-capture')
										?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
								}}
							>
								{isSelected ? 'Selected for Checkout' : `Select ${plan.name}`} <ArrowRight size={16} />
							</button>
							<p className="price-small">{plan.creditsLabel}</p>
						</article>
					);
				})}
			</div>

			<div id="checkout-capture" className="checkout-panel">
				<h2 id={`${baseId}-heading`} style={{ fontSize: 28, fontWeight: 600, marginTop: 0 }}>
					Complete Onboarding Details for {activePlan.name}
				</h2>
				<p style={{ fontSize: 13, color: 'var(--mq-text-secondary)', marginTop: 8, lineHeight: 1.7 }}>
					Enter your doctor and clinic details before redirecting to {gateway} (billed under{' '}
					<strong>MediQuore By Everpeak Solutions</strong>). No raw card or bank numbers are stored on mediquore.com.
				</p>

				<div className="visually-hidden" aria-live="polite">
					{liveAnnouncement}
				</div>

				<form onSubmit={handleCheckoutSubmit} noValidate aria-labelledby={`${baseId}-heading`}>
					<div className="form-grid-2">
						<div className="field">
							<label htmlFor={`${baseId}-doctor`}>
								Doctor Name <span aria-hidden="true">*</span>
							</label>
							<input
								id={`${baseId}-doctor`}
								name="doctorName"
								type="text"
								required
								maxLength={160}
								autoComplete="name"
								placeholder="Dr. K. Rao"
								value={doctorName}
								onChange={(e) => {
									setDoctorName(e.target.value);
									if (touched.doctorName && !validate('doctorName', e.target.value)) setLiveAnnouncement('');
								}}
								onBlur={() => {
									setTouched((p) => ({ ...p, doctorName: true }));
									const msg = validate('doctorName', doctorName);
									if (msg) setLiveAnnouncement(`Doctor Name: ${msg}`);
								}}
								aria-invalid={errors.doctorName ? 'true' : 'false'}
								aria-describedby={errors.doctorName ? `${baseId}-doctor-err` : undefined}
							/>
							{errors.doctorName && (
								<span id={`${baseId}-doctor-err`} className="field-error visible">
									<AlertCircle size={13} aria-hidden="true" /> {errors.doctorName}
								</span>
							)}
						</div>

						<div className="field">
							<label htmlFor={`${baseId}-clinic`}>
								Clinic / Practice Name <span aria-hidden="true">*</span>
							</label>
							<input
								id={`${baseId}-clinic`}
								name="clinicName"
								type="text"
								required
								maxLength={180}
								autoComplete="organization"
								placeholder="Indiranagar Primary Care"
								value={clinicName}
								onChange={(e) => {
									setClinicName(e.target.value);
									if (touched.clinicName && !validate('clinicName', e.target.value)) setLiveAnnouncement('');
								}}
								onBlur={() => {
									setTouched((p) => ({ ...p, clinicName: true }));
									const msg = validate('clinicName', clinicName);
									if (msg) setLiveAnnouncement(`Clinic Name: ${msg}`);
								}}
								aria-invalid={errors.clinicName ? 'true' : 'false'}
								aria-describedby={errors.clinicName ? `${baseId}-clinic-err` : undefined}
							/>
							{errors.clinicName && (
								<span id={`${baseId}-clinic-err`} className="field-error visible">
									<AlertCircle size={13} aria-hidden="true" /> {errors.clinicName}
								</span>
							)}
						</div>
					</div>

					<div className="form-grid-2">
						<div className="field">
							<label htmlFor={`${baseId}-mobile`}>
								Mobile / WhatsApp Number <span aria-hidden="true">*</span>
							</label>
							<span id={`${baseId}-mobile-hint`} className="field-hint">
								Used to deliver md.mediquore.com login credentials
							</span>
							<input
								id={`${baseId}-mobile`}
								name="mobile"
								type="tel"
								inputMode="tel"
								required
								maxLength={32}
								autoComplete="tel"
								placeholder="+91 98765 43210"
								value={mobile}
								onChange={(e) => {
									setMobile(e.target.value);
									if (touched.mobile && !validate('mobile', e.target.value)) setLiveAnnouncement('');
								}}
								onBlur={() => {
									setTouched((p) => ({ ...p, mobile: true }));
									const msg = validate('mobile', mobile);
									if (msg) setLiveAnnouncement(`Mobile Number: ${msg}`);
								}}
								aria-invalid={errors.mobile ? 'true' : 'false'}
								aria-describedby={errors.mobile ? `${baseId}-mobile-hint ${baseId}-mobile-err` : `${baseId}-mobile-hint`}
							/>
							{errors.mobile && (
								<span id={`${baseId}-mobile-err`} className="field-error visible">
									<AlertCircle size={13} aria-hidden="true" /> {errors.mobile}
								</span>
							)}
						</div>

						<div className="field">
							<label htmlFor={`${baseId}-email`}>
								Email Address <span aria-hidden="true">*</span>
							</label>
							<span id={`${baseId}-email-hint`} className="field-hint">
								GST invoice and quick-start guide recipient
							</span>
							<input
								id={`${baseId}-email`}
								name="email"
								type="email"
								required
								maxLength={254}
								autoComplete="email"
								autoCapitalize="none"
								spellCheck={false}
								placeholder="doctor@clinic.com"
								value={email}
								onChange={(e) => {
									setEmail(e.target.value);
									if (touched.email && !validate('email', e.target.value)) setLiveAnnouncement('');
								}}
								onBlur={() => {
									setTouched((p) => ({ ...p, email: true }));
									const msg = validate('email', email);
									if (msg) setLiveAnnouncement(`Email Address: ${msg}`);
								}}
								aria-invalid={errors.email ? 'true' : 'false'}
								aria-describedby={errors.email ? `${baseId}-email-hint ${baseId}-email-err` : `${baseId}-email-hint`}
							/>
							{errors.email && (
								<span id={`${baseId}-email-err`} className="field-error visible">
									<AlertCircle size={13} aria-hidden="true" /> {errors.email}
								</span>
							)}
						</div>
					</div>

					<div className="field">
						<fieldset style={{ border: 0, padding: 0, margin: 0 }}>
							<legend style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
								Indian Payment Gateway
							</legend>
							<div className="gateway-options" style={{ gridTemplateColumns: '1fr' }}>
								<label className="gateway-option">
									<input
										type="radio"
										name="gateway"
										value="Cashfree"
										checked
										readOnly
									/>
									<span>Cashfree Payments (UPI, Cards, NetBanking, Wallets)</span>
								</label>
							</div>
						</fieldset>
					</div>

					<div className="checkout-summary-box">
						<div className="checkout-row">
							<span>Selected Plan</span>
							<strong>{activePlan.name} ({cycle === 'monthly' ? 'Monthly' : 'Annual'})</strong>
						</div>
						<div className="checkout-row">
							<span>Subscription Subtotal</span>
							<span>{formatInr(basePrice)}</span>
						</div>
						<div className="checkout-row">
							<span>GST (18%)</span>
							<span>{formatInr(gstAmount)}</span>
						</div>
						<div className="checkout-row checkout-total">
							<span>Total Payable via {gateway}</span>
							<span>{formatInr(totalAmount)}</span>
						</div>
					</div>

					{serverError && (
						<div className="error-notice" role="alert">
							{serverError}
						</div>
					)}

					<button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 22 }} disabled={submitting}>
						{submitting ? (
							<>
								<span className="spinner" /> Verifying checkout…
							</>
						) : (
							<>
								Proceed to {gateway} Checkout ({formatInr(totalAmount)}) <ArrowRight size={17} />
							</>
						)}
					</button>
					<p className="zone-note" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
						<Lock size={14} aria-hidden="true" />
						<span>
							All amounts in Indian Rupees (INR). By proceeding, you agree to our{' '}
							<Link to="/terms">Terms &amp; Conditions</Link>, <Link to="/privacy">Privacy Policy</Link>, and{' '}
							<Link to="/refund-policy">Refund &amp; Cancellation Policy</Link> (or <Link to="/contact">Contact Us</Link>). Credentials are delivered within 2–4 business hours.
						</span>
					</p>
				</form>
			</div>
		</section>
	);
}
