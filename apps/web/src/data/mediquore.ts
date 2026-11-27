export type EcosystemSurface = {
	title: string;
	domain: string;
	audience: string;
	description: string;
};

export const ecosystemSurfaces: EcosystemSurface[] = [
	{
		title: 'Public Website & Onboarding Portal',
		domain: 'mediquore.com',
		audience: 'Prospective Doctors, Clinic Owners & Hospital Teams',
		description: 'Educates medical practices on MediQuore capabilities, schedules live product walkthroughs, and manages transparent GST subscription onboarding.',
	},
	{
		title: 'Doctor & Clinic EMR Workspace',
		domain: 'md.mediquore.com',
		audience: 'Verified Physicians & Clinic Staff',
		description: 'Dedicated per-doctor database isolation delivering sub-30-second digital prescriptions, VITA AI ambient voice-to-Rx drafting, teleconsultations, and practice analytics.',
	},
	{
		title: 'MediQuore Patient Companion App',
		domain: 'Patient App',
		audience: 'Outpatient Continuity & Adherence',
		description: 'Delivers clear multi-language dosage instructions, signed prescription summaries, and automated clinic-triggered medicine and follow-up alerts.',
	},
];

export type VitaAiTranscriptSample = {
	id: string;
	label: string;
	transcript: string;
	complaint: string;
	vitals: string;
	rx: { name: string; dosage: string }[];
	advice: string;
};

export const vitaAiSamples: VitaAiTranscriptSample[] = [
	{
		id: 'uri',
		label: 'Acute Fever & Sore Throat',
		transcript: '“Patient reports 2 days of fever up to 100.8°F and dry cough, no breathlessness. Throat mildly congested. Let’s start Paracetamol 650 mg SOS after meals and warm saline gargles twice daily for 5 days, review if fever persists.”',
		complaint: 'Fever (2 days), dry cough, mild throat congestion',
		vitals: 'Temp: 100.8°F · SpO2: 99% · BP: 118/76 mmHg',
		rx: [
			{ name: 'Tab. Paracetamol 650 mg', dosage: '1 tablet SOS for fever >100°F · After food · Max 3/day' },
			{ name: 'Warm Saline Gargles', dosage: 'Twice daily (Morning & Night) · 5 days' },
		],
		advice: 'Stay hydrated; automated clinic follow-up alert scheduled in 72 hours.',
	},
	{
		id: 'htn',
		label: 'Hypertension Review',
		transcript: '“BP today is 132/82 on morning Amlodipine 5 mg. Good adherence, mild ankle tightness noticed twice. Continue Amlodipine 5 mg once daily after breakfast, reduce dietary sodium, and repeat home BP log in 14 days.”',
		complaint: 'Routine hypertension follow-up · Mild ankle tightness',
		vitals: 'BP: 132/82 mmHg · Pulse: 74 bpm · Weight: 71 kg',
		rx: [
			{ name: 'Tab. Amlodipine 5 mg', dosage: '1 tablet once daily · Morning after breakfast · 30 days' },
		],
		advice: 'Low-sodium diet, 30 min daily walk, 14-day follow-up reminder enabled.',
	},
];

export type MultiLangDosageSample = {
	code: string;
	language: string;
	medication: string;
	instruction: string;
	timingNote: string;
};

