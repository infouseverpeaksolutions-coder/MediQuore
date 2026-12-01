/**
 * mailer.server.ts — Nodemailer-based transactional lead alert service.
 *
 * Sends website leads (demo requests, contact messages, plan checkouts,
 * appointment requests) directly to the footer contact email (`SITE.email`,
 * currently `mediquore@gmail.com`), overridable via `NOTIFY_EMAIL`.
 *
 * Supported SMTP configurations (checked in order):
 *   1. Generic SMTP: `SMTP_HOST`, `SMTP_PORT` (default 465), `SMTP_USER`, `SMTP_PASS`, optional `SMTP_FROM`
 *   2. Gmail SMTP:   `GMAIL_USER` (defaults to `SITE.email`), `GMAIL_APP_PASS` (16-char Google App Password)
 */

import nodemailer, { type Transporter } from 'nodemailer';
import { SITE } from '@/constants/site';
import logger from '@/lib/logger.server';

let _transporter: Transporter | null = null;
let _warnedUnconfigured = false;

const SMTP_POOL_OPTIONS = {
	pool: true,
	maxConnections: 5,
	maxMessages: 100,
	connectionTimeout: 10_000,
	greetingTimeout: 10_000,
	socketTimeout: 15_000,
};

interface MailConfig {
	transporter: Transporter;
	fromAddress: string;
}

let _cachedConfig: MailConfig | null = null;

function sanitizeHeader(value: string): string {
	return value.replaceAll(/[\r\n\0]+/g, ' ').trim();
}

export function closeMailer(): void {
	if (_transporter) {
		_transporter.close();
		_transporter = null;
		_cachedConfig = null;
	}
}

function getMailConfig(): MailConfig | null {
	if (_cachedConfig && _transporter) {
		return _cachedConfig;
	}

	const smtpHost = process.env.SMTP_HOST?.trim();
	const smtpUser = process.env.SMTP_USER?.trim();
	const smtpPass = process.env.SMTP_PASS?.trim();

	if (smtpHost && smtpUser && smtpPass) {
		const port = Number(process.env.SMTP_PORT?.trim() || '465');
		const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE.trim() === 'true' : port === 465;
		const fromAddress = process.env.SMTP_FROM?.trim() || smtpUser;

		_transporter = nodemailer.createTransport({
			...SMTP_POOL_OPTIONS,
			host: smtpHost,
			port,
			secure,
			auth: { user: smtpUser, pass: smtpPass },
		});
		_cachedConfig = { transporter: _transporter, fromAddress };
		return _cachedConfig;
	}

	const gmailUser = process.env.GMAIL_USER?.trim() || SITE.email;
	const gmailAppPass = process.env.GMAIL_APP_PASS?.trim();

	if (gmailUser && gmailAppPass) {
		_transporter = nodemailer.createTransport({
			...SMTP_POOL_OPTIONS,
			service: 'gmail',
			auth: { user: gmailUser, pass: gmailAppPass },
		});
		_cachedConfig = { transporter: _transporter, fromAddress: gmailUser };
		return _cachedConfig;
	}

	if (!_warnedUnconfigured) {
		_warnedUnconfigured = true;
		logger.warn(
			'[mailer] Email transport not configured (set GMAIL_APP_PASS or SMTP_HOST/SMTP_USER/SMTP_PASS) — lead email alerts skipped.',
		);
	}
	return null;
}

function getNotifyRecipients(): string {
	return process.env.NOTIFY_EMAIL?.trim() || SITE.email;
}

function escapeHtml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

async function sendMail(options: {
	subject: string;
	html: string;
	replyTo?: string | null;
}): Promise<void> {
	const config = getMailConfig();
	if (!config) return;

	const to = getNotifyRecipients();
	const safeSubject = sanitizeHeader(options.subject);
	const safeReplyTo = options.replyTo ? sanitizeHeader(options.replyTo) : undefined;

	try {
		await config.transporter.sendMail({
			from: `MediQuore Leads <${config.fromAddress}>`,
			to,
			replyTo: safeReplyTo || undefined,
			subject: safeSubject,
			html: options.html,
		});
		logger.info(`[mailer] Lead email sent — "${safeSubject}" -> ${to}`);
	} catch (err) {
		// Log failure without crashing or revealing secrets; the lead is already saved in MySQL.
		logger.error('[mailer] Failed to send lead email', err);
	}
}

