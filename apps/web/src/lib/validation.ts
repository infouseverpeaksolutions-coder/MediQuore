const MOBILE_REGEX = /^(?:\+91)?[6-9]\d{9}$/;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeIndianMobile(value: string): string {
	return value.trim().replaceAll(/[\s-]+/g, '');
}

export function isValidIndianMobile(value: string): boolean {
	return MOBILE_REGEX.test(normalizeIndianMobile(value));
}

export function isValidEmail(value: string): boolean {
	const trimmed = value.trim();
	return trimmed.length <= 254 && EMAIL_REGEX.test(trimmed);
}

export function formatInr(amount: number): string {
	if (!Number.isFinite(amount)) {
		return '₹0';
	}
	return `₹${amount.toLocaleString('en-IN')}`;
}

export function calculateGstBreakup(baseAmountInr: number): {
	baseAmountInr: number;
	gstAmountInr: number;
	totalAmountInr: number;
} {
	const safeBase = Number.isFinite(baseAmountInr) && baseAmountInr > 0 ? baseAmountInr : 0;
	const gstAmountInr = Math.round(safeBase * 0.18);
	return {
		baseAmountInr: safeBase,
		gstAmountInr,
		totalAmountInr: safeBase + gstAmountInr,
	};
}
