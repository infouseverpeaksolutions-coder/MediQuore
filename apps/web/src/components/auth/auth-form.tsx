import { useState } from 'react';
import { Link, useFetcher, useSearchParams } from 'react-router';
import { ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { safeNext } from '@/lib/auth-form';

type Result = { error?: string; success?: boolean };
type AuthFieldName = 'name' | 'email' | 'password' | 'consent';

export function AuthForm({ mode }: { mode: 'login' | 'signup' | 'reset' }) {
	const [showPassword, setShowPassword] = useState(false);
	const [invalidFields, setInvalidFields] = useState<Partial<Record<AuthFieldName, boolean>>>({});
	const [params] = useSearchParams();
	const next = safeNext(params.get('next'));
	const fetcher = useFetcher<Result>();
	const pending = fetcher.state !== 'idle';
	const signup = mode === 'signup';
	const reset = mode === 'reset';

	const syncFieldValidity = (field: AuthFieldName, target: HTMLInputElement, onlyClear = false) => {
		const isValid = target.validity.valid;
		if (onlyClear) {
			if (isValid && invalidFields[field]) {
				setInvalidFields((prev) => ({ ...prev, [field]: false }));
			}
			return;
		}
		const hasUserInvalid = target.matches(':user-invalid') || !isValid;
		setInvalidFields((prev) => ({ ...prev, [field]: hasUserInvalid }));
	};

	return (
		<section className="auth-section">
			<div className="auth-card">
					<h1>
					{reset
						? 'Reset workspace password.'
						: signup
							? 'Register for onboarding.'
							: 'Doctor & Clinic Portal Login'}
				</h1>
				<p>
					{reset
						? 'Enter your registered email and we will send password recovery instructions.'
						: signup
							? 'Create your mediquore.com onboarding profile, or purchase a plan for 2–4 hr manual credential handover.'
							: 'Sign in with your verified md.mediquore.com credentials delivered by MediQuore operations.'}
				</p>
				{reset && fetcher.data?.success ? (
					<div className="success-notice" role="status">
						If an account exists for this email, a reset link is on its way. Check your inbox to choose a new password.
					</div>
				) : (
					<fetcher.Form method="post" className="auth-form">
						<input name="next" type="hidden" value={next} />
						{signup && (
							<div className="field">
								<label htmlFor="name">Doctor / Admin Name</label>
								<input
									id="name"
									name="name"
									autoComplete="name"
									placeholder="Dr. K. Rao"
									required
									maxLength={150}
									aria-invalid={invalidFields.name ? 'true' : 'false'}
									onBlur={(e) => {
										if (e.currentTarget.value.length > 0) syncFieldValidity('name', e.currentTarget);
									}}
									onChange={(e) => syncFieldValidity('name', e.currentTarget, true)}
									onInvalid={(e) => syncFieldValidity('name', e.currentTarget)}
								/>
							</div>
						)}
						<div className="field">
							<label htmlFor="email">Email address</label>
							<input
								id="email"
								name="email"
								type="email"
								autoComplete="email"
								autoCapitalize="none"
								spellCheck={false}
								placeholder="doctor@clinic.com"
								required
								maxLength={254}
								aria-invalid={invalidFields.email ? 'true' : 'false'}
								onBlur={(e) => {
									if (e.currentTarget.value.length > 0) syncFieldValidity('email', e.currentTarget);
								}}
								onChange={(e) => syncFieldValidity('email', e.currentTarget, true)}
								onInvalid={(e) => syncFieldValidity('email', e.currentTarget)}
							/>
						</div>
						{!reset && (
							<>
								<div className="field">
									<label htmlFor="password">Password</label>
									<div className="password-wrap">
										<input
											id="password"
											name="password"
											type={showPassword ? 'text' : 'password'}
											autoComplete={signup ? 'new-password' : 'current-password'}
											placeholder={signup ? 'At least 8 characters' : 'Enter your password'}
											required
											minLength={8}
											maxLength={128}
											aria-invalid={invalidFields.password ? 'true' : 'false'}
											onBlur={(e) => {
												if (e.currentTarget.value.length > 0) syncFieldValidity('password', e.currentTarget);
											}}
											onChange={(e) => syncFieldValidity('password', e.currentTarget, true)}
											onInvalid={(e) => syncFieldValidity('password', e.currentTarget)}
										/>
										<button
											className="password-toggle"
											type="button"
											aria-pressed={showPassword}
											aria-label={showPassword ? 'Hide password' : 'Show password'}
											onClick={() => setShowPassword(!showPassword)}
										>
											{showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
										</button>
									</div>
								</div>
								{!signup && (
									<Link to="/forgot-password" className="forgot-link">
										Forgot your password?
									</Link>
								)}
							</>
						)}
						{signup && (
							<label className="checkbox-label">
								<input
									type="checkbox"
									name="consent"
									required
									aria-invalid={invalidFields.consent ? 'true' : 'false'}
									onChange={(e) => syncFieldValidity('consent', e.currentTarget)}
									onInvalid={(e) => syncFieldValidity('consent', e.currentTarget)}
								/>
								<span>
									I agree to the <Link to="/terms">Terms of Use</Link> and <Link to="/privacy">Privacy Policy (DPDP)</Link>. Do not submit patient medical records here.
								</span>
							</label>
						)}
						{fetcher.data?.error && (
							<div className="error-notice" role="alert">
								{fetcher.data.error}
							</div>
						)}
						<button type="submit" className="btn btn-primary" disabled={pending}>
							{pending ? (
								<>
									<span className="spinner" /> Please wait…
								</>
							) : (
								<>
									{reset ? 'Send reset link' : signup ? 'Create onboarding account' : 'Log in to MediQuore'}
									<ArrowRight size={16} />
								</>
							)}
						</button>
					</fetcher.Form>
				)}
				<div className="auth-footer">
					{reset ? (
						<Link to="/login">Back to login</Link>
					) : signup ? (
						<>
							Already have credentials? <Link to={`/login?next=${encodeURIComponent(next)}`}>Log in</Link>
						</>
					) : (
						<>
							Need a workspace? <Link to="/plans">View Plans &amp; Buy Now</Link>
						</>
					)}
				</div>
				<p className="zone-note">
					<ShieldCheck size={13} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 5 }} />
					Phase-1 credentials are manually provisioned within 2–4 business hours of plan settlement.
				</p>
			</div>
		</section>
	);
}
