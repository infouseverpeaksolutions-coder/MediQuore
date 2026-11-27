export type HospitalChallenge = {
	id: string;
	title: string;
	detail: string;
};

export const hospitalChallenges: HospitalChallenge[] = [
	{
		id: 'disconnected-departments',
		title: 'Disconnected departments',
		detail: 'OPD cabins, reception desks, pharmacies, and inpatient wards operating in separate tools create handoff delays.',
	},
	{
		id: 'manual-paperwork',
		title: 'Manual paperwork',
		detail: 'Paper registers and handwritten bed logs slow patient registration, nursing shifts, and end-of-day reconciliation.',
	},
	{
		id: 'appointments',
		title: 'Appointment management difficulties',
		detail: 'Unstructured token queues and manual reschedule calls overload front-desk coordinators during peak OPD hours.',
	},
	{
		id: 'patient-records',
		title: 'Patient record management',
		detail: 'Fragmented visit histories make longitudinal clinical lookup difficult across multiple specialist consultations.',
	},
	{
		id: 'pharmacy-inventory',
		title: 'Pharmacy inventory issues',
		detail: 'Without batch-wise expiry visibility and FEFO rotation, expired or low-stock medicines disrupt dispensing.',
	},
	{
		id: 'billing-inefficiencies',
		title: 'Billing inefficiencies',
		detail: 'Detached consultation, pharmacy, and ward stay charges cause settlement errors and discharge delays.',
	},
	{
		id: 'room-bed-allocation',
		title: 'Room and bed allocation challenges',
		detail: 'Spreadsheet bed tracking hides real-time ICU, general ward, housekeeping, and patient transfer status.',
	},
];

export const unifiedPlatformPillars = [
	{
		id: 'admin',
		title: 'Hospital Administration',
		summary: 'Centralized multi-branch configuration, staff roles, permissions, and audit visibility.',
	},
	{
		id: 'doctors',
		title: 'Doctors',
		summary: 'Structured OPD queues, clinical notes, EMR access, and ORVIA AI documentation assistance.',
	},
	{
		id: 'receptionists',
		title: 'Receptionists',
		summary: 'Fast patient registration, doctor schedule slotting, token flow, and admission intake.',
	},
	{
		id: 'patients',
		title: 'Patients',
		summary: 'Streamlined appointment coordination, portal access, and clear digital prescriptions.',
	},
	{
		id: 'pharmacy',
		title: 'Pharmacy',
		summary: 'Prescription-linked dispensing, supplier purchase bills, batch expiry alerts, and FEFO stock control.',
	},
	{
		id: 'billing',
		title: 'Billing',
		summary: 'Unified itemized invoicing spanning OPD visits, pharmacy bills, and inpatient bed stays.',
	},
	{
		id: 'accommodation',
		title: 'Accommodation Management',
		summary: 'Live ward, room, bed, housekeeping, transfer, attendant, and staff quarter coordination.',
	},
];

export type CoreHospitalFeature = {
	id: string;
	icon:
		| 'Building2'
		| 'Stethoscope'
		| 'Users'
		| 'ClipboardList'
		| 'CalendarCheck'
		| 'FileText'
		| 'Pill'
		| 'CreditCard'
		| 'BarChart3';
	title: string;
	description: string;
};

