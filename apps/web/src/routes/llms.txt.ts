import { siteOrigin } from '@/lib/site-origin.server';
import type { Route } from './+types/llms.txt';

export async function loader({ request }: Route.LoaderArgs) {
	const origin = siteOrigin(request);

	const text = `# MediQuore By Everpeak Solutions (mediquore.com)\n\n> Where Tech Meets Care. Official product website and onboarding portal for the MediQuore three-surface clinical ecosystem (mediquore.com, md.mediquore.com, and MediQuore Patient Companion App), a digital SaaS product operated by [Everpeak Solutions](https://everpeaksolutions.in/). MediQuore is doctor-first clinical software and does not host a public doctor directory or book direct patient consultations on this portal.\n\n## Core Pages\n- [Home](${origin}/): Ecosystem overview, VITA AI voice-to-prescription drafting sample previews, multi-specialty workflows, plans, and demo capture.\n- [Platform & EMR](${origin}/platform): Outpatient EMR, VITA AI, mobile companion, analytics insights, hospital continuity, and Patient Companion App.\n- [Solutions](${origin}/solutions): Software configurations for independent practitioners, polyclinics, and hospitals.\n- [Hospital Management](${origin}/hospital): Complete hospital management software covering OPD/EMR, FEFO pharmacy expiry tracking, room & bed accommodation, billing, ORVIA AI assistance, and Hospital Standard & Enterprise plans.\n- [Clinical Specialties](${origin}/specialties): 16+ tailored clinical specialty templates and 14+ Indian languages for prescriptions.\n- [About MediQuore](${origin}/about): Doctor-first philosophy, per-doctor database isolation, and verified human handover.\n- [Request a Demo](${origin}/demo): Doctor and clinic walkthrough lead capture.\n- [Subscription Plans](${origin}/plans): Starter Pack (₹1) and Premium AI (₹14,999/yr + GST) with Cashfree Payments checkout capture under MediQuore By Everpeak Solutions.\n- [Contact](${origin}/contact): Onboarding, billing, and non-clinical support (mediquore@gmail.com | 74008 81232 | Gravity Mall, 5th Floor, Vijay Nagar, Indore, Madhya Pradesh 452010).\n- [Privacy Policy](${origin}/privacy): India DPDP Act 2023 alignment and per-doctor database isolation.\n- [Terms & Conditions](${origin}/terms): Phase-1 manual credential handover (2–4 business hours), practitioner eligibility, and clinician terms.\n- [Refunds & Cancellations Policy](${origin}/refund-policy): Subscription refund and cancellation terms.\n- [Accessibility Statement](${origin}/accessibility): WCAG 2.1 Level AA commitment.\n`;

	return new Response(text, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600',
		},
	});
}
