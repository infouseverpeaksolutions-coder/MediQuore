export type LegalSection = {
	title: string;
	text: string;
	bullets?: string[];
};

export const privacySections: LegalSection[] = [
	{
		title: '1. Scope & Applicability',
		text: 'This Privacy Policy governs the collection, use, storage, processing, and disclosure of personal and sensitive personal data across all web and mobile surfaces owned and operated by MediQuore By Everpeak Solutions, a digital healthcare SaaS product of Everpeak Solutions (everpeaksolutions.in) (“MediQuore”, “Everpeak Solutions”, “we”, “our”, “us”), including:',
		bullets: [
			'mediquore.com — Public Website, Demo Capture & Subscription Onboarding Portal.',
			'md.mediquore.com — Doctor, Clinic & Hospital EMR Workspace.',
			'MediQuore Patient Companion App — Outpatient prescription, dosage & care-continuity companion.',
		],
	},
	{
		title: '2. Statutory Compliance (India IT Act & DPDP Act)',
		text: 'MediQuore operates in alignment with applicable Indian data protection frameworks, including the Information Technology Act, 2000, the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011 (“SPDI Rules”), and the Digital Personal Data Protection Act, 2023 (“DPDP Act”).',
	},
	{
		title: '3. Information We Collect',
		text: 'Depending on whether you visit mediquore.com, onboard as a clinician/hospital, or access patient-facing companion features authorized by your clinic, we process only necessary data categories:',
		bullets: [
			'Doctor & Clinic Onboarding Data: Practitioner name, clinic or hospital name, city, clinical specialty, mobile/WhatsApp number, and email address submitted for demos, subscription checkout, or support.',
			'Patient & Clinical Information (md.mediquore.com & Patient Companion): Demographic identifiers, digital prescriptions, consultation notes, lab/diagnostic summaries, vitals logs, and appointment or medicine reminder records entered or shared within an authorized doctor-patient relationship.',
			'Technical & Operational Telemetry: Server request metadata and PII-scrubbed security/audit logs used solely for reliability, rate limiting, and fraud prevention. Public forms on mediquore.com exclude clinical histories and diagnoses.',
		],
	},
	{
		title: '4. Consent & Doctor-Patient Data Ownership',
		text: 'MediQuore serves as a clinical technology provider enabling verified healthcare practitioners and their patients to coordinate care digitally. Clinical EMR workspaces on md.mediquore.com operate on dedicated per-doctor database boundaries—there is no shared public clinical pool.',
		bullets: [
			'Healthcare practitioners and hospitals remain responsible for obtaining valid patient consent before storing, issuing, or sharing personal health information on the platform.',
			'Patient Companion App records are surfaced strictly in connection with the patient’s treating clinic or physician.',
		],
	},
	{
		title: '5. How We Use Information',
		text: 'We use collected information strictly for lawful healthcare technology operations:',
		bullets: [
			'Scheduling live MediQuore walkthroughs, onboarding clinics, and delivering md.mediquore.com credentials within 2–4 business hours.',
			'Generating GST-compliant invoices, processing subscription renewals, and issuing patient medicine/follow-up reminders triggered by clinics.',
			'Maintaining audit trails, preventing unauthorized access, and fulfilling statutory obligations under Indian law.',
		],
	},
	{
		title: '6. Data Security & Payment Safeguards',
		text: 'We maintain technical and organizational safeguards designed to protect personal and medical data from unauthorized access, alteration, or disclosure:',
		bullets: [
			'HTTPS/TLS transport encryption enforced across all production routes and encrypted storage at rest for sensitive records.',
			'Zero raw card numbers, CVVs, net-banking credentials, or bank account numbers are ever stored on MediQuore servers; upfront subscription payments in INR are processed securely through Cashfree Payments under gateway KYC and PCI-DSS standards.',
		],
	},
	{
		title: '7. Third-Party Disclosures & Retention',
		text: 'We do not sell personal or patient health data. Limited operational data may be shared only with bound infrastructure, WhatsApp/SMS messaging, and payment gateway partners under strict confidentiality obligations, or when mandated by Indian law enforcement or regulatory authorities. Records are retained only for as long as necessary to provide active services or meet statutory healthcare/tax retention rules.',
	},
	{
		title: '8. Data Principal Rights & Grievance Contact',
		text: 'You may request access, correction, withdrawal of consent, or deletion of your onboarding or contact records at any time by contacting MediQuore By Everpeak Solutions (everpeaksolutions.in) Grievance & Privacy Team at mediquore@gmail.com or +91 74008 81232 (Gravity Mall, 5th Floor, Vijay Nagar, Indore, Madhya Pradesh 452010). Do not email medical emergencies or confidential clinical attachments to public support addresses.',
	},
];

