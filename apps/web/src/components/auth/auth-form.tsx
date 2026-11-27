import { useState } from 'react';
import { Link, useFetcher, useSearchParams } from 'react-router';
import { ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { safeNext } from '@/lib/auth-form';

type Result = { error?: string; success?: boolean };

export function AuthForm({ mode }: { mode: 'login' | 'signup' | 'reset' }) {
	const [showPassword, setShowPassword] = useState(false);
	const [params] = useSearchParams();
	const next = safeNext(params.get('next'));
	const fetcher = useFetcher<Result>();
	const pending = fetcher.state !== 'idle';
	const signup = mode === 'signup';
	const reset = mode === 'reset';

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
								<input id="name" name="name" autoComplete="name" placeholder="Dr. K. Rao" required maxLength={150} />
							</div>
						)}
						<div className="field">
							<label htmlFor="email">Email address</label>
							<input id="email" name="email" type="email" autoComplete="email" placeholder="doctor@clinic.com" required maxLength={254} />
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
										/>
										<button
											className="password-toggle"
											type="button"
											aria-label={showPassword ? 'Hide password' : 'Show password'}
											onClick={() => setShowPassword(!showPassword)}
										>
											{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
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
								<input type="checkbox" name="consent" required />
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
