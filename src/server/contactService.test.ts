import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createRateLimiter,
  escapeHtml,
  isAllowedOrigin,
  resolveRecipientEmail,
  sendContactInquiry,
  stripHeaderControlChars,
  validateContactPayload,
} from './contactService.ts';

test('resolveRecipientEmail defaults to private owner inbox and allows valid override', () => {
  assert.equal(resolveRecipientEmail({}), 'sudeepper@gmail.com');
  assert.equal(
    resolveRecipientEmail({ CONTACT_RECIPIENT_EMAIL: 'custom@example.com' }),
    'custom@example.com',
  );
  assert.equal(
    resolveRecipientEmail({ CONTACT_RECIPIENT_EMAIL: 'not-an-email' }),
    'sudeepper@gmail.com',
  );
});

test('isAllowedOrigin accepts preview/shared Cloud Run hosts while blocking third-party origins', () => {
  const devAppUrl = 'https://ais-dev-abc123.asia-southeast1.run.app';
  const sharedOrigin = 'https://ais-pre-abc123.asia-southeast1.run.app';

  assert.equal(isAllowedOrigin(devAppUrl, 'localhost:3000', devAppUrl), true);
  assert.equal(isAllowedOrigin(sharedOrigin, 'localhost:3000', devAppUrl), true);
  assert.equal(isAllowedOrigin('http://localhost:3000', 'localhost:3000', devAppUrl), true);
  assert.equal(isAllowedOrigin('https://evil.example.com', 'localhost:3000', devAppUrl), false);
});

test('validateContactPayload sanitizes header injection attempts and rejects invalid fields', () => {
  const badEmail = validateContactPayload({
    name: 'Alex',
    email: 'invalid-email',
    message: 'Hello there!',
  });
  assert.equal(badEmail.ok, false);

  const crlf = validateContactPayload({
    name: 'Alex\r\nBcc: evil@attacker.com',
    email: 'alex@example.com',
    subject: 'Hi\nCc: bad@attacker.com',
    message: 'Interested in collaborating on a security project.',
  });
  assert.equal(crlf.ok, true);
  if (crlf.ok) {
    assert.equal(crlf.data.name, 'Alex Bcc: evil@attacker.com');
    assert.equal(crlf.data.subject, 'Hi Cc: bad@attacker.com');
    assert.equal(crlf.data.isBotHoneypot, false);
  }
});

test('honeypot short-circuits bot submissions without leaking recipient info', async () => {
  const validated = validateContactPayload({
    name: 'Bot',
    email: 'bot@example.com',
    message: 'Buy crypto now',
    website: 'https://spam.example',
  });
  assert.equal(validated.ok, true);
  if (validated.ok) {
    assert.equal(validated.data.isBotHoneypot, true);
    const result = await sendContactInquiry(validated.data, { env: {} });
    assert.equal(result.ok, true);
    assert.equal(result.message.includes('sudeepper'), false);
  }
});

test('escapeHtml neutralizes HTML injection in email templates', () => {
  assert.equal(
    escapeHtml('<script>alert("xss")</script>'),
    '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;',
  );
  assert.equal(stripHeaderControlChars('a\r\nb\0c'), 'a b c');
});

test('sendContactInquiry returns 503 MAIL_NOT_CONFIGURED quickly when no mail secret is set', async () => {
  const validated = validateContactPayload({
    name: 'Maya',
    email: 'maya@studio.dev',
    subject: 'Security Audit Inquiry',
    message: 'Would love to collaborate on a front-end architecture project.',
  });
  assert.equal(validated.ok, true);
  if (!validated.ok) return;

  const result = await sendContactInquiry(validated.data, { env: {} });
  assert.equal(result.ok, false);
  assert.equal(result.statusCode, 503);
  assert.equal(result.code, 'MAIL_NOT_CONFIGURED');
  assert.equal(JSON.stringify(result).includes('sudeepper@gmail.com'), false);
});

test('sendContactInquiry delivers via SMTP transport and normalizes pasted Gmail app password spaces', async () => {
  let sentTo = '';
  let sentReplyTo = '';
  let authPass = '';
  const validated = validateContactPayload({
    name: 'Sam',
    email: 'sam@acme.org',
    subject: 'Project Inquiry',
    message: 'Let us connect about a design engineering role.',
  });
  assert.equal(validated.ok, true);
  if (!validated.ok) return;

  const result = await sendContactInquiry(validated.data, {
    env: { GMAIL_APP_PASSWORD: 'abcd efgh ijkl mnop' },
    createSmtpTransport: ((cfg: { auth?: { pass?: string } }) => {
      authPass = cfg.auth?.pass ?? '';
      return {
        async sendMail(options: { to?: string; replyTo?: string }) {
          sentTo = String(options.to ?? '');
          sentReplyTo = String(options.replyTo ?? '');
        },
      };
    }) as unknown as typeof import('nodemailer').default.createTransport,
  });

  assert.equal(authPass, 'abcdefghijklmnop');
  assert.equal(sentTo, 'sudeepper@gmail.com');
  assert.equal(sentReplyTo, '"Sam" <sam@acme.org>');
  assert.equal(result.ok, true);
  assert.equal(JSON.stringify(result).includes('sudeepper@gmail.com'), false);
});

