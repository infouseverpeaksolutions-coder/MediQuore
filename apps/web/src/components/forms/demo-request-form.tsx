import { useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { AlertCircle, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { isValidEmail, isValidIndianMobile } from '@/lib/validation';

type DemoFormProps = {
	compact?: boolean;
};

type FieldKey = 'doctorName' | 'mobile' | 'email';

type DemoResult = {
	leadId: string;
	callbackWindow: string;
	doctorName: string;
};

export function DemoRequestForm({ compact = false }: DemoFormProps) {
	const baseId = useId();
	const location = useLocation();
	const formRef = useRef<HTMLFormElement>(null);
	const successRef = useRef<HTMLDivElement>(null);
	const [doctorName, setDoctorName] = useState('');
	const [mobile, setMobile] = useState('');
	const [email, setEmail] = useState('');
	const [clinicName, setClinicName] = useState('');
	const [city, setCity] = useState('');
	const [specialty, setSpecialty] = useState('General Medicine');
	const [timeWindow, setTimeWindow] = useState('Morning (9:00 AM – 12:00 PM IST)');

	const [touched, setTouched] = useState<Record<FieldKey, boolean>>({
		doctorName: false,
		mobile: false,
		email: false,
	});
	const [liveAnnouncement, setLiveAnnouncement] = useState('');
	const [submitting, setSubmitting] = useState(false);
	const [serverError, setServerError] = useState('');
	const [submitted, setSubmitted] = useState<DemoResult | null>(null);

	useEffect(() => {
		if (submitted) {
			successRef.current?.focus();
		}
	}, [submitted]);

	const validateField = (key: FieldKey, value: string): string => {
		const trimmed = value.trim();
		if (key === 'doctorName') {
			return trimmed.length >= 2 ? '' : 'Enter the doctor’s full name (at least 2 characters).';
		}
		if (key === 'mobile') {
			return isValidIndianMobile(trimmed)
				? ''
				: 'Enter a valid 10-digit Indian mobile / WhatsApp number (e.g. 9876543210 or +91 9876543210).';
		}
		if (key === 'email') {
			if (!trimmed) return '';
			return isValidEmail(trimmed)
				? ''
				: 'Enter an email address in the format doctor@clinic.com.';
		}
		return '';
	};

	const errors: Record<FieldKey, string> = {
		doctorName: touched.doctorName ? validateField('doctorName', doctorName) : '',
		mobile: touched.mobile ? validateField('mobile', mobile) : '',
		email: touched.email ? validateField('email', email) : '',
	};

	const handleBlur = (key: FieldKey, label: string, value: string) => {
		setTouched((prev) => ({ ...prev, [key]: true }));
		const msg = validateField(key, value);
		if (msg) {
			setLiveAnnouncement(`${label}: ${msg}`);
		} else {
			setLiveAnnouncement('');
		}
	};

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setServerError('');

		const nameErr = validateField('doctorName', doctorName);
		const mobileErr = validateField('mobile', mobile);
		const emailErr = validateField('email', email);

		setTouched({ doctorName: true, mobile: true, email: true });

		if (nameErr || mobileErr || emailErr) {
			const firstId = nameErr
				? `${baseId}-doctor`
				: mobileErr
					? `${baseId}-mobile`
					: `${baseId}-email`;
			document.getElementById(firstId)?.focus();
			setLiveAnnouncement(nameErr || mobileErr || emailErr);
			return;
		}

		setSubmitting(true);
		try {
			const response = await fetch('/api/demo-request', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					doctorName: doctorName.trim(),
					mobile: mobile.trim(),
					email: email.trim(),
					clinicName: clinicName.trim(),
					city: city.trim(),
					specialty,
					timeWindow,
					sourcePath: location.pathname,
				}),
			});
			const payload = (await response.json().catch(() => null)) as
				| { error?: string; leadId?: string; callbackWindow?: string }
				| null;
			if (!response.ok || !payload?.leadId) {
				setServerError(payload?.error || 'Could not submit your demo request. Please try again.');
				return;
			}
			setSubmitted({
				leadId: payload.leadId,
				callbackWindow: payload.callbackWindow || 'Within 2–4 business hours',
				doctorName: doctorName.trim(),
			});
			setLiveAnnouncement('Demo request submitted successfully.');
		} catch {
			setServerError('Network error while submitting demo request. Please check your connection and try again.');
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<div className="demo-form-card">
			<div className="visually-hidden" aria-live="polite">
				{liveAnnouncement}
			</div>
			{submitted ? (
				<div ref={successRef} tabIndex={-1} role="status">
					<div className="success-notice">
						<p style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 15 }}>
							<CheckCircle2 size={20} aria-hidden="true" /> Demo Request Confirmed
						</p>
						<p style={{ marginTop: 8 }}>
							Thank you, <strong>{submitted.doctorName}</strong>. Our founder/onboarding team has received your demo request and alerted our WhatsApp lead queue.
						</p>
						<p style={{ marginTop: 8 }}>
							<strong>Reference ID:</strong> {submitted.leadId}<br />
							<strong>Expected Callback:</strong> {submitted.callbackWindow} ({timeWindow})
						</p>
					</div>
					<button
						type="button"
						className="btn btn-outline"
						onClick={() => {
							setSubmitted(null);
							setDoctorName('');
							setMobile('');
							setEmail('');
							setClinicName('');
							setCity('');
							setLiveAnnouncement('');
							setTouched({ doctorName: false, mobile: false, email: false });
						}}
					>
						Submit another demo request
					</button>
				</div>
			) : (
				<>
					<h3 id={`${baseId}-heading`}>Request a Personalized Product Walkthrough</h3>
					<p>
						See VITA AI voice-to-prescription drafting, dedicated per-doctor database privacy, and WhatsApp patient alerts live.
					</p>
					<form ref={formRef} onSubmit={handleSubmit} noValidate aria-labelledby={`${baseId}-heading`}>
				<div className={compact ? '' : 'form-grid-2'}>
					<div className="field">
						<label htmlFor={`${baseId}-doctor`}>
							Doctor Name <span aria-hidden="true">*</span>
						</label>
						<span id={`${baseId}-doctor-hint`} className="field-hint">
							Include prefix if preferred (e.g., Dr. K. Rao)
						</span>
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
								if (touched.doctorName && !validateField('doctorName', e.target.value)) {
									setLiveAnnouncement('');
								}
							}}
							onBlur={() => handleBlur('doctorName', 'Doctor Name', doctorName)}
							aria-invalid={errors.doctorName ? 'true' : 'false'}
							aria-describedby={errors.doctorName ? `${baseId}-doctor-hint ${baseId}-doctor-err` : `${baseId}-doctor-hint`}
						/>
						{errors.doctorName && (
							<span id={`${baseId}-doctor-err`} className="field-error visible">
								<AlertCircle size={13} aria-hidden="true" /> {errors.doctorName}
							</span>
						)}
					</div>

					<div className="field">
						<label htmlFor={`${baseId}-mobile`}>
							Mobile / WhatsApp Number <span aria-hidden="true">*</span>
						</label>
						<span id={`${baseId}-mobile-hint`} className="field-hint">
							10-digit Indian mobile or +91 format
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
								if (touched.mobile && !validateField('mobile', e.target.value)) {
									setLiveAnnouncement('');
								}
							}}
							onBlur={() => handleBlur('mobile', 'Mobile / WhatsApp Number', mobile)}
							aria-invalid={errors.mobile ? 'true' : 'false'}
							aria-describedby={errors.mobile ? `${baseId}-mobile-hint ${baseId}-mobile-err` : `${baseId}-mobile-hint`}
						/>
						{errors.mobile && (
							<span id={`${baseId}-mobile-err`} className="field-error visible">
								<AlertCircle size={13} aria-hidden="true" /> {errors.mobile}
							</span>
						)}
					</div>
				</div>

				<div className="form-grid-2">
					<div className="field">
						<label htmlFor={`${baseId}-email`}>Email Address</label>
						<span id={`${baseId}-email-hint`} className="field-hint">
							Format: doctor@clinic.com
						</span>
						<input
							id={`${baseId}-email`}
							name="email"
							type="email"
							maxLength={254}
							autoComplete="email"
							autoCapitalize="none"
							spellCheck={false}
							placeholder="doctor@clinic.com"
							value={email}
							onChange={(e) => {
								setEmail(e.target.value);
								if (touched.email && !validateField('email', e.target.value)) {
									setLiveAnnouncement('');
								}
							}}
							onBlur={() => handleBlur('email', 'Email Address', email)}
							aria-invalid={errors.email ? 'true' : 'false'}
							aria-describedby={errors.email ? `${baseId}-email-hint ${baseId}-email-err` : `${baseId}-email-hint`}
						/>
						{errors.email && (
							<span id={`${baseId}-email-err`} className="field-error visible">
								<AlertCircle size={13} aria-hidden="true" /> {errors.email}
							</span>
						)}
					</div>

					<div className="field">
						<label htmlFor={`${baseId}-clinic`}>Clinic / Hospital Name</label>
						<span className="field-hint">Optional for solo practitioners</span>
						<input
							id={`${baseId}-clinic`}
							name="clinicName"
							type="text"
							maxLength={180}
							autoComplete="organization"
							placeholder="Indiranagar Primary Care"
							value={clinicName}
							onChange={(e) => setClinicName(e.target.value)}
						/>
					</div>
				</div>

				<div className="form-grid-2">
					<div className="field">
						<label htmlFor={`${baseId}-city`}>City</label>
						<input
							id={`${baseId}-city`}
							name="city"
							type="text"
							maxLength={100}
							autoComplete="address-level2"
							placeholder="Bengaluru"
							value={city}
							onChange={(e) => setCity(e.target.value)}
						/>
					</div>

					<div className="field">
						<label htmlFor={`${baseId}-specialty`}>Medical Specialty</label>
						<select
							id={`${baseId}-specialty`}
							name="specialty"
							value={specialty}
							onChange={(e) => setSpecialty(e.target.value)}
						>
							<option value="General Medicine">General Medicine / Family Practice</option>
							<option value="Internal Medicine">Internal Medicine / Chronic Care</option>
							<option value="Pediatrics">Pediatrics</option>
							<option value="Dermatology">Dermatology</option>
							<option value="Cardiology">Cardiology</option>
							<option value="Gynecology">Obstetrics & Gynecology</option>
							<option value="Psychiatry">Psychiatry & Mental Health</option>
							<option value="Multi-Specialty Clinic">Multi-Specialty Polyclinic</option>
						</select>
					</div>
				</div>

				<div className="field">
					<label htmlFor={`${baseId}-window`}>Preferred Demo Time Window</label>
					<select
						id={`${baseId}-window`}
						name="timeWindow"
						value={timeWindow}
						onChange={(e) => setTimeWindow(e.target.value)}
					>
						<option value="Morning (9:00 AM – 12:00 PM IST)">Morning (9:00 AM – 12:00 PM IST)</option>
						<option value="Afternoon (12:00 PM – 4:00 PM IST)">Afternoon (12:00 PM – 4:00 PM IST)</option>
						<option value="Evening (4:00 PM – 8:00 PM IST)">Evening (4:00 PM – 8:00 PM IST)</option>
					</select>
				</div>

				{serverError && (
					<div className="error-notice" role="alert">
						{serverError}
					</div>
				)}

				<button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 22 }} disabled={submitting}>
					{submitting ? (
						<>
							<span className="spinner" /> Sending demo request…
						</>
					) : (
						<>
							Request a Demo <ArrowRight size={17} />
						</>
					)}
				</button>
				<p className="zone-note" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
					<ShieldCheck size={14} aria-hidden="true" /> Callback within 2–4 business hours. Do not enter patient medical histories here.
				</p>
			</form>
			</>
			)}
		</div>
	);
}
