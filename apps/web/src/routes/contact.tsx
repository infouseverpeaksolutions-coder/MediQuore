import { useEffect, useId, useRef, useState } from 'react';
import { AlertCircle, AlertTriangle, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { Route } from './+types/contact';
import { seo } from '@/lib/seo';
import { SITE } from '@/constants/site';
import { isValidEmail } from '@/lib/validation';

export function meta({ matches, location }: Route.MetaArgs) {
	return seo(
		{ matches, location },
		{
			title: 'Contact Us — MediQuore',
			description:
				'Contact MediQuore for clinic onboarding, INR billing & GST inquiries, refunds, or DPDP privacy support.',
			image: SITE.hero,
		},
	);
}

type ContactField = 'name' | 'email' | 'message';

export default function ContactPage() {
	const baseId = useId();
	const successRef = useRef<HTMLDivElement>(null);
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [topic, setTopic] = useState('Plan Onboarding & Credentials');
	const [message, setMessage] = useState('');
	const [touched, setTouched] = useState<Record<ContactField, boolean>>({
		name: false,
		email: false,
		message: false,
	});
	const [liveAnnouncement, setLiveAnnouncement] = useState('');
	const [submitting, setSubmitting] = useState(false);
	const [serverError, setServerError] = useState('');
	const [ticketId, setTicketId] = useState('');

	useEffect(() => {
		if (ticketId) {
			successRef.current?.focus();
		}
	}, [ticketId]);

	const validate = (key: ContactField, value: string): string => {
		const trimmed = value.trim();
		if (key === 'name') {
			return trimmed.length >= 2 ? '' : 'Enter your name (at least 2 characters).';
		}
		if (key === 'email') {
			return isValidEmail(trimmed)
				? ''
				: 'Enter an email address in the format you@example.com.';
		}
		if (key === 'message') {
			return trimmed.length >= 10 ? '' : 'Enter a short message (at least 10 characters).';
		}
		return '';
	};

	const errors: Record<ContactField, string> = {
		name: touched.name ? validate('name', name) : '',
		email: touched.email ? validate('email', email) : '',
		message: touched.message ? validate('message', message) : '',
	};

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setServerError('');

		const e1 = validate('name', name);
		const e2 = validate('email', email);
		const e3 = validate('message', message);
		setTouched({ name: true, email: true, message: true });

		if (e1 || e2 || e3) {
			const firstId = e1 ? `${baseId}-name` : e2 ? `${baseId}-email` : `${baseId}-msg`;
			document.getElementById(firstId)?.focus();
			setLiveAnnouncement(e1 || e2 || e3);
			return;
		}

		setSubmitting(true);
		try {
			const res = await fetch('/api/contact', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name: name.trim(),
					email: email.trim(),
					topic,
					message: message.trim(),
				}),
			});
			const data = (await res.json().catch(() => null)) as { error?: string; ticketId?: string } | null;
			if (!res.ok || !data?.ticketId) {
				setServerError(data?.error || 'Could not send message. Please try again.');
				return;
			}
			setTicketId(data.ticketId);
			setLiveAnnouncement('Contact message sent.');
		} catch {
			setServerError('Network error while sending message. Please try again.');
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<main id="main" className="page-main" style={{ background: 'var(--mq-mint-pale)', paddingBottom: 72 }}>
			<div className="page-top">
				<h1>Contact Us</h1>
				<p>
					Reach out to <strong>{SITE.legalName}</strong> (a digital product by{' '}
					<a href={SITE.parentUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--mq-green-deep)', fontWeight: 600 }}>
						{SITE.parentCompany}
					</a>
					) for onboarding assistance, GST invoices, DPDP privacy inquiries, or support.
				</p>
			</div>
			<div className="section" style={{ paddingTop: 12, paddingBottom: 0, maxWidth: 720 }}>
				<div className="contact-direct-item" style={{ marginBottom: 12, background: '#fff' }}>
					<strong>Registered Business Entity</strong>
					<span>
						{SITE.legalName} · Digital healthcare SaaS product of{' '}
						<a href={SITE.parentUrl} target="_blank" rel="noopener noreferrer">
							{SITE.parentCompany} ({SITE.parentDomain})
						</a>
					</span>
				</div>
				<div className="contact-direct-grid">
					<div className="contact-direct-item">
						<strong>Email</strong>
						<a href={`mailto:${SITE.email}`}>{SITE.email}</a>
					</div>
					<div className="contact-direct-item">
						<strong>Phone</strong>
						<a href={SITE.phoneHref}>{SITE.phone}</a>
					</div>
					<div className="contact-direct-item">
						<strong>Office Address</strong>
						<span>{SITE.address}</span>
					</div>
				</div>
				<div className="demo-form-card">
					<div className="warning-banner" role="note" style={{ marginTop: 0, marginBottom: 18 }}>
						<AlertTriangle size={17} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
						<span>
							<strong>Important Notice:</strong> Do not submit sensitive medical histories, diagnostic reports, or medical emergency requests in this contact form. For emergencies in India, call 112 or 108.
						</span>
					</div>

					<div className="visually-hidden" aria-live="polite">
						{liveAnnouncement}
					</div>

					{ticketId ? (
						<div ref={successRef} tabIndex={-1} className="success-notice" role="status">
							<p style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
								<CheckCircle2 size={18} aria-hidden="true" /> Message Received ({ticketId})
							</p>
							<p style={{ marginTop: 8 }}>
								Thank you, <strong>{name}</strong>. Our support team will reply to <strong>{email}</strong> shortly.
							</p>
						</div>
					) : (
						<form onSubmit={handleSubmit} noValidate>
							<div className="form-grid-2">
								<div className="field">
									<label htmlFor={`${baseId}-name`}>
										Name <span aria-hidden="true">*</span>
									</label>
									<input
										id={`${baseId}-name`}
										name="name"
										type="text"
										required
										maxLength={160}
										autoComplete="name"
										placeholder="Your full name"
										value={name}
										onChange={(e) => {
											setName(e.target.value);
											if (touched.name && !validate('name', e.target.value)) setLiveAnnouncement('');
										}}
										onBlur={() => {
											setTouched((p) => ({ ...p, name: true }));
											const msg = validate('name', name);
											if (msg) setLiveAnnouncement(`Name: ${msg}`);
										}}
										aria-invalid={errors.name ? 'true' : 'false'}
										aria-describedby={errors.name ? `${baseId}-name-err` : undefined}
									/>
									{errors.name && (
										<span id={`${baseId}-name-err`} className="field-error visible">
											<AlertCircle size={13} aria-hidden="true" /> {errors.name}
										</span>
									)}
								</div>

								<div className="field">
									<label htmlFor={`${baseId}-email`}>
										Email <span aria-hidden="true">*</span>
									</label>
									<input
										id={`${baseId}-email`}
										name="email"
										type="email"
										required
										maxLength={254}
										autoComplete="email"
										autoCapitalize="none"
										spellCheck={false}
										placeholder="you@clinic.com"
										value={email}
										onChange={(e) => {
											setEmail(e.target.value);
											if (touched.email && !validate('email', e.target.value)) setLiveAnnouncement('');
										}}
										onBlur={() => {
											setTouched((p) => ({ ...p, email: true }));
											const msg = validate('email', email);
											if (msg) setLiveAnnouncement(`Email: ${msg}`);
										}}
										aria-invalid={errors.email ? 'true' : 'false'}
										aria-describedby={errors.email ? `${baseId}-email-err` : undefined}
									/>
									{errors.email && (
										<span id={`${baseId}-email-err`} className="field-error visible">
											<AlertCircle size={13} aria-hidden="true" /> {errors.email}
										</span>
									)}
								</div>
							</div>

							<div className="field">
								<label htmlFor={`${baseId}-topic`}>Topic</label>
								<select
									id={`${baseId}-topic`}
									name="topic"
									value={topic}
									onChange={(e) => setTopic(e.target.value)}
								>
									<option value="Plan Onboarding & Credentials">Plan Onboarding &amp; Credentials</option>
									<option value="Product Demo Inquiry">Product Demo Inquiry</option>
									<option value="Billing, GST & Refunds">Billing, GST &amp; Refunds</option>
									<option value="DPDP Privacy & Compliance">DPDP Privacy &amp; Compliance</option>
									<option value="General Support">General Support</option>
								</select>
							</div>

							<div className="field">
								<label htmlFor={`${baseId}-msg`}>
									Message <span aria-hidden="true">*</span>
								</label>
								<textarea
									id={`${baseId}-msg`}
									name="message"
									required
									maxLength={1200}
									placeholder="How can our onboarding or support team help you?"
									value={message}
									onChange={(e) => {
										setMessage(e.target.value);
										if (touched.message && !validate('message', e.target.value)) setLiveAnnouncement('');
									}}
									onBlur={() => {
										setTouched((p) => ({ ...p, message: true }));
										const msg = validate('message', message);
										if (msg) setLiveAnnouncement(`Message: ${msg}`);
									}}
									aria-invalid={errors.message ? 'true' : 'false'}
									aria-describedby={errors.message ? `${baseId}-msg-err` : undefined}
								/>
								{errors.message && (
									<span id={`${baseId}-msg-err`} className="field-error visible">
										<AlertCircle size={13} aria-hidden="true" /> {errors.message}
									</span>
								)}
							</div>

							{serverError && (
								<div className="error-notice" role="alert">
									{serverError}
								</div>
							)}

							<button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 22 }} disabled={submitting}>
								{submitting ? (
									<>
										<span className="spinner" /> Sending message…
									</>
								) : (
									<>
										Send Message <ArrowRight size={17} />
									</>
								)}
							</button>
						</form>
					)}
				</div>
			</div>
		</main>
	);
}
