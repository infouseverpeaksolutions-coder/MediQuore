import { Link } from 'react-router';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { SITE } from '@/constants/site';

export function FinalCta() {
	return (
		<section className="final-cta deferred-section" aria-labelledby="final-cta-title">
			<img
				src={SITE.lifestyle}
				alt="Clinician with a digital tablet walking alongside a visitor outside a modern clinic"
				width={1920}
				height={1080}
				loading="lazy"
			/>
			<div className="final-shade" />
			<div className="final-inner">
					<h2 id="final-cta-title">
					Launch your clinic workspace<br />
					in 2–4 business hours.
				</h2>
				<p>
					Book a personalized walkthrough or select a plan to start your verified md.mediquore.com credential handover today.
				</p>
				<div className="final-cta-actions">
					<Link className="btn btn-primary" to="/demo">
						Request a Demo <ArrowRight size={18} />
					</Link>
					<Link className="btn btn-glass" to="/plans">
						Buy Plan / Get Started <ArrowRight size={18} />
					</Link>
				</div>
				<span className="final-note">
					<ShieldCheck size={15} /> Zero platform commission · Dedicated per-doctor database privacy · India DPDP aligned
				</span>
			</div>
		</section>
	);
}
