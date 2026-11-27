export type LegalSection = {
	title: string;
	text: string;
};

export const privacySections: LegalSection[] = [
	{
		title: '1. Scope & India DPDP Act Alignment',
		text: 'mediquore.com serves as the public product information, demo request capture, and subscription onboarding portal for the MediQuore platform. Personal data collected on public forms is minimized strictly to clinic onboarding and support coordination in alignment with the Digital Personal Data Protection (DPDP) Act, 2023.',
	},
	{
		title: '2. Dedicated Per-Doctor Database Isolation',
		text: 'Clinical EMR workspaces on md.mediquore.com are provisioned with dedicated per-doctor database boundaries. Public forms on mediquore.com do not collect patient diagnoses, prescriptions, or clinical histories.',
	},
	{
		title: '3. Data Minimization & Payment Security',
		text: 'All routes enforce HTTPS transport security in production. Raw card numbers, CVVs, or bank account credentials are never stored on MediQuore servers; upfront subscription payments are routed through compliant payment gateway providers (Razorpay / Cashfree) under gateway KYC standards.',
	},
	{
		title: '4. Demo, Checkout & Support Request Data',
		text: 'When you submit a product demo request, plan checkout metadata, or contact inquiry, only the operational contact fields you submit are forwarded to the MediQuore onboarding and support team. Application logs scrub personal identifiers.',
	},
	{
		title: '5. Data Principal Rights & Grievance Contact',
		text: 'You may request access, correction, or deletion of your onboarding or contact records at any time by writing to mediquore@gmail.com. Do not email patient health records or emergency medical requests.',
	},
];

export const termsSections: LegalSection[] = [
	{
		title: '1. Three-Surface Ecosystem Scope',
		text: 'MediQuore comprises mediquore.com (public product & subscription onboarding portal), md.mediquore.com (doctor & clinic EMR workspace), and the MediQuore Patient Companion App. Use of the clinical workspace is restricted to verified healthcare practitioners and authorized clinic staff.',
	},
	{
		title: '2. Phase-1 Manual Credential Handover',
		text: 'Following upfront subscription checkout on mediquore.com, MediQuore operations verifies payment settlement and practitioner credentials before delivering your md.mediquore.com login URL, temporary credentials, and quick-start guide via WhatsApp and email within 2–4 business hours.',
	},
	{
		title: '3. Non-Emergency Platform Scope',
		text: 'mediquore.com does not offer direct patient consultations or emergency medical triage. For medical emergencies in India, dial 112 or 108 immediately or visit the nearest hospital emergency department.',
	},
	{
		title: '4. Pricing, Zero Commission & GST',
		text: 'MediQuore charges transparent monthly or annual SaaS subscription fees (Starter Pack and Premium AI) plus 18% GST and charges 0% commission on clinic operations. Illustrative workflow previews shown on mediquore.com are samples for product evaluation.',
	},
	{
		title: '5. Clinician Responsibility',
		text: 'Doctors remain solely responsible for clinical judgment, medical registration compliance, teleconsultation guidelines, and reviewing/approving any AI-drafted prescriptions before issuance.',
	},
];

export const refundSections: LegalSection[] = [
	{
		title: '1. Subscription Cancellation',
		text: 'Monthly and annual MediQuore subscriptions may be cancelled prior to the next billing renewal date by contacting mediquore@gmail.com or through your workspace billing contact. Access remains active until the end of the already-paid billing cycle.',
	},
	{
		title: '2. Onboarding Verification & Eligibility Refunds',
		text: 'If your practitioner verification cannot be completed during Phase-1 manual onboarding or if a duplicate payment occurs during Razorpay/Cashfree checkout, 100% of the settled subscription amount (including GST) will be refunded to the original payment method.',
	},
	{
		title: '3. 7-Day Initial Onboarding Refund Window',
		text: 'New subscribers to Starter Pack or Premium AI may request a full refund within 7 calendar days of initial credential handover if the platform does not meet clinic workflow expectations, subject to zero abuse of bulk WhatsApp/SMS credits.',
	},
	{
		title: '4. Processing Timeline & GST Credit Notes',
		text: 'Approved refunds are initiated within 3–5 business days and credited back to the original payment instrument within 5–7 business days depending on bank settlement timelines. Corresponding GST credit notes are issued on request.',
	},
];

export const accessibilitySections: LegalSection[] = [
	{
		title: '1. WCAG 2.1 Level AA Commitment',
		text: 'MediQuore is committed to making mediquore.com accessible to clinicians, clinic administrators, and medical teams of all abilities. Our design system targets WCAG 2.1 Level AA color contrast (at least 4.5:1 for normal text and 3:1 for large text and UI boundaries) across desktop, tablet, and 360px mobile screens.',
	},
	{
		title: '2. Keyboard Navigation & Screen Reader Support',
		text: 'All interactive workflows—including specialty filters, AI showcase tabs, demo request forms, and subscription checkout capture—are operable via keyboard alone with visible focus indicators, skip links, semantic landmarks, and non-premature ARIA error announcements.',
	},
	{
		title: '3. Motion & High-Contrast Preferences',
		text: 'mediquore.com respects prefers-reduced-motion to suppress animations for vestibular sensitivity and provides Forced Colors Mode system fallbacks for Windows High Contrast users.',
	},
	{
		title: '4. Accessibility Feedback',
		text: 'If you encounter an accessibility barrier on mediquore.com or need onboarding assistance in an alternate format, please contact mediquore@gmail.com with the page URL and description of the issue.',
	},
];