export const termsSections: LegalSection[] = [
	{
		title: '1. Acceptance of Terms & Updates',
		text: 'By accessing, browsing, registering on, or subscribing to mediquore.com, md.mediquore.com, or the MediQuore Patient Companion App (collectively, the “Platform”), owned and operated by MediQuore By Everpeak Solutions — a digital healthcare product of Everpeak Solutions (everpeaksolutions.in), you agree to be bound by these Terms & Conditions and our Privacy Policy. We may revise these Terms from time to time; continued use of the Platform after updates are published constitutes acceptance of the revised Terms.',
	},
	{
		title: '2. Platform Scope & Three-Surface Ecosystem',
		text: 'MediQuore provides doctor-first clinical software across three connected surfaces:',
		bullets: [
			'mediquore.com — Public product website, INR subscription onboarding, and demo scheduling portal.',
			'md.mediquore.com — Isolated outpatient EMR, specialty workflows, hospital modules, and VITA AI / ORVIA AI assistance for verified clinics and hospitals.',
			'MediQuore Patient Companion App — Patient-facing prescription access, multi-language dosage instructions, and clinic-scheduled medicine/follow-up reminders.',
		],
	},
	{
		title: '3. Practitioner Eligibility, Account Security & Manual Handover',
		text: 'Clinical workspace access on md.mediquore.com is restricted to licensed medical practitioners and authorized clinic or hospital staff:',
		bullets: [
			'Clinicians represent and warrant that they hold valid medical registration with the National Medical Commission (NMC), erstwhile Medical Council of India (MCI), or applicable Indian state medical/dental/AYUSH council.',
			'Users must provide accurate clinic/practitioner details and must not impersonate another practitioner, register under false identities, or share workspace credentials improperly.',
			'Phase-1 Manual Credential Handover: Following upfront subscription settlement via Cashfree Payments, operations verifies practitioner details and delivers your md.mediquore.com login URL, temporary credentials, and onboarding guide via WhatsApp and email within 2–4 business hours.',
		],
	},
	{
		title: '4. Products, Services & INR Pricing',
		text: 'All subscription plans and hospital modules offered on mediquore.com are billed under MediQuore By Everpeak Solutions (Everpeak Solutions, everpeaksolutions.in) and priced transparently in Indian Rupees (INR) with upfront 18% GST disclosure and 0% consultation commission:',
		bullets: [
			'Starter Pack & Premium AI (Clinics & Solo Doctors): Monthly or annual INR SaaS subscriptions processed via Cashfree Payments.',
			'Hospital Standard & Hospital Enterprise: Custom INR multi-department hospital deployments quoted via demo/sales inquiry.',
		],
	},
	{
		title: '5. Intellectual Property & Limited License',
		text: 'All software architecture, source code, user interfaces, trademarks, VITA AI / ORVIA AI workflows, documentation, and visual assets on the Platform remain the exclusive intellectual property of MediQuore By Everpeak Solutions (Everpeak Solutions, everpeaksolutions.in). Active subscribers receive a limited, non-exclusive, non-transferable, non-sublicensable license to use the Platform solely for lawful healthcare management during their paid subscription term.',
	},
	{
		title: '6. Acceptable Use & Security Restrictions',
		text: 'Users must not reverse-engineer, decompile, scrape, harvest data from, disrupt, flood, or attempt unauthorized access to any MediQuore server, database, or tenant boundary. Any breach or unauthorized extraction may result in immediate account suspension and legal action under applicable Indian law.',
	},
	{
		title: '7. Clinician Responsibility & Non-Emergency Disclaimer',
		text: 'MediQuore is a software workflow tool and does not practice medicine or provide emergency triage. Physicians retain sole clinical judgment, regulatory compliance responsibility, and duty to review and approve all AI-assisted notes or prescriptions (VITA AI / ORVIA AI) before signing or issuing them. For medical emergencies in India, call 112 or 108 immediately.',
	},
	{
		title: '8. Limitation of Liability',
		text: 'To the maximum extent permitted under Indian law, MediQuore By Everpeak Solutions and Everpeak Solutions (everpeaksolutions.in), including directors, employees, and technology partners, shall not be liable for any indirect, incidental, special, punitive, or consequential damages, loss of clinical revenue, or interruption arising from third-party network failures, user credential misuse, or unauthorized clinical reliance without doctor sign-off.',
	},
	{
		title: '9. Governing Law & Exclusive Jurisdiction',
		text: 'These Terms & Conditions are governed by and construed in accordance with the laws of India. Any disputes, claims, or differences arising out of or relating to the Platform shall be subject to the exclusive jurisdiction of the competent courts in Indore, Madhya Pradesh, India.',
	},
];