export const multiLangSamples: MultiLangDosageSample[] = [
	{
		code: 'en',
		language: 'English',
		medication: 'Tab. Amoxicillin + Clavulanate 625 mg',
		instruction: 'Take 1 tablet twice daily (Morning 8:30 AM & Night 8:30 PM) immediately after food for 5 days.',
		timingNote: 'Do not skip doses; complete the full 5-day course.',
	},
	{
		code: 'hi',
		language: 'हिन्दी (Hindi)',
		medication: 'टैब. अमोक्सिसिलिन + क्लैवुलैनेट 625 mg',
		instruction: '5 दिनों तक रोज़ सुबह 8:30 बजे और रात 8:30 बजे खाना खाने के तुरंत बाद 1 गोली लें।',
		timingNote: 'दवा की कोई भी खुराक न छोड़ें; 5 दिन का पूरा कोर्स पूरा करें।',
	},
	{
		code: 'mr',
		language: 'मराठी (Marathi)',
		medication: 'गोळी अमोक्सिसिलिन + क्लॅव्ह्युलॅनेट 625 mg',
		instruction: '5 दिवस दररोज सकाळी 8:30 आणि रात्री 8:30 वाजता जेवणानंतर लगेच 1 गोळी घ्या.',
		timingNote: 'कोणताही डोस चुकवू नका; 5 दिवसांचा पूर्ण कोर्स पूर्ण करा.',
	},
	{
		code: 'ta',
		language: 'தமிழ் (Tamil)',
		medication: 'மாத்திரை அமோக்ஸிசிலின் 625 mg',
		instruction: '5 நாட்களுக்கு தினமும் காலை 8:30 மற்றும் இரவு 8:30 மணிக்கு உணவுக்குப் பிறகு 1 மாத்திரை எடுத்துக்கொள்ளவும்.',
		timingNote: 'மருந்து வேளைகளைத் தவறவிடாமல் 5 நாட்கள் முழுமையாக முடிக்கவும்.',
	},
];

export const alertTimelineSamples = [
	{
		time: '08:30 AM · WhatsApp / App Alert',
		title: 'Morning Dose Reminder',
		detail: '“Good morning! Time for Tab. Amlodipine 5 mg after breakfast as prescribed by your clinic.”',
	},
	{
		time: '08:30 PM · Patient App Notification',
		title: 'Evening Medicine Timing Alert',
		detail: '“Evening reminder: Tab. Paracetamol 650 mg (only if fever >100°F, after dinner).”',
	},
	{
		time: 'Day 7 · Clinic Care Continuity',
		title: 'Follow-Up Check-In Alert',
		detail: '“Your clinic scheduled a 7-day progress check-in. Contact the front desk if symptoms persist.”',
	},
];

export const coreCapabilities = [
	{
		number: '01',
		title: 'Speak naturally.\nDraft structured Rx in seconds.',
		description: 'Capture outpatient conversations with ambient VITA AI voice-to-prescription drafting inside md.mediquore.com. Review structured complaints, vitals, and drug interactions before signing.',
		points: [
			'Sub-30-second digital prescriptions during busy OPD hours',
			'Clinician-in-the-loop review with dosage & interaction checks',
			'Instant export to print letterhead and multi-language summaries',
		],
		image: '/images/capability-halo-rx.jpg',
		alt: 'Doctor conducting a MediQuore teleconsultation and creating a digital prescription',
		ctaLabel: 'Request a live VITA AI demo',
		ctaTo: '/demo',
	},
	{
		number: '02',
		title: 'Your clinic records.\nIsolated by architecture.',
		description: 'Built for India DPDP Act readiness, ABDM standards, and zero-commission SaaS economics. Operate your EMR, queue dashboard, and clinic billing inside an isolated per-doctor workspace.',
		points: [
			'Dedicated per-doctor database privacy boundary',
			'0% platform commission across clinic & teleconsult workflows',
			'Practice analytics for footfall, repeat visits, and revenue MIS',
		],
		image: '/images/capability-clinic-emr.jpg',
		alt: 'Clinician reviewing the MediQuore EMR dashboard with patient metrics and appointments',
		ctaLabel: 'Compare subscription plans',
		ctaTo: '/plans',
	},
	{
		number: '03',
		title: 'Automated follow-ups.\nClearer patient continuity.',
		description: 'Keep patients aligned with treatment plans after leaving the clinic using automated WhatsApp/SMS reminders, signed digital prescriptions, and regional language instructions in the Patient App.',
		points: [
			'Regional dosage instructions across 14+ Indian languages',
			'Automated pill-time alerts & chronic follow-up nudges',
			'Shared care summaries with zero public directory fees',
		],
		image: '/images/capability-patient-booking.jpg',
		alt: 'MediQuore patient mobile app displaying appointments, medical records, and prescriptions',
		ctaLabel: 'Explore EMR & Platform',
		ctaTo: '/platform',
	},
];

