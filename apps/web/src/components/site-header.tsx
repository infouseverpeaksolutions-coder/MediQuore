import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigation } from 'react-router';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { SITE } from '@/constants/site';
import { useAuth } from '@/hooks/use-auth';

export function SiteHeader() {
	const [open, setOpen] = useState(false);
	const { isLoading, isAuthed } = useAuth();
	const location = useLocation();
	const navigation = useNavigation();
	const close = () => setOpen(false);

	useEffect(() => {
		setOpen(false);
	}, [location.pathname, location.search]);

	useEffect(() => {
		if (!open) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				setOpen(false);
			}
		};
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [open]);

	return (
		<header className="site-header">
			<div className="nav-inner">
				<Link to="/" className="brand" onClick={close} aria-label="MediQuore home — Where Tech Meets Care.">
					<img
						src={SITE.logoWordmarkOnly}
						alt="MediQuore — Where Tech Meets Care."
						className="brand-logo"
						width={200}
						height={36}
					/>
				</Link>
				<nav className="desktop-nav" aria-label="Main navigation">
					<Link to="/platform">Platform</Link>
					<Link to="/solutions">Solutions</Link>
					<Link to="/specialties">Specialties</Link>
					<Link to="/hospital">Hospital</Link>
					<Link to="/plans">Pricing</Link>
					<Link to="/about">About</Link>
					<Link to="/contact">Contact Us</Link>
				</nav>
				<div className="nav-actions">
					{isLoading ? (
						<span className="auth-placeholder" />
					) : (
						<Link className="login-link" to={isAuthed ? '/subscriptions' : '/login'}>
							{isAuthed ? 'Workspace' : 'Doctor login'}
						</Link>
					)}
					<Link to="/demo" className="btn btn-primary nav-cta">
						Request Demo <ArrowUpRight size={16} />
					</Link>
					<button
						type="button"
						className="menu-toggle"
						onClick={() => setOpen(!open)}
						aria-expanded={open}
						aria-controls="mobile-nav-menu"
						aria-label={open ? 'Close menu' : 'Open menu'}
					>
						{open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
					</button>
				</div>
			</div>
			{open && (
				<nav id="mobile-nav-menu" className="mobile-nav" aria-label="Mobile navigation">
					<Link onClick={close} to="/platform">EMR &amp; VITA AI Platform</Link>
					<Link onClick={close} to="/solutions">Solutions for Clinics &amp; Hospitals</Link>
					<Link onClick={close} to="/specialties">Multi-Specialty Workflows</Link>
					<Link onClick={close} to="/hospital">Hospital Management Software</Link>
					<Link onClick={close} to="/plans">Pricing &amp; GST Plans</Link>
					<Link onClick={close} to="/about">About MediQuore</Link>
					<Link onClick={close} to="/demo">Request a Demo</Link>
					<Link onClick={close} to="/contact">Contact Us</Link>
					<Link
						onClick={close}
						to={isAuthed ? '/subscriptions' : `/login?next=${encodeURIComponent(location.pathname)}`}
					>
						{isAuthed ? 'Workspace / Billing' : 'Doctor Login'}
					</Link>
				</nav>
			)}
			{navigation.state !== 'idle' && (
				<div className="route-progress" role="progressbar" aria-label="Loading page" />
			)}
		</header>
	);
}
