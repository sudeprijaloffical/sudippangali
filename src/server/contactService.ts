import nodemailer from 'nodemailer';

const DEFAULT_RECIPIENT_EMAIL = 'sudeepper@gmail.com';
const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[^\s@<>()[\]\\,;:"']{2,}$/;

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  honeypot?: string;
}

export interface ValidatedContactInput {
  name: string;
  email: string;
  subject: string;
  message: string;
  isBotHoneypot: boolean;
}

export type ValidationResult =
  | { ok: true; data: ValidatedContactInput }
  | { ok: false; error: string };

export interface ContactDeliveryResult {
  ok: boolean;
  message: string;
  code?: 'MAIL_NOT_CONFIGURED' | 'DELIVERY_FAILED';
  statusCode: number;
}

export interface EmailEnvConfig {
  CONTACT_RECIPIENT_EMAIL?: string;
  RESEND_API_KEY?: string;
  GMAIL_USER?: string;
  GMAIL_APP_PASSWORD?: string;
  SMTP_HOST?: string;
  SMTP_PORT?: string;
  SMTP_USER?: string;
  SMTP_PASS?: string;
  SMTP_FROM?: string;
  APP_URL?: string;
  ALLOWED_ORIGINS?: string;
}

export interface ContactServiceDeps {
  env?: EmailEnvConfig;
  fetchFn?: typeof fetch;
  createSmtpTransport?: typeof nodemailer.createTransport;
}

export function stripHeaderControlChars(value: string): string {
  return value.replace(/[\r\n\0]+/g, ' ').trim();
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function resolveRecipientEmail(env: EmailEnvConfig = process.env): string {
  const configured = env.CONTACT_RECIPIENT_EMAIL?.trim();
  if (configured && EMAIL_PATTERN.test(configured)) {
    return configured;
  }
  return DEFAULT_RECIPIENT_EMAIL;
}

export function isAllowedOrigin(
  originHeader: string | undefined,
  expectedHost: string | undefined,
  appUrl: string | undefined,
  allowedOrigins?: string | undefined,
): boolean {
  if (!originHeader) return true;

  let originHost = '';
  let parsedOrigin = '';
  try {
    const url = new URL(originHeader);
    originHost = url.host.toLowerCase();
    parsedOrigin = url.origin.toLowerCase();
  } catch {
    return false;
  }

  const normalizedExpected = expectedHost?.split(',')[0]?.trim().toLowerCase() ?? '';
  if (normalizedExpected && originHost === normalizedExpected) {
    return true;
  }

  if (allowedOrigins) {
    const explicitList = allowedOrigins
      .split(',')
      .map((entry) => entry.trim().toLowerCase().replace(/\/+$/, ''))
      .filter(Boolean);
    if (explicitList.includes(parsedOrigin)) {
      return true;
    }
  }

  if (appUrl) {
    try {
      const appHost = new URL(appUrl.trim()).host.toLowerCase();
      if (originHost === appHost) {
        return true;
      }
      // Allow both AI Studio dev (ais-dev-*) and shared (ais-pre-*) hosts for the same service
      const stripTier = (h: string) => h.replace(/^ais-(?:dev|pre)-/, '');
      if (
        (appHost.startsWith('ais-dev-') || appHost.startsWith('ais-pre-')) &&
        (originHost.startsWith('ais-dev-') || originHost.startsWith('ais-pre-')) &&
        stripTier(appHost) === stripTier(originHost)
      ) {
        return true;
      }
    } catch {
      // Ignore malformed APP_URL
    }
  }

  const isLoopback = (h: string) =>
    h === 'localhost' ||
    h.startsWith('localhost:') ||
    h === '127.0.0.1' ||
    h.startsWith('127.0.0.1:') ||
    h === '[::1]' ||
    h.startsWith('[::1]:');
  if (isLoopback(originHost) && isLoopback(normalizedExpected)) {
    return true;
  }

  return false;
}

export function validateContactPayload(raw: unknown): ValidationResult {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Invalid request payload.' };
  }

  const record = raw as Record<string, unknown>;
  const honeypot = typeof record.website === 'string' ? record.website.trim() : '';
  if (honeypot.length > 0) {
    return {
      ok: true,
      data: {
        name: '',
        email: '',
        subject: '',
        message: '',
        isBotHoneypot: true,
      },
    };
  }

  const rawName = typeof record.name === 'string' ? stripHeaderControlChars(record.name) : '';
  const rawEmail = typeof record.email === 'string' ? stripHeaderControlChars(record.email) : '';
  const rawSubject =
    typeof record.subject === 'string' ? stripHeaderControlChars(record.subject) : '';
  const rawMessage =
    typeof record.message === 'string' ? record.message.replace(/\0/g, '').trim() : '';

  if (rawName.length < 2 || rawName.length > 100) {
    return { ok: false, error: 'Please enter your name (2 to 100 characters).' };
  }

  if (!rawEmail || rawEmail.length > 160 || !EMAIL_PATTERN.test(rawEmail)) {
    return { ok: false, error: 'Please enter a valid email address so I can reply.' };
  }

  const subject = rawSubject.length > 0 ? rawSubject.slice(0, 150) : 'Portfolio Inquiry';

  if (rawMessage.length < 5 || rawMessage.length > 4000) {
    return { ok: false, error: 'Please enter a message (at least 5 characters).' };
  }

  return {
    ok: true,
    data: {
      name: rawName,
      email: rawEmail,
      subject,
      message: rawMessage,
      isBotHoneypot: false,
    },
  };
}