test('sendContactInquiry delivers via Resend API when RESEND_API_KEY is configured', async () => {
  let capturedAuth = '';
  let capturedTo: string[] = [];
  const validated = validateContactPayload({
    name: 'Lee',
    email: 'lee@corp.io',
    subject: 'Hello',
    message: 'Interested in collaborating on a product build.',
  });
  assert.equal(validated.ok, true);
  if (!validated.ok) return;

  const result = await sendContactInquiry(validated.data, {
    env: { RESEND_API_KEY: 're_test_key' },
    fetchFn: (async (_url, init) => {
      capturedAuth = (init?.headers as Record<string, string>)?.Authorization ?? '';
      const body = JSON.parse(String(init?.body ?? '{}')) as { to?: string[] };
      capturedTo = body.to ?? [];
      return new Response(JSON.stringify({ id: 'email_123' }), { status: 200 });
    }) as typeof fetch,
  });

  assert.equal(capturedAuth, 'Bearer re_test_key');
  assert.deepEqual(capturedTo, ['sudeepper@gmail.com']);
  assert.equal(result.ok, true);
  assert.equal(JSON.stringify(result).includes('sudeepper@gmail.com'), false);
});

test('createRateLimiter throttles requests exceeding window limit', () => {
  const allow = createRateLimiter({ windowMs: 60_000, maxRequests: 2 });
  assert.equal(allow('1.2.3.4', 1000), true);
  assert.equal(allow('1.2.3.4', 2000), true);
  assert.equal(allow('1.2.3.4', 3000), false);
  assert.equal(allow('5.6.7.8', 3000), true);
  assert.equal(allow('1.2.3.4', 65_000), true);
});

test('isAllowedOrigin permits explicit ALLOWED_ORIGINS and rejects unlisted origins', () => {
  assert.equal(
    isAllowedOrigin(
      'https://sudeprijaloffical.github.io',
      'api.example.com',
      undefined,
      'https://sudeprijaloffical.github.io, https://other.example.com',
    ),
    true,
  );
  assert.equal(
    isAllowedOrigin(
      'https://attacker.example.com',
      'api.example.com',
      undefined,
      'https://sudeprijaloffical.github.io',
    ),
    false,
  );
});

test('sendContactInquiry falls back from port 465 to 587 when Gmail port 465 times out', async () => {
  const triedPorts: number[] = [];
  const validated = validateContactPayload({
    name: 'Sam',
    email: 'sam@acme.org',
    subject: 'Project Inquiry',
    message: 'Testing SMTP port fallback delivery.',
  });
  assert.equal(validated.ok, true);
  if (!validated.ok) return;

  const result = await sendContactInquiry(validated.data, {
    env: { GMAIL_APP_PASSWORD: 'abcd efgh ijkl mnop' },
    createSmtpTransport: ((cfg: { port?: number }) => {
      const port = cfg.port ?? 0;
      triedPorts.push(port);
      return {
        async sendMail() {
          if (port === 465) {
            const err = new Error('Connection timed out') as Error & { code?: string };
            err.code = 'ETIMEDOUT';
            throw err;
          }
        },
      };
    }) as unknown as typeof import('nodemailer').default.createTransport,
  });

  assert.deepEqual(triedPorts, [465, 587]);
  assert.equal(result.ok, true);
});

test('sendContactInquiry falls back to SMTP if Resend rejects and returns 502 if no SMTP is set', async () => {
  const validated = validateContactPayload({
    name: 'Sam',
    email: 'sam@acme.org',
    subject: 'Inquiry',
    message: 'Testing Resend rejection fallback handling.',
  });
  assert.equal(validated.ok, true);
  if (!validated.ok) return;

  const rejectFetch = (async () =>
    new Response(JSON.stringify({ message: 'API key is invalid' }), { status: 403 })) as typeof fetch;

  const res502 = await sendContactInquiry(validated.data, {
    env: { RESEND_API_KEY: 're_bad' },
    fetchFn: rejectFetch,
  });
  assert.equal(res502.ok, false);
  assert.equal(res502.statusCode, 502);
  assert.equal(res502.code, 'DELIVERY_FAILED');

  let smtpDelivered = false;
  const resSmtp = await sendContactInquiry(validated.data, {
    env: { RESEND_API_KEY: 're_bad', GMAIL_APP_PASSWORD: 'abcd efgh ijkl mnop' },
    fetchFn: rejectFetch,
    createSmtpTransport: (() => ({
      async sendMail() {
        smtpDelivered = true;
      },
    })) as unknown as typeof import('nodemailer').default.createTransport,
  });
  assert.equal(smtpDelivered, true);
  assert.equal(resSmtp.ok, true);
});