export type ClinicalSpecialty = {
	slug: string;
	name: string;
	category: 'Primary & Chronic' | 'Family & Skin' | 'Specialized Care';
	summary: string;
	modules: string[];
};

export const clinicalSpecialties: ClinicalSpecialty[] = [
	{
		slug: 'general-medicine',
		name: 'General & Internal Medicine',
		category: 'Primary & Chronic',
		summary: 'Rapid acute-care templates, vitals trending, pyrexia/respiratory protocols, and multi-morbidity visit summaries built for high-volume OPD flow.',
		modules: ['Sub-30s Chief Complaint Pickers', 'Vitals & BMI Trending', 'Multilingual Discharge Advice'],
	},
	{
		slug: 'diabetology-endocrinology',
		name: 'Diabetology & Endocrinology',
		category: 'Primary & Chronic',
		summary: 'Longitudinal HbA1c, fasting/post-prandial glucose graphs, insulin sliding-scale templates, and automated lifestyle adherence check-ins.',
		modules: ['HbA1c & Blood Sugar Flowsheets', 'Insulin Dose Titration Notes', 'Foot & Retina Screening Alerts'],
	},
	{
		slug: 'cardiology',
		name: 'Cardiology & Hypertension',
		category: 'Primary & Chronic',
		summary: 'Track BP trends, lipid panels, cardiac risk markers, and drug-to-drug interaction checks before finalizing long-term therapy.',
		modules: ['BP & Lipid Longitudinal Charts', 'Drug Interaction Screening', 'Repeat Refill Reminders'],
	},
	{
		slug: 'pediatrics',
		name: 'Pediatrics',
		category: 'Family & Skin',
		summary: 'Weight-indexed dose computation, milestone documentation, immunization schedules, and clear parent-friendly regional dosage sheets.',
		modules: ['Growth & Percentile Charts', 'Immunization Tracker Alerts', 'Weight-Based Rx Calculations'],
	},
	{
		slug: 'gynecology-obstetrics',
		name: 'Gynecology & Obstetrics',
		category: 'Family & Skin',
		summary: 'Antenatal trimester templates, EDD tracking, scan/lab chronological summaries, and structured post-partum follow-up care plans.',
		modules: ['Antenatal Visit Flowsheets', 'Trimester Checklist Alerts', 'Scan & Lab History View'],
	},
	{
		slug: 'dermatology',
		name: 'Dermatology',
		category: 'Family & Skin',
		summary: 'Layered AM/PM topical regimen formatting, procedure note templates, and clear visual progression logs within isolated clinical records.',
		modules: ['Morning / Night Regimen Formatter', 'Procedure & Session Logs', 'Follow-Up Reminder Cadence'],
	},
	{
		slug: 'orthopedics',
		name: 'Orthopedics & Spine',
		category: 'Specialized Care',
		summary: 'Joint range-of-motion notes, post-op rehab instructions, physiotherapy schedules, and imaging order tracking across OPD and IPD.',
		modules: ['Joint & Mobility Templates', 'Rehab Exercise Sheets', 'OPD-to-Procedure Tracking'],
	},
	{
		slug: 'ent',
		name: 'ENT (Ear, Nose & Throat)',
		category: 'Specialized Care',
		summary: 'Structured sinus, audiology, and endoscopy observation notes with pre-configured acute and post-procedural care kits.',
		modules: ['Region-Wise Exam Presets', 'Procedure Note Shortcuts', 'Care Instruction Templates'],
	},
	{
		slug: 'pulmonology',
		name: 'Pulmonology & Sleep Care',
		category: 'Primary & Chronic',
		summary: 'Spirometry trend capture, inhaler technique counseling sheets in regional languages, and asthma/COPD exacerbation action plans.',
		modules: ['SpO2 & Spirometry Logs', 'Inhaler Action Plans', 'Trigger Avoidance Advice'],
	},
	{
		slug: 'gastroenterology',
		name: 'Gastroenterology',
		category: 'Specialized Care',
		summary: 'Endoscopy summary attachments, liver & GI panel comparisons, dietary restriction charts, and stepped therapy follow-ups.',
		modules: ['GI Lab Panels Comparison', 'Dietary Guidance Library', 'Report Archival Timeline'],
	},
	{
		slug: 'psychiatry',
		name: 'Psychiatry & Behavioral Health',
		category: 'Specialized Care',
		summary: 'Confidential psychotherapy & medication titration notes protected inside isolated per-doctor database boundaries.',
		modules: ['Strict Isolated Clinical Notes', 'Titration Follow-Up Schedules', 'Private Teleconsult Rooms'],
	},
	{
		slug: 'ophthalmology',
		name: 'Ophthalmology',
		category: 'Specialized Care',
		summary: 'Structured refraction fields, intraocular pressure tracking, post-cataract drop tapering schedules, and timely follow-up alerts.',
		modules: ['OD / OS Visual Acuity Grids', 'Eye Drop Tapering Plans', 'Surgical Follow-Up Alerts'],
	},
];