export const coreHospitalFeatures: CoreHospitalFeature[] = [
	{
		id: 'administration',
		icon: 'Building2',
		title: 'Hospital Administration',
		description: 'Manage branches, clinical departments, user roles, permissions, and operational audit logs from one control plane.',
	},
	{
		id: 'doctors',
		icon: 'Stethoscope',
		title: 'Doctor Management',
		description: 'Configure specialist rosters, department assignments, medical registration numbers, and fee structures cleanly.',
	},
	{
		id: 'patients',
		icon: 'Users',
		title: 'Patient Management',
		description: 'Assign hospital-scoped UHIDs and maintain structured demographics, emergency contacts, and visit histories.',
	},
	{
		id: 'reception',
		icon: 'ClipboardList',
		title: 'Reception Management',
		description: 'Coordinate walk-in check-ins, front-desk token queues, attendant pass notes, and inpatient admission desk handoffs.',
	},
	{
		id: 'appointments',
		icon: 'CalendarCheck',
		title: 'Appointment Management',
		description: 'Schedule in-clinic and teleconsultation slots across doctors and departments with clear status tracking.',
	},
	{
		id: 'emr',
		icon: 'FileText',
		title: 'Electronic Medical Records',
		description: 'Capture consultations, vitals, clinical observations, and confidential records inside isolated hospital boundaries.',
	},
	{
		id: 'prescriptions',
		icon: 'Pill',
		title: 'Digital Prescriptions',
		description: 'Generate signed medication orders with dosage, frequency, duration, and direct link-up to hospital pharmacy.',
	},
	{
		id: 'billing',
		icon: 'CreditCard',
		title: 'Billing and Payments',
		description: 'Issue consolidated itemized invoices with tax breakdowns, payment references, and clean financial reconciliation.',
	},
	{
		id: 'analytics',
		icon: 'BarChart3',
		title: 'Reports and Analytics',
		description: 'Track department utilization, daily OPD load, pharmacy turnover, bed occupancy, and collections by branch.',
	},
];

export const pharmacyModuleFeatures = [
	'Medicine Inventory',
	'Batch Management',
	'Expiry Tracking',
	'Low Stock Alerts',
	'Supplier Management',
	'Purchase Management',
	'Pharmacy Billing',
	'Prescription Integration',
	'Medicine Returns',
	'Sales Reports',
	'Barcode Support',
];

export type SampleBatchExpiryRow = {
	medicineId: string;
	medicineName: string;
	batchNumber: string;
	mfgDate: string;
	expiryDate: string;
	availableQty: number;
	supplier: string;
	purchaseDate: string;
	alertStatus: 'Expired' | 'Critical' | 'Upcoming' | 'Safe';
	fefoRule: string;
};

export const sampleBatchExpiryRows: SampleBatchExpiryRow[] = [
	{
		medicineId: 'MED-1042',
		medicineName: 'Amoxicillin + Clavulanate 625 mg',
		batchNumber: 'EXP-2401',
		mfgDate: '2025-09-10',
		expiryDate: '2026-11-10',
		availableQty: 40,
		supplier: 'Malwa Pharma Distributors',
		purchaseDate: '2026-01-14',
		alertStatus: 'Expired',
		fefoRule: 'Server Blocked',
	},
	{
		medicineId: 'MED-1042',
		medicineName: 'Amoxicillin + Clavulanate 625 mg',
		batchNumber: 'CRIT-2501',
		mfgDate: '2025-05-01',
		expiryDate: '2026-12-15',
		availableQty: 120,
		supplier: 'Malwa Pharma Distributors',
		purchaseDate: '2026-03-04',
		alertStatus: 'Critical',
		fefoRule: 'FEFO Priority #1 (<=30d)',
	},
	{
		medicineId: 'MED-2088',
		medicineName: 'Pantoprazole 40 mg Gastro-Resistant',
		batchNumber: 'UP-2509',
		mfgDate: '2025-08-18',
		expiryDate: '2027-01-12',
		availableQty: 240,
		supplier: 'Central Medico Supply',
		purchaseDate: '2026-04-20',
		alertStatus: 'Upcoming',
		fefoRule: 'FEFO Priority #2 (<=60d)',
	},
	{
		medicineId: 'MED-3115',
		medicineName: 'Paracetamol 650 mg IP',
		batchNumber: 'SAFE-2603',
		mfgDate: '2026-07-02',
		expiryDate: '2027-06-30',
		availableQty: 600,
		supplier: 'Narmada Healthcare Logistics',
		purchaseDate: '2026-08-05',
		alertStatus: 'Safe',
		fefoRule: 'Standard FEFO Pool (>60d)',
	},
];

