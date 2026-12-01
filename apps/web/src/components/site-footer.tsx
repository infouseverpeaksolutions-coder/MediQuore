import { Link } from 'react-router';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { SITE } from '@/constants/site';

export function SiteFooter() {
	return (
		<footer className="site-footer">
			<div className="footer-inner">
				<div className="footer-grid">
					<div>
						<Link className="brand footer-brand" to="/" aria-label="MediQuore home">
							<img
								className="footer-logo-full"
								src={SITE.logoFullNew}
								alt="MediQuore — Where Tech Meets Care."
								width={220}
								height={94}
								loading="lazy"
								style={{ objectFit: 'contain' }}
							/>
						</Link>
						<p>
							<strong>{SITE.legalName}</strong> — doctor-first clinic EMR, isolated per-doctor database privacy, and VITA AI ambient voice-to-prescription drafting, built as a digital product by{' '}
							<a
								className="footer-powered-link"
								href={SITE.parentUrl}
								target="_blank"
								rel="noopener noreferrer"
							>
								{SITE.parentCompany}
							</a>
							.
						</p>
						<div className="footer-contact-list">
							<p className="footer-address">
								<MapPin size={15} aria-hidden="true" />
								<span>{SITE.address}</span>
							</p>
							<a className="footer-email" href={SITE.phoneHref}>
								<Phone size={14} aria-hidden="true" />
								<span>{SITE.phone}</span>
							</a>
							<a className="footer-email" href={`mailto:${SITE.email}`}>
								<Mail size={14} aria-hidden="true" />
								<span>{SITE.email}</span>
								<ArrowUpRight size={14} aria-hidden="true" />
							</a>
						</div>
					</div>
					<div>
						<span className="footer-col-title">Platform</span>
						<Link to="/platform">EMR &amp; VITA AI</Link>
						<Link to="/hospital">Hospital Management</Link>
						<Link to="/solutions">Clinic &amp; Hospital Solutions</Link>
						<Link to="/specialties">Clinical Specialties</Link>
						<Link to="/plans">Plans &amp; GST Pricing</Link>
					</div>
					<div>
						<span className="footer-col-title">Company &amp; Access</span>
						<Link to="/about">About MediQuore</Link>
						<Link to="/demo">Request a Demo</Link>
						<Link to="/login">md.mediquore.com Login</Link>
						<Link to="/contact">Contact Us</Link>
					</div>
					<div>
						<span className="footer-col-title">Trust &amp; Compliance</span>
						<Link to="/privacy">Privacy Policy</Link>
						<Link to="/terms">Terms &amp; Conditions</Link>
						<Link to="/refund-policy">Refunds &amp; Cancellations</Link>
						<Link to="/accessibility">Accessibility Statement</Link>
						<p className="footer-small">
							Clinical software platform only. Not for medical emergencies (call 112 or 108 in India).
						</p>
					</div>
				</div>
				<div className="footer-bottom">
					<span>© 2026 {SITE.legalName} ({SITE.domain}). All rights reserved.</span>
					<span>
						India DPDP Act &amp; Gateway KYC Aligned · Manual Handover in 2–4 Business Hours · A Digital Product by{' '}
						<a
							className="footer-powered-link"
							href={SITE.parentUrl}
							target="_blank"
							rel="noopener noreferrer"
						>
							{SITE.parentCompany} ({SITE.parentDomain})
						</a>
					</span>
				</div>
				<p className="disclaimer">
					{SITE.domain} is the official product website and clinic onboarding portal for {SITE.legalName}, operated by {SITE.parentCompany} ({SITE.parentDomain}). We do not host a public doctor directory or book direct patient consultations on this website. Phase-1 workspace credentials for md.mediquore.com are manually verified and provisioned by operations within 2–4 business hours after payment settlement. Sample AI outputs shown are illustrative previews; do not submit patient clinical records or emergency requests on public forms.
				</p>
			</div>
		</footer>
	);
}
