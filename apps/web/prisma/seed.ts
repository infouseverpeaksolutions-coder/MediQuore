import { PrismaClient } from '@prisma/client';
import { createHash, randomBytes, scryptSync } from 'node:crypto';

const prisma = new PrismaClient();

function hashSeedPassword(plain: string): string {
	const salt = randomBytes(16).toString('hex');
	const derived = scryptSync(plain, salt, 64).toString('hex');
	return `scrypt$${salt}$${derived}`;
}

async function seed() {
	console.log('[seed] Initializing MediQuore MySQL RBAC roles, permissions, and plan catalog...');

	const permissionDefs = [
		{ code: 'hospital.read', module: 'hospital', description: 'Read authorized hospital profile & departments' },
		{ code: 'hospital.manage', module: 'hospital', description: 'Manage hospital settings, branches & staff' },
		{ code: 'patient.read', module: 'clinical', description: 'View patient demographics & records' },
		{ code: 'patient.write', module: 'clinical', description: 'Register patients & edit clinical notes' },
		{ code: 'pharmacy.read', module: 'pharmacy', description: 'View medicine catalog & batch expiry' },
		{ code: 'pharmacy.dispense', module: 'pharmacy', description: 'Dispense non-expired batches via FEFO' },
		{ code: 'accommodation.manage', module: 'accommodation', description: 'Allocate rooms/beds and housekeeping' },
		{ code: 'billing.manage', module: 'billing', description: 'Create invoices and capture payments' },
		{ code: 'ops.handover', module: 'portal_ops', description: 'Verify Phase-1 checkouts and mark credentials delivered' },
	];

	for (const p of permissionDefs) {
		await prisma.permission.upsert({
			where: { code: p.code },
			update: { module: p.module, description: p.description },
			create: p,
		});
	}

	const roleDefs = [
		{ code: 'FOUNDER_OPS', name: 'Founder / Operations Admin', perms: permissionDefs.map((p) => p.code) },
		{ code: 'HOSPITAL_ADMIN', name: 'Hospital Administrator', perms: ['hospital.read', 'hospital.manage', 'patient.read', 'pharmacy.read', 'pharmacy.dispense', 'accommodation.manage', 'billing.manage'] },
		{ code: 'DOCTOR', name: 'Physician / Consultant', perms: ['hospital.read', 'patient.read', 'patient.write', 'pharmacy.read'] },
		{ code: 'PHARMACY_MANAGER', name: 'Pharmacist / Inventory', perms: ['hospital.read', 'pharmacy.read', 'pharmacy.dispense', 'billing.manage'] },
		{ code: 'RECEPTIONIST', name: 'Reception & Admissions', perms: ['hospital.read', 'patient.read', 'patient.write', 'accommodation.manage', 'billing.manage'] },
		{ code: 'PORTAL_USER', name: 'Portal Onboarding Member', perms: [] },
	];

	for (const r of roleDefs) {
		const role = await prisma.role.upsert({
			where: { code: r.code },
			update: { name: r.name },
			create: { code: r.code, name: r.name, isSystem: true },
		});

		for (const permCode of r.perms) {
			const perm = await prisma.permission.findUnique({ where: { code: permCode } });
			if (perm) {
				await prisma.rolePermission.upsert({
					where: { roleId_permissionId: { roleId: role.id, permissionId: perm.id } },
					update: {},
					create: { roleId: role.id, permissionId: perm.id },
				});
			}
		}
	}

	const catalogPlans = [
		{
			slug: 'solo-starter',
			name: 'Starter Pack',
			scope: 'CLINIC_PORTAL',
			badge: null,
			tagline: 'Complete digital clinic foundation for individual doctors with zero commission.',
			monthlyInr: 1,
			annualInr: 1,
			creditsLabel: '250 WhatsApp / SMS alert credits / month',
			featuresJson: [
				'1 verified doctor workspace on md.mediquore.com',
				'Dedicated per-doctor database privacy isolation',
				'Fast outpatient EMR & specialty Rx templates',
				'Encrypted teleconsultation & billing summaries',
				'250 automated WhatsApp/SMS patient alert credits/mo',
				'Manual verification & onboarding within 2-4 business hours',
			],
		},
		{
			slug: 'ai-addon',
			name: 'Premium AI',
			scope: 'CLINIC_PORTAL',
			badge: 'AI POWERED',
			tagline: 'Full outpatient EMR suite unlocked with VITA AI ambient voice-to-prescription drafting and multi-language intelligence.',
			monthlyInr: 1499,
			annualInr: 14999,
			creditsLabel: 'Includes Starter Pack EMR + VITA AI & dosage translation',
			featuresJson: [
				'Everything in Starter Pack (1 doctor EMR, teleconsults & isolated DB)',
				'VITA AI ambient voice-to-prescription drafting',
				'Multi-language dosage instructions across 14+ Indian languages',
				'Automated medicine timing & follow-up reminder rules',
				'Clinician-in-the-loop review before every Rx signature',
				'Priority 2-hour manual credential provisioning & onboarding',
			],
		},
		{
			slug: 'hospital-standard',
			name: 'Hospital Standard',
			scope: 'HOSPITAL',
			badge: 'SMALL & MEDIUM HOSPITALS',
			tagline: 'Unified OPD, EMR, billing, and role-based workflows for growing hospitals.',
			monthlyInr: null,
			annualInr: null,
			creditsLabel: 'Contact Sales · Optional Pharmacy & Accommodation Add-ons',
			featuresJson: [
				'Patient Registration & Management',
				'Doctor & Receptionist Panels',
				'Appointment Management & EMR',
				'Digital Prescriptions & Basic Billing',
				'Patient Portal & Basic Analytics',
				'User and Role Management',
			],
		},
		{
			slug: 'hospital-enterprise',
			name: 'Hospital Enterprise',
			scope: 'HOSPITAL',
			badge: 'LARGE & MULTI-SPECIALITY',
			tagline: 'Multi-branch hospital ERP with Pharmacy FEFO, Accommodation, Custom APIs & ORVIA AI assistance.',
			monthlyInr: null,
			annualInr: null,
			creditsLabel: 'Request a Quote · Priority Technical Support',
			featuresJson: [
				'Everything in Hospital Standard',
				'Multi-Branch & Advanced Department Management',
				'ORVIA AI Clinician-Reviewed Assistance',
				'Pharmacy Management (FEFO & Expiry Tracking)',
				'Accommodation Management & Financial Reports',
				'Custom API Integrations & Priority Technical Support',
			],
		},
	];

	for (const plan of catalogPlans) {
		await prisma.subscriptionPlanCatalog.upsert({
			where: { slug: plan.slug },
			update: plan,
			create: plan,
		});
	}

	// Idempotent sample hospital & pharmacy batches for FEFO verification when SEED_DEMO_HOSPITAL=1
	if (process.env.SEED_DEMO_HOSPITAL === '1') {
		const hospital = await prisma.hospital.upsert({
			where: { code: 'MQ-IND-01' },
			update: {},
			create: {
				code: 'MQ-IND-01',
				name: 'MediQuore Reference Multispeciality Hospital',
				city: 'Indore',
				state: 'Madhya Pradesh',
				email: 'mediquore@gmail.com',
				phone: '74008 81232',
			},
		});

		const branch = await prisma.hospitalBranch.upsert({
			where: { hospitalId_code: { hospitalId: hospital.id, code: 'VIJAY-NAGAR' } },
			update: {},
			create: {
				hospitalId: hospital.id,
				code: 'VIJAY-NAGAR',
				name: 'Vijay Nagar Main Campus',
				address: 'Gravity Mall, 5th Floor, Vijay Nagar, Indore, Madhya Pradesh 452010',
				city: 'Indore',
				isMain: true,
			},
		});

		let supplier = await prisma.supplier.findFirst({
			where: { hospitalId: hospital.id, name: 'Malwa Pharma Distributors' },
		});
		if (!supplier) {
			supplier = await prisma.supplier.create({
				data: {
					hospitalId: hospital.id,
					name: 'Malwa Pharma Distributors',
					contactName: 'R. Verma',
					phone: '74008 81232',
				},
			});
		}

		const med = await prisma.medicine.upsert({
			where: { hospitalId_sku: { hospitalId: hospital.id, sku: 'AMOX-625' } },
			update: {},
			create: {
				hospitalId: hospital.id,
				sku: 'AMOX-625',
				barcode: '8901234500012',
				name: 'Amoxicillin + Clavulanate 625 mg',
				genericName: 'Amoxicillin / Clavulanic Acid',
				dosageForm: 'Tablet',
				strength: '625 mg',
				unitPriceInr: 22.5,
			},
		});

		const now = new Date();
		const addDays = (d: number) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + d));

		const demoBatches = [
			{ batchNumber: 'EXP-2401', mfg: addDays(-400), exp: addDays(-12), qty: 40, blocked: true },
			{ batchNumber: 'CRIT-2501', mfg: addDays(-180), exp: addDays(18), qty: 120, blocked: false },
			{ batchNumber: 'UP-2509', mfg: addDays(-120), exp: addDays(45), qty: 240, blocked: false },
			{ batchNumber: 'SAFE-2603', mfg: addDays(-30), exp: addDays(180), qty: 600, blocked: false },
		];

		for (const b of demoBatches) {
			await prisma.medicineBatch.upsert({
				where: { hospitalId_medicineId_batchNumber: { hospitalId: hospital.id, medicineId: med.id, batchNumber: b.batchNumber } },
				update: {},
				create: {
					hospitalId: hospital.id,
					branchId: branch.id,
					medicineId: med.id,
					supplierId: supplier.id,
					batchNumber: b.batchNumber,
					manufacturingDate: b.mfg,
					expiryDate: b.exp,
					purchaseDate: addDays(-25),
					availableQuantity: b.qty,
					unitCostInr: 14.0,
					unitSellInr: 22.5,
					isBlocked: b.blocked,
				},
			});
		}

		// Optional seed admin password if ADMIN_SEED_PASSWORD provided
		const adminPass = process.env.ADMIN_SEED_PASSWORD || `MqSeed-${createHash('sha256').update(randomBytes(8)).digest('hex').slice(0, 10)}`;
		const adminUser = await prisma.user.upsert({
			where: { email: 'admin@mediquore.local' },
			update: {},
			create: {
				email: 'admin@mediquore.local',
				name: 'Hospital Admin',
				passwordHash: hashSeedPassword(adminPass),
				verified: true,
				hospitalId: hospital.id,
				branchId: branch.id,
			},
		});

		const hospAdminRole = await prisma.role.findUnique({ where: { code: 'HOSPITAL_ADMIN' } });
		if (hospAdminRole) {
			await prisma.userRole.upsert({
				where: { userId_roleId_hospitalId: { userId: adminUser.id, roleId: hospAdminRole.id, hospitalId: hospital.id } },
				update: {},
				create: { userId: adminUser.id, roleId: hospAdminRole.id, hospitalId: hospital.id, branchId: branch.id },
			});
		}
	}

	console.log('[seed] Completed successfully.');
}

seed()
	.catch((err) => {
		console.error('[seed] Failed:', err);
		process.exitCode = 1;
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