export type PlatformModule = {
	id: string;
	name: string;
	tagline: string;
	description: string;
	highlights: string[];
};

export const platformModules: PlatformModule[] = [
	{
		id: 'emr',
		name: 'MediQuore Outpatient EMR',
		tagline: 'Sub-30-second clinical documentation built for fast Indian OPDs.',
		description: 'Replace slow spreadsheets and fragmented paper files with a responsive browser-first EMR engineered for doctors. Customize complaints, exam templates, lab orders, and printed letterheads for your specialty.',
		highlights: [
			'Smart drug search & specialty Rx templates',
			'Automated clinical decision support & interaction alerts',
			'Clean chronological patient timeline at every revisit',
		],
	},
	{
		id: 'vita-ai',
		name: 'VITA AI Ambient Voice-to-Rx',
		tagline: 'Speak naturally with your patient while VITA AI drafts the structured note.',
		description: 'Activate ambient consultation capture during in-clinic or video visits inside md.mediquore.com. VITA AI extracts chief complaints, vitals, medications, and meal instructions—always keeping the signing physician in complete control.',
		highlights: [
			'Indian clinical vocabulary & multi-accent recognition',
			'Clinician approval required before Rx locks or sends',
			'Directly populates structured EMR fields without double entry',
		],
	},
	{
		id: 'mobile-companion',
		name: 'MediQuore Clinician Mobile Access',
		tagline: 'Review charts, run remote teleconsults, and approve follow-ups on the move.',
		description: 'Access your md.mediquore.com practice securely from tablet or phone during rounds or between clinic sessions without waiting for office desktops.',
		highlights: [
			'Encrypted HD video teleconsultation rooms',
			'Instant lab history & prior prescription lookup',
			'Zero per-consultation commission on virtual visits',
		],
	},
	{
		id: 'insights',
		name: 'Practice Analytics & Queue MIS',
		tagline: 'Real-time visibility into clinic throughput, repeat care, and billing.',
		description: 'Track new vs. returning patient visits, peak consultation hours, billing summaries, and front-desk waiting room queues cleanly in one practice operations view.',
		highlights: [
			'Front-desk token & appointment queue management',
			'Integrated consultation billing & GST summary exports',
			'Multi-doctor revenue & trend visibility for clinic owners',
		],
	},
	{
		id: 'patient-app',
		name: 'MediQuore Patient Companion App',
		tagline: 'Post-visit adherence via WhatsApp, SMS & regional language guidance.',
		description: 'After the clinician signs a prescription, patients receive organized dosage cards translated into 14+ Indian languages plus automated timing and follow-up alerts.',
		highlights: [
			'Clear morning/night dosage reminders after food',
			'14+ Indian language instruction translations',
			'Chronological signed Rx & report vault for families',
		],
	},
	{
		id: 'hospital-ipd',
		name: 'Clinic-to-Hospital Continuity',
		tagline: 'Unified OPD queues, ward coordination, labs, and pharmacy handoff.',
		description: 'Scale seamlessly from solo practice to multi-department centres with role-based staff logins, admission summaries, and diagnostic workflows.',
		highlights: [
			'Role-based access for doctors, nurses & reception',
			'Coordinated lab, billing, and pharmacy workflows',
			'Isolated clinical boundaries aligned to India DPDP Act',
		],
	},
];