export const refundSections: LegalSection[] = [
	{
		title: '1. Subscription Cancellation Policy',
		text: 'Monthly and annual INR subscriptions for MediQuore By Everpeak Solutions (a digital product by Everpeak Solutions, everpeaksolutions.in) may be cancelled at any time prior to the next billing renewal date by writing to mediquore@gmail.com or calling +91 74008 81232 with your registered clinic email and payment reference ID.',
		bullets: [
			'Upon cancellation, automatic renewal is stopped immediately and no subsequent recurring charge is billed.',
			'Your workspace access on md.mediquore.com remains active until the end of the already-paid billing cycle.',
		],
	},
	{
		title: '2. Onboarding Verification Failure & Duplicate Charges',
		text: 'If practitioner registration verification cannot be completed during Phase-1 manual onboarding, or if a duplicate payment occurs during Cashfree Payments checkout under MediQuore By Everpeak Solutions, 100% of the settled subscription amount (including GST) is refunded to the original payment method.',
	},
	{
		title: '3. 7-Day Initial Onboarding Refund Window',
		text: 'New subscribers to Starter Pack or Premium AI may request a full refund within 7 calendar days of initial credential handover if the platform does not meet clinic workflow expectations, provided there has been no bulk abuse of WhatsApp/SMS alert credits or violation of our Terms & Conditions.',
	},
	{
		title: '4. Refund Processing Timeline & GST Credit Notes',
		text: 'Once a refund request is approved by billing operations at MediQuore By Everpeak Solutions (Everpeak Solutions):',
		bullets: [
			'Refunds are initiated within 3–5 business days through Cashfree Payments.',
			'Funds are credited back to the original UPI, debit/credit card, or net-banking account within 5–7 business days depending on issuing bank settlement timelines.',
			'Corresponding GST credit notes are issued to the registered clinic email on request.',
		],
	},
	{
		title: '5. How to Request a Cancellation or Refund',
		text: 'Contact MediQuore By Everpeak Solutions (everpeaksolutions.in) at mediquore@gmail.com or +91 74008 81232 (Monday–Saturday, 9:00 AM – 7:00 PM IST, Gravity Mall, 5th Floor, Vijay Nagar, Indore, Madhya Pradesh 452010) with your Payment Reference ID (e.g., MQ-PAY-...) and registered clinic details.',
	},
];

export const accessibilitySections: LegalSection[] = [
	{
		title: '1. WCAG 2.1 Level AA Commitment',
		text: 'MediQuore By Everpeak Solutions (a digital product by Everpeak Solutions, everpeaksolutions.in) is committed to making mediquore.com accessible to clinicians, clinic administrators, and medical teams of all abilities. Our design system targets WCAG 2.1 Level AA color contrast (at least 4.5:1 for normal text and 3:1 for large text and UI boundaries) across desktop, tablet, and 360px mobile screens.',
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
