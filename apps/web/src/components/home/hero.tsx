import { Link } from 'react-router';
import { ArrowDown, ArrowRight, Mic, Check } from 'lucide-react';

export function Hero() {
	return (
		<section className="hero" aria-labelledby="hero-title">
			<img
				className="hero-image"
				src="/hero-doctor.jpg"
				alt="Doctor consulting digitally in a modern outpatient clinic"
				width={1024}
				height={576}
				fetchPriority="high"
			/>
			<div className="hero-shade" />
			<div className="hero-grid" />
			<div className="hero-content">
				<h1 id="hero-title">
					Clinic EMR, Teleconsults &amp; AI. <span>Zero Commission.</span>
				</h1>
				<p>
					<strong>MediQuore By Everpeak Solutions</strong> (a cloud SaaS software product of{' '}
					<a href="https://everpeaksolutions.in/" target="_blank" rel="noopener noreferrer" style={{ color: '#fff', textDecoration: 'underline' }}>
						EverPeak Solutions
					</a>
					) provides clinics and hospitals with isolated per-doctor database software, VITA AI voice-to-prescription drafting, and automated outpatient SaaS workflows.
				</p>
				<div className="hero-buttons">
					<Link to="/demo" className="btn btn-primary">
						Request a Demo <ArrowRight size={18} />
					</Link>
					<Link to="/plans" className="btn btn-glass">
						Buy Plan / Get Started <ArrowRight size={17} />
					</Link>
					<Link to="/platform" className="btn btn-glass">
						Explore EMR Platform
					</Link>
				</div>
			</div>
			<div className="video-label">
				<span className="video-live">
					<span />
					VITA AI AMBIENT VOICE-TO-RX · SAMPLE PREVIEW
				</span>
				<div>
					<span className="video-avatar">
						<Mic size={19} />
					</span>
					<span>
						<strong>Drafting Rx in English &amp; Hindi…</strong>
						<small>md.mediquore.com · Auto dosage alerts ready</small>
					</span>
					<span className="video-control">
						<Check size={16} />
					</span>
				</div>
			</div>
			<a href="#ecosystem" className="scroll-cue">
				EXPLORE THREE-SURFACE ECOSYSTEM <ArrowDown size={15} />
			</a>
		</section>
	);
}