export type PracticeSolution = {
	id: string;
	audience: string;
	headline: string;
	summary: string;
	capabilities: string[];
	recommendedPlan: string;
};

export const practiceSolutions: PracticeSolution[] = [
	{
		id: 'solo-doctors',
		audience: 'Independent Doctors & Solo Clinics',
		headline: 'Launch a complete digital clinic in one afternoon—at 0% commission.',
		summary: 'Designed for individual practitioners who want speed during busy OPD hours without enterprise IT overhead or marketplace revenue cuts.',
		capabilities: [
			'Custom clinic letterhead & sub-30s prescription writing',
			'Dedicated per-doctor database privacy with zero shared pool',
			'Integrated teleconsultation room & 250 monthly alert credits',
			'Verified md.mediquore.com handover within 2–4 business hours',
		],
		recommendedPlan: 'Starter Pack (₹9,999 / yr + GST) or Premium AI (₹14,999 / yr + GST)',
	},
	{
		id: 'polyclinics',
		audience: 'Multi-Specialty Clinics & Polyclinics',
		headline: 'Unify front-desk queues, billing, and multiple specialist rooms.',
		summary: 'Empower reception staff with smooth patient flow and unified GST billing while keeping each specialist’s clinical records properly scoped.',
		capabilities: [
			'Up to 5 verified practitioner seats + front-desk coordinator logins',
			'Live waiting queue management & doctor-wise slot coordination',
			'1,500 WhatsApp/SMS patient reminder credits included monthly',
			'Clinic-wide analytics on repeat visits and departmental volume',
		],
		recommendedPlan: 'Premium AI (₹14,999 / yr + GST) or Custom Multi-Seat Onboarding',
	},
	{
		id: 'hospitals',
		audience: 'Hospitals & Multi-Centre Groups',
		headline: 'Connect outpatient departments, admissions, labs, and pharmacy teams.',
		summary: 'Standardize documentation across 16+ clinical specialties with VITA AI ambient drafting, regional discharge instructions, and strict DPDP security.',
		capabilities: [
			'Cross-department OPD and inpatient continuity workflows',
			'Role-based permissions for medical directors, billing & nursing',
			'ABDM-ready structured digital record architecture',
			'Dedicated onboarding walkthrough & custom seat provisioning',
		],
		recommendedPlan: 'Custom Multi-Seat Walkthrough via Demo Request',
	},
];

export const supportedLanguages = [
	'English',
	'हिन्दी (Hindi)',
	'मराठी (Marathi)',
	'தமிழ் (Tamil)',
	'తెలుగు (Telugu)',
	'ಕನ್ನಡ (Kannada)',
	'বাংলা (Bengali)',
	'ગુજરાતી (Gujarati)',
	'മലയാളം (Malayalam)',
	'ਪੰਜਾਬੀ (Punjabi)',
	'ଓଡ଼ିଆ (Odia)',
	'অসমীয়া (Assamese)',
	'اردو (Urdu)',
	'कोंकणी (Konkani)',
];

export type SubscriptionPlan = {
	id: 'solo-starter' | 'ai-addon';
	name: string;
	badge?: string;
	tagline: string;
	monthlyInr: number;
	annualInr: number;
	creditsLabel: string;
	features: string[];
};