export function createRateLimiter(options: { windowMs: number; maxRequests: number }) {
  const hits = new Map<string, number[]>();

  return function allowRequest(key: string, now = Date.now()): boolean {
    const cutoff = now - options.windowMs;
    const recent = (hits.get(key) ?? []).filter((ts) => ts > cutoff);
    if (recent.length >= options.maxRequests) {
      hits.set(key, recent);
      return false;
    }
    recent.push(now);
    hits.set(key, recent);

    if (hits.size > 500) {
      for (const [entryKey, timestamps] of hits.entries()) {
        if (timestamps.every((ts) => ts <= cutoff)) {
          hits.delete(entryKey);
        }
      }
    }
    return true;
  };
}

function buildHtmlEmail(input: ValidatedContactInput): string {
  return [
    '<div style="font-family: -apple-system, BlinkMacSystemFont, \'Segoe UI\', sans-serif; color: #171717; line-height: 1.6;">',
    `<h2 style="margin: 0 0 12px; color: #992B2E;">${escapeHtml(input.subject)}</h2>`,
    `<p style="margin: 0 0 6px;"><strong>From:</strong> ${escapeHtml(input.name)} &lt;${escapeHtml(input.email)}&gt;</p>`,
    '<hr style="border: 0; border-top: 1px solid #e5e5e7; margin: 14px 0;" />',
    `<p style="white-space: pre-wrap; margin: 0;">${escapeHtml(input.message)}</p>`,
    '</div>',
  ].join('');
}

function buildTextEmail(input: ValidatedContactInput): string {
  return `Subject: ${input.subject}\nFrom: ${input.name} <${input.email}>\n\n${input.message}`;
}

export async function sendContactInquiry(
  input: ValidatedContactInput,
  deps: ContactServiceDeps = {},
): Promise<ContactDeliveryResult> {
  if (input.isBotHoneypot) {
    return {
      ok: true,
      message: 'Message received. Thank you for reaching out.',
      statusCode: 200,
    };
  }

  const env = deps.env ?? process.env;
  const fetchImpl = deps.fetchFn ?? fetch;
  const createTransport = deps.createSmtpTransport ?? nodemailer.createTransport;
  const recipientEmail = resolveRecipientEmail(env);
  const fullSubject = `[Portfolio] ${input.subject} — ${input.name}`;

  // 1. Resend HTTP API when configured
  let resendRejectionMessage: string | null = null;
  const resendApiKey = env.RESEND_API_KEY?.trim();
  if (resendApiKey) {
    try {
      const res = await fetchImpl('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(8000),
        body: JSON.stringify({
          from: env.SMTP_FROM?.trim() || 'Portfolio Contact <onboarding@resend.dev>',
          to: [recipientEmail],
          reply_to: input.email,
          subject: fullSubject,
          text: buildTextEmail(input),
          html: buildHtmlEmail(input),
        }),
      });

      if (res.ok) {
        return {
          ok: true,
          message: 'Message sent! Thank you for reaching out.',
          statusCode: 200,
        };
      }

      const errorPayload = (await res.json().catch(() => ({}))) as { message?: string };
      resendRejectionMessage =
        errorPayload.message ||
        'Email provider rejected the request. Please verify RESEND_API_KEY and try again.';
    } catch {
      resendRejectionMessage = 'Unable to reach Resend email service right now.';
    }
  }

  // 2. Direct SMTP / Gmail App Password when configured
  const rawSmtpPass = env.SMTP_PASS?.trim() || env.GMAIL_APP_PASSWORD?.trim();
  const host = env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const smtpPass =
    rawSmtpPass && host === 'smtp.gmail.com' ? rawSmtpPass.replace(/\s+/g, '') : rawSmtpPass;
  const smtpUser =
    env.SMTP_USER?.trim() || env.GMAIL_USER?.trim() || (smtpPass ? recipientEmail : '');

  if (smtpUser && smtpPass) {
    const explicitPort = env.SMTP_PORT?.trim() ? Number(env.SMTP_PORT) : null;
    const portsToTry = explicitPort
      ? [explicitPort]
      : host === 'smtp.gmail.com'
        ? [465, 587]
        : [465];

    const mailPayload = {
      from: env.SMTP_FROM?.trim() || `"Portfolio Contact" <${smtpUser}>`,
      to: recipientEmail,
      replyTo: `"${input.name}" <${input.email}>`,
      subject: fullSubject,
      text: buildTextEmail(input),
      html: buildHtmlEmail(input),
    };

    let lastError: unknown = null;
    for (const port of portsToTry) {
      try {
        const transporter = createTransport({
          host,
          port,
          secure: port === 465,
          connectionTimeout: 6000,
          greetingTimeout: 6000,
          socketTimeout: 8000,
          auth: {
            user: smtpUser,
            pass: smtpPass,
          },
        });
        await transporter.sendMail(mailPayload);
        return {
          ok: true,
          message: 'Message sent! Thank you for reaching out.',
          statusCode: 200,
        };
      } catch (err) {
        lastError = err;
        const errCode = (err as { code?: string })?.code ?? '';
        // Do not retry different ports if credentials themselves were rejected
        if (errCode === 'EAUTH') {
          throw err;
        }
      }
    }

    throw lastError ?? new Error('SMTP delivery failed');
  }

  if (resendRejectionMessage) {
    return {
      ok: false,
      code: 'DELIVERY_FAILED',
      message: resendRejectionMessage,
      statusCode: 502,
    };
  }

  return {
    ok: false,
    code: 'MAIL_NOT_CONFIGURED',
    message:
      'Direct email delivery needs GMAIL_APP_PASSWORD (or RESEND_API_KEY) added in Settings -> Secrets.',
    statusCode: 503,
  };
}