export const expiryAlertBuckets = [
	{
		level: 'Expired',
		rule: 'Past expiry date',
		behavior: 'Automatically quarantined and blocked on both UI and server dispensing APIs.',
	},
	{
		level: 'Critical',
		rule: 'Within 30 days',
		behavior: 'Highlighted at top of FEFO dispense queue and surfaced in daily dashboard alerts.',
	},
	{
		level: 'Upcoming',
		rule: 'Within 60 days',
		behavior: 'Flagged for proactive stock rotation or supplier return review.',
	},
	{
		level: 'Safe',
		rule: 'More than 60 days',
		behavior: 'Dispensed sequentially after earlier-expiring valid batches.',
	},
];

export const accommodationCoreFeatures = [
	'Room Management',
	'Bed Management',
	'Room Allocation',
	'Admission and Discharge',
	'Occupancy Tracking',
	'Accommodation Billing',
	'Housekeeping Status',
	'Patient Transfer',
	'Attendant Accommodation',
];

export const accommodationAdvancedFeatures = [
	'Multiple Building Management',
	'Floor Management',
	'ICU and General Ward Allocation',
	'Room Reservations',
	'Staff Accommodation Management',
];

export const orviaAiFeatures = [
	'Patient Record Summaries',
	'Clinical Documentation Assistance',
	'Medical Note Drafting',
	'Prescription Drafting Assistance',
	'Patient History Summaries',
	'Workflow Assistance',
	'Hospital Data Insights',
];

export const hospitalPlans = [
	{
		id: 'hospital-standard',
		name: 'Hospital Standard',
		target: 'Small and medium-sized hospitals',
		ctaLabel: 'Contact Sales',
		badge: 'CORE HOSPITAL SUITE',
		highlighted: false,
		features: [
			'Patient Registration',
			'Patient Management',
			'Doctor Management',
			'Receptionist Panel',
			'Appointment Management',
			'Electronic Medical Records',
			'Digital Prescriptions',
			'Basic Billing',
			'Patient Portal',
			'Basic Reports and Analytics',
			'User and Role Management',
		],
		addons: ['Pharmacy Management', 'Hospital Accommodation Management'],
	},
	{
		id: 'hospital-enterprise',
		name: 'Hospital Enterprise',
		target: 'Large and multi-speciality hospitals',
		ctaLabel: 'Request a Quote',
		badge: 'MULTI-BRANCH + ORVIA AI',
		highlighted: true,
		features: [
			'Everything in Hospital Standard',
			'Multi-Branch Management',
			'Advanced Department Management',
			'Advanced Roles and Permissions',
			'Advanced Analytics',
			'ORVIA AI',
			'Teleconsultation',
			'Automated Reminders',
			'Advanced Billing and Financial Reports',
			'Pharmacy Management',
			'Accommodation Management',
			'Custom API Integrations',
			'Priority Technical Support',
		],
		addons: [],
	},
];

export const securityArchitectureItems = [
	{
		title: 'Secure Authentication',
		description: 'Salted cryptographic password hashing (scrypt) and verified server-side session tokens protect all staff logins.',
	},
	{
		title: 'Role-Based Access Control',
		description: 'Granular role and permission assignments separate administrators, doctors, receptionists, and pharmacy staff.',
	},
	{
		title: 'Hospital-Wise Data Isolation',
		description: 'Every clinical, pharmacy, billing, and bed record enforces server-verified hospital_id and branch_id boundaries.',
	},
	{
		title: 'Audit Logs',
		description: 'Medical record updates, FEFO dispensing, bed allocations, and billing events record immutable audit trails.',
	},
	{
		title: 'Controlled Patient Record Access',
		description: 'Public portal forms remain logically separated from hospital patient EMR charts and confidential records.',
	},
	{
		title: 'Secure Database Architecture',
		description: 'Relational MySQL 8 schema with foreign-key integrity, database transactions, and scrubbed error logs.',
	},
];