export const subscriptionPlans: SubscriptionPlan[] = [
	{
		id: 'solo-starter',
		name: 'Starter Pack',
		tagline: 'Complete digital clinic foundation for individual doctors with zero commission.',
		monthlyInr: 999,
		annualInr: 9999,
		creditsLabel: '250 WhatsApp / SMS alert credits / month',
		features: [
			'1 verified doctor workspace on md.mediquore.com',
			'Dedicated per-doctor database privacy isolation',
			'Fast outpatient EMR & specialty Rx templates',
			'Encrypted teleconsultation & billing summaries',
			'250 automated WhatsApp/SMS patient alert credits/mo',
			'Manual verification & onboarding within 2–4 business hours',
		],
	},
	{
		id: 'ai-addon',
		name: 'Premium AI',
		badge: 'AI POWERED',
		tagline: 'Full outpatient EMR suite unlocked with VITA AI ambient voice-to-prescription drafting and multi-language intelligence.',
		monthlyInr: 1499,
		annualInr: 14999,
		creditsLabel: 'Includes Starter Pack EMR + VITA AI & dosage translation',
		features: [
			'Everything in Starter Pack (1 doctor EMR, teleconsults & isolated DB)',
			'VITA AI ambient voice-to-prescription drafting',
			'Multi-language dosage instructions across 14+ Indian languages',
			'Automated medicine timing & follow-up reminder rules',
			'Clinician-in-the-loop review before every Rx signature',
			'Priority 2-hour manual credential provisioning & onboarding',
		],
	},
];

export const personaHighlights = [
	{
		quote: 'I want my clinic EMR, teleconsults, and voice-to-Rx drafting in one workspace without giving away 20% commission per visit.',
		name: 'Independent Practitioner',
		context: 'Zero commission · Dedicated DB privacy',
		initials: 'IP',
	},
	{
		quote: 'Comparing multi-staff access, queue coordination, and WhatsApp reminder credits upfront lets us launch our clinic portal the same afternoon.',
		name: 'Polyclinic Administrator',
		context: 'Multi-staff plans · 2–4 hr credential handover',
		initials: 'PA',
	},
	{
		quote: 'Translating signed prescriptions into regional languages cuts post-visit phone calls while keeping every patient record inside an isolated database.',
		name: 'Medical Director',
		context: '14+ Indian languages · DPDP data isolation',
		initials: 'MD',
	},
];

export const faqs = [
	{
		question: 'Does MediQuore showcase individual doctors or run a public patient booking marketplace?',
		answer: 'No. MediQuore is a dedicated clinical software and onboarding platform built strictly for doctors, clinics, and hospitals. We never list competing doctors in a public marketplace or divert patient traffic away from your practice.',
	},
	{
		question: 'How does Phase-1 manual credential provisioning work?',
		answer: 'After you complete plan checkout on mediquore.com, our operations team verifies payment settlement and practitioner credentials, provisions your dedicated md.mediquore.com workspace, and delivers your login URL, temporary credentials, and quick-start guide via WhatsApp and email within 2–4 business hours.',
	},
	{
		question: 'Does MediQuore charge any commission on consultations?',
		answer: 'No. MediQuore operates strictly on transparent monthly or annual SaaS plans (Starter Pack and Premium AI) with 0% commission on your practice workflows.',
	},
	{
		question: 'How is clinic and patient data isolated under India DPDP standards?',
		answer: 'Each onboarded doctor workspace operates inside a dedicated database boundary on md.mediquore.com. Public pages on mediquore.com do not collect clinical histories, never store raw card or bank details, and scrub PII from server logs.',
	},
	{
		question: 'Is VITA AI output final, or does the doctor review it?',
		answer: 'The clinician always stays in control. VITA AI ambient voice-to-prescription engine drafts structured complaints, vitals, and multi-language dosage instructions for the physician to review, edit, and approve before signing.',
	},
	{
		question: 'Which medical specialties and Indian languages are supported?',
		answer: 'MediQuore EMR supports customizable clinical workflows across 16+ specialties—including General Medicine, Diabetology, Cardiology, Pediatrics, Gynecology, Dermatology, Orthopedics, ENT, and more—with patient dosage instructions across 14+ Indian languages.',
	},
];