function wrapHtml(title: string, badge: string, body: string): string {
	return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f7f6;font-family:'Segoe UI',Arial,sans-serif;color:#1a2b2e;">
<div style="max-width:600px;margin:28px auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2ebe8;">
  <div style="background:#0a7c5c;padding:20px 28px;">
    <span style="color:#ffffff;font-size:19px;font-weight:700;letter-spacing:-0.2px;">MediQuore</span>
    <span style="float:right;background:#e8f5f1;color:#0a7c5c;border-radius:6px;padding:3px 10px;font-size:12px;font-weight:600;">${escapeHtml(badge)}</span>
  </div>
  <div style="padding:26px 28px;">${body}</div>
  <div style="background:#f4f7f6;padding:14px 28px;font-size:11px;color:#6b7c80;border-top:1px solid #e8eded;">
    Automated lead alert from ${escapeHtml(SITE.domain)} · Stored in MySQL &amp; sent to ${escapeHtml(getNotifyRecipients())}.
  </div>
</div>
</body>
</html>`;
}

function row(label: string, value: string | null | undefined): string {
	if (!value) return '';
	return `<tr>
  <td style="padding:7px 12px 7px 0;font-size:13px;color:#6b7c80;font-weight:500;vertical-align:top;width:140px;">${escapeHtml(label)}</td>
  <td style="padding:7px 0;font-size:13px;color:#1a2b2e;font-weight:600;word-break:break-word;">${escapeHtml(value)}</td>
</tr>`;
}

export async function sendDemoRequestEmail(params: {
	leadId: string;
	doctorName: string;
	mobile: string;
	email?: string | null;
	clinicName?: string | null;
	city?: string | null;
	specialty?: string | null;
	timeWindow?: string | null;
	sourcePath?: string | null;
}): Promise<void> {
	const body = `
    <h2 style="margin:0 0 8px;font-size:17px;color:#0a7c5c;">New Demo Request</h2>
    <p style="margin:0 0 18px;font-size:13px;color:#4a5c60;">
      A doctor or clinic submitted a demo walkthrough request. Callback SLA: <strong>2–4 business hours</strong>.
    </p>
    <table style="width:100%;border-collapse:collapse;">
      ${row('Doctor / Name', params.doctorName)}
      ${row('Mobile / WhatsApp', params.mobile)}
      ${row('Email', params.email)}
      ${row('Clinic / Hospital', params.clinicName)}
      ${row('City', params.city)}
      ${row('Specialty', params.specialty)}
      ${row('Preferred Time', params.timeWindow)}
      ${row('Submitted From', params.sourcePath)}
    </table>
    <div style="margin-top:18px;background:#f4f7f6;border-radius:8px;padding:11px 14px;font-size:12px;color:#6b7c80;">
      Reference ID: <strong style="color:#0a7c5c;">${escapeHtml(params.leadId)}</strong>
    </div>
  `;

	await sendMail({
		subject: `New Demo Request — ${params.doctorName} (${params.leadId})`,
		html: wrapHtml('New Demo Request', 'Demo Lead', body),
		replyTo: params.email,
	});
}

export async function sendContactEmail(params: {
	ticketId: string;
	name: string;
	email: string;
	topic: string;
	message: string;
}): Promise<void> {
	const formattedMessage = escapeHtml(params.message).replace(/\n/g, '<br/>');
	const body = `
    <h2 style="margin:0 0 8px;font-size:17px;color:#0a7c5c;">New Contact Form Enquiry</h2>
    <p style="margin:0 0 18px;font-size:13px;color:#4a5c60;">
      A visitor submitted a message via the ${escapeHtml(SITE.domain)} contact page.
    </p>
    <table style="width:100%;border-collapse:collapse;">
      ${row('Name', params.name)}
      ${row('Email', params.email)}
      ${row('Topic', params.topic)}
    </table>
    <div style="margin-top:14px;background:#f4f7f6;border-radius:8px;padding:12px 14px;font-size:13px;color:#1a2b2e;line-height:1.6;">
      ${formattedMessage}
    </div>
    <div style="margin-top:16px;background:#f4f7f6;border-radius:8px;padding:11px 14px;font-size:12px;color:#6b7c80;">
      Ticket ID: <strong style="color:#0a7c5c;">${escapeHtml(params.ticketId)}</strong>
    </div>
  `;

	await sendMail({
		subject: `Contact Enquiry — ${params.topic} (${params.ticketId})`,
		html: wrapHtml('New Contact Enquiry', 'Support Lead', body),
		replyTo: params.email,
	});
}

export async function sendPlanCheckoutEmail(params: {
	paymentRef: string;
	planName: string;
	billingCycle: string;
	gateway: string;
	totalAmountInr: number;
	doctorName: string;
	clinicName: string;
	mobile: string;
	email: string;
}): Promise<void> {
	const body = `
    <h2 style="margin:0 0 8px;font-size:17px;color:#0a7c5c;">New Plan Checkout Initiated</h2>
    <p style="margin:0 0 18px;font-size:13px;color:#4a5c60;">
      A clinic initiated a subscription checkout. Phase-1 manual credential handover SLA: <strong>2–4 business hours</strong>.
    </p>
    <table style="width:100%;border-collapse:collapse;">
      ${row('Doctor Name', params.doctorName)}
      ${row('Clinic Name', params.clinicName)}
      ${row('Mobile / WhatsApp', params.mobile)}
      ${row('Email', params.email)}
      ${row('Plan', `${params.planName} (${params.billingCycle})`)}
      ${row('Gateway', params.gateway)}
      ${row('Total (incl. GST)', `INR ${params.totalAmountInr}`)}
    </table>
    <div style="margin-top:18px;background:#f4f7f6;border-radius:8px;padding:11px 14px;font-size:12px;color:#6b7c80;">
      Payment Ref: <strong style="color:#0a7c5c;">${escapeHtml(params.paymentRef)}</strong>
    </div>
  `;

	await sendMail({
		subject: `Plan Checkout — ${params.doctorName} (${params.paymentRef})`,
		html: wrapHtml('Plan Checkout Lead', 'Checkout Lead', body),
		replyTo: params.email,
	});
}

export async function sendAppointmentRequestEmail(params: {
	requestCode: string;
	patientName: string;
	patientMobile: string;
	patientEmail?: string | null;
	preferredMode: string;
	preferredDate?: string | null;
	preferredSlot?: string | null;
	doctorSlug?: string | null;
	notes?: string | null;
}): Promise<void> {
	const body = `
    <h2 style="margin:0 0 8px;font-size:17px;color:#0a7c5c;">New Public Appointment Request</h2>
    <table style="width:100%;border-collapse:collapse;">
      ${row('Patient Name', params.patientName)}
      ${row('Mobile', params.patientMobile)}
      ${row('Email', params.patientEmail)}
      ${row('Mode', params.preferredMode)}
      ${row('Doctor', params.doctorSlug || 'General')}
      ${row('Preferred Date', params.preferredDate)}
      ${row('Preferred Slot', params.preferredSlot)}
      ${row('Notes', params.notes)}
    </table>
    <div style="margin-top:18px;background:#f4f7f6;border-radius:8px;padding:11px 14px;font-size:12px;color:#6b7c80;">
      Request Code: <strong style="color:#0a7c5c;">${escapeHtml(params.requestCode)}</strong>
    </div>
  `;

	await sendMail({
		subject: `Appointment Request — ${params.patientName} (${params.requestCode})`,
		html: wrapHtml('Appointment Request', 'Booking Lead', body),
		replyTo: params.patientEmail,
	});
}
