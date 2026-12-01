import { useEffect, useId, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { AlertCircle, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { isValidEmail, isValidIndianMobile, normalizeIndianMobile } from '@/lib/validation';

const hospitalDemoSchema = z.object({
	doctorName: z.string().trim().min(2, 'Enter the medical director or administrator name (min 2 characters).'),
	mobile: z
		.string()
		.trim()
		.refine(
			isValidIndianMobile,
			'Enter a valid 10-digit Indian mobile / WhatsApp number (e.g. 9876543210).',
		),
	email: z
		.string()
		.trim()
		.optional()
		.refine((val) => !val || isValidEmail(val), 'Enter a valid work email address.'),
	clinicName: z.string().trim().min(2, 'Enter your hospital or multi-branch organization name.'),
	city: z.string().trim().optional(),
	specialty: z.string().trim().min(1),
	timeWindow: z.string().trim().min(1),
});

type HospitalDemoValues = z.infer<typeof hospitalDemoSchema>;

type DemoResult = {
	leadId: string;
	callbackWindow: string;
	doctorName: string;
};

export function HospitalDemoForm({ selectedTierLabel }: { selectedTierLabel?: string }) {
	const baseId = useId();
	const successRef = useRef<HTMLDivElement>(null);
	const [serverError, setServerError] = useState('');
	const [liveAnnouncement, setLiveAnnouncement] = useState('');
	const [submitted, setSubmitted] = useState<DemoResult | null>(null);

	const {
		register,
		handleSubmit,
		setValue,
		reset,
		formState: { errors, isSubmitting },
	} = useForm<HospitalDemoValues>({
		resolver: zodResolver(hospitalDemoSchema),
		mode: 'onTouched',
		reValidateMode: 'onChange',
		defaultValues: {
			doctorName: '',
			mobile: '',
			email: '',
			clinicName: '',
			city: '',
			specialty: selectedTierLabel || 'Hospital Enterprise (Multi-Branch + Pharmacy)',
			timeWindow: 'Morning (9:00 AM – 12:00 PM IST)',
		},
	});

	useEffect(() => {
		if (selectedTierLabel) {
			setValue('specialty', selectedTierLabel);
		}
	}, [selectedTierLabel, setValue]);

	useEffect(() => {
		if (submitted) {
			successRef.current?.focus();
		}
	}, [submitted]);

	const onSubmit = async (values: HospitalDemoValues) => {
		setServerError('');
		try {
			const res = await fetch('/api/demo-request', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					...values,
					mobile: normalizeIndianMobile(values.mobile),
					sourcePath: '/hospital',
				}),
			});
			const data = (await res.json().catch(() => null)) as
				| { error?: string; leadId?: string; callbackWindow?: string }
				| null;
			if (!res.ok || !data?.leadId) {
				const msg = data?.error || 'Could not submit hospital demo request. Please try again.';
				setServerError(msg);
				setLiveAnnouncement(msg);
				return;
			}
			setSubmitted({
				leadId: data.leadId,
				callbackWindow: data.callbackWindow || 'Within 2–4 business hours',
				doctorName: values.doctorName,
			});
			setLiveAnnouncement('Hospital demo request submitted successfully.');
		} catch {
			const msg = 'Network error while connecting to the server. Please try again.';
			setServerError(msg);
			setLiveAnnouncement(msg);
		}
	};

	return (
		<div className="demo-form-card">
			<div className="visually-hidden" aria-live="polite">
				{liveAnnouncement}
			</div>
			{submitted ? (
				<div ref={successRef} tabIndex={-1} role="status">
					<div className="success-notice" style={{ margin: 0 }}>
						<p style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 15 }}>
							<CheckCircle2 size={20} aria-hidden="true" /> Hospital Demo Request Logged ({submitted.leadId})
						</p>
						<p style={{ marginTop: 10 }}>
							Thank you, <strong>{submitted.doctorName}</strong>. Our hospital onboarding team has been notified and will connect with you{' '}
							<strong>{submitted.callbackWindow}</strong>.
						</p>
						<p style={{ marginTop: 10, fontSize: 12 }}>
							Phase-1 provisioning maintains full manual verification and 2–4 business hour credential handover.
						</p>
					</div>
					<button
						type="button"
						className="btn btn-outline"
						style={{ marginTop: 18, width: '100%' }}
						onClick={() => {
							setSubmitted(null);
							setLiveAnnouncement('');
							reset({
								doctorName: '',
								mobile: '',
								email: '',
								clinicName: '',
								city: '',
								specialty: selectedTierLabel || 'Hospital Enterprise (Multi-Branch + Pharmacy)',
								timeWindow: 'Morning (9:00 AM – 12:00 PM IST)',
							});
						}}
					>
						Submit Another Hospital Inquiry
					</button>
				</div>
			) : (
				<form onSubmit={handleSubmit(onSubmit)} noValidate aria-labelledby={`${baseId}-heading`}>
			<h3 id={`${baseId}-heading`}>Schedule a Hospital Management Walkthrough</h3>
			<p>
				Review multi-branch workflows, batch-wise FEFO pharmacy expiry blocking, room &amp; bed occupancy, and ORVIA AI assistance with our team.
			</p>

			<div className="form-grid-2">
				<div className="field">
					<label htmlFor={`${baseId}-doctor`}>
						Administrator / Medical Director <span aria-hidden="true">*</span>
					</label>
					<input
						id={`${baseId}-doctor`}
						type="text"
						autoComplete="name"
						placeholder="Dr. A. Deshmukh"
						aria-invalid={errors.doctorName ? 'true' : 'false'}
						aria-describedby={errors.doctorName ? `${baseId}-doctor-err` : undefined}
						{...register('doctorName')}
					/>
					{errors.doctorName && (
						<span id={`${baseId}-doctor-err`} className="field-error visible">
							<AlertCircle size={13} aria-hidden="true" /> {errors.doctorName.message}
						</span>
					)}
				</div>

				<div className="field">
					<label htmlFor={`${baseId}-mobile`}>
						Mobile / WhatsApp Number <span aria-hidden="true">*</span>
					</label>
					<input
						id={`${baseId}-mobile`}
						type="tel"
						inputMode="tel"
						autoComplete="tel"
						placeholder="74008 81232"
						aria-invalid={errors.mobile ? 'true' : 'false'}
						aria-describedby={errors.mobile ? `${baseId}-mobile-err` : undefined}
						{...register('mobile')}
					/>
					{errors.mobile && (
						<span id={`${baseId}-mobile-err`} className="field-error visible">
							<AlertCircle size={13} aria-hidden="true" /> {errors.mobile.message}
						</span>
					)}
				</div>
			</div>

			<div className="form-grid-2">
				<div className="field">
					<label htmlFor={`${baseId}-clinic`}>
						Hospital Name <span aria-hidden="true">*</span>
					</label>
					<input
						id={`${baseId}-clinic`}
						type="text"
						autoComplete="organization"
						placeholder="City Care Multispeciality Hospital"
						aria-invalid={errors.clinicName ? 'true' : 'false'}
						aria-describedby={errors.clinicName ? `${baseId}-clinic-err` : undefined}
						{...register('clinicName')}
					/>
					{errors.clinicName && (
						<span id={`${baseId}-clinic-err`} className="field-error visible">
							<AlertCircle size={13} aria-hidden="true" /> {errors.clinicName.message}
						</span>
					)}
				</div>

				<div className="field">
					<label htmlFor={`${baseId}-email`}>Work Email Address</label>
					<input
						id={`${baseId}-email`}
						type="email"
						autoComplete="email"
						autoCapitalize="none"
						spellCheck={false}
						placeholder="admin@hospital.org"
						aria-invalid={errors.email ? 'true' : 'false'}
						aria-describedby={errors.email ? `${baseId}-email-err` : undefined}
						{...register('email')}
					/>
					{errors.email && (
						<span id={`${baseId}-email-err`} className="field-error visible">
							<AlertCircle size={13} aria-hidden="true" /> {errors.email.message}
						</span>
					)}
				</div>
			</div>

			<div className="form-grid-2">
				<div className="field">
					<label htmlFor={`${baseId}-plan`}>Plan / Deployment Scope</label>
					<select id={`${baseId}-plan`} {...register('specialty')}>
						<option value="Hospital Standard (Small & Medium Hospitals)">Hospital Standard — Contact Sales</option>
						<option value="Hospital Enterprise (Large & Multi-Speciality)">Hospital Enterprise — Request a Quote</option>
						<option value="Hospital Standard + Pharmacy & Accommodation Add-ons">Hospital Standard + Pharmacy &amp; Accommodation</option>
					</select>
				</div>

				<div className="field">
					<label htmlFor={`${baseId}-city`}>City &amp; Branches</label>
					<input
						id={`${baseId}-city`}
						type="text"
						autoComplete="address-level2"
						placeholder="Indore (2 branches)"
						{...register('city')}
					/>
				</div>
			</div>

			<div className="field">
				<label htmlFor={`${baseId}-window`}>Preferred Walkthrough Window (IST)</label>
				<select id={`${baseId}-window`} {...register('timeWindow')}>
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

			<button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 22 }} disabled={isSubmitting}>
				{isSubmitting ? (
					<>
						<span className="spinner" /> Submitting request…
					</>
				) : (
					<>
						Schedule a Demo <ArrowRight size={17} aria-hidden="true" />
					</>
				)}
			</button>

			<p className="zone-note" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
				<ShieldCheck size={14} aria-hidden="true" /> Public inquiry only. Never submit patient clinical records in this form.
			</p>
		</form>
			)}
		</div>
	);
}
