import { ArrowRight, Database, Lock, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router';
import { SITE } from '@/constants/site';

export function Doctors() {
	return (
		<section id="privacy-architecture" className="doctors-section deferred-section" aria-labelledby="privacy-arch-title">
			<img
				src={SITE.doctors}
				alt="Clinician reassuring a patient during a consultation in a digital clinic"
				width={1024}
				height={576}
				loading="lazy"
			/>
			<div className="doctors-overlay" />
			<div className="doctors-inner">
				<div className="doctor-panel">
						<h2 id="privacy-arch-title">
						Built for Indian clinics.<br />
						<span>DPDP &amp; KYC aligned.</span>
					</h2>
					<p>
						Public acquisition on mediquore.com stays completely separate from clinical records inside md.mediquore.com.
					</p>
					<ul>
						<li>
							<Database />
							<div>
								<strong>Dedicated per-doctor database privacy</strong>
								<span>Each doctor workspace operates on an isolated database boundary with no shared clinical pool.</span>
							</div>
						</li>
						<li>
							<Lock />
							<div>
								<strong>Zero raw card/bank storage &amp; PII-scrubbed logs</strong>
								<span>Payments settle via Cashfree Payments; public forms exclude clinical fields and scrub PII from logs.</span>
							</div>
						</li>
						<li>
							<ShieldCheck />
							<div>
								<strong>HTTPS enforced &amp; WCAG AA responsive UI</strong>
								<span>Fast Core Web Vitals and clean rendering from 360px mobile to desktop clinic displays.</span>
							</div>
						</li>
					</ul>
					<Link className="text-link" to="/privacy">
						Read Privacy Policy &amp; DPDP terms <ArrowRight size={17} />
					</Link>
				</div>
			</div>
		</section>
	);
}
