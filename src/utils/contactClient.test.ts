import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isKnownStaticHost,
  sanitizeFormspreeEndpoint,
  submitContactForm,
} from './contactClient.ts';

test('submitContactForm validates required fields before network call', async () => {
  let called = false;
  const fetchFn = (async () => {
    called = true;
    return new Response('{}', { status: 200 });
  }) as typeof fetch;

  const badName = await submitContactForm(
    { name: 'A', email: 'alex@example.com', subject: '', message: 'Hello world', website: '' },
    { config: {}, fetchFn },
  );
  assert.equal(badName.ok, false);
  assert.equal(called, false);

  const badEmail = await submitContactForm(
    { name: 'Alex', email: 'not-valid', subject: '', message: 'Hello world', website: '' },
    { config: {}, fetchFn },
  );
  assert.equal(badEmail.ok, false);
  assert.equal(called, false);

  const shortMsg = await submitContactForm(
    { name: 'Alex', email: 'alex@example.com', subject: '', message: 'Hi', website: '' },
    { config: {}, fetchFn },
  );
  assert.equal(shortMsg.ok, false);
  assert.equal(called, false);
});

test('submitContactForm sends via /api/contact on dynamic hosts', async () => {
  let requestedUrl = '';
  const result = await submitContactForm(
    {
      name: 'Sudip Visitor',
      email: 'visitor@example.com',
      subject: 'Design Collaboration',
      message: 'Would love to collaborate on a branding project.',
      website: '',
    },
    {
      config: { hostname: 'localhost' },
      fetchFn: (async (url) => {
        requestedUrl = String(url);
        return new Response(JSON.stringify({ ok: true, message: 'Message sent!' }), {
          status: 200,
        });
      }) as typeof fetch,
    },
  );

  assert.equal(requestedUrl, '/api/contact');
  assert.equal(result.ok, true);
  assert.equal(result.transport, 'api');
});

test('submitContactForm routes directly to Web3Forms on github.io when configured', async () => {
  let requestedUrl = '';
  let sentBody: Record<string, unknown> = {};

  const result = await submitContactForm(
    {
      name: 'Maya',
      email: 'maya@example.com',
      subject: 'Project Inquiry',
      message: 'Loved the poster showcase, let us work together!',
      website: '',
    },
    {
      config: {
        hostname: 'sudeprijaloffical.github.io',
        web3FormsKey: 'w3f_public_key_123',
      },
      fetchFn: (async (url, init) => {
        requestedUrl = String(url);
        sentBody = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>;
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      }) as typeof fetch,
    },
  );

  assert.equal(isKnownStaticHost('sudeprijaloffical.github.io'), true);
  assert.equal(requestedUrl, 'https://api.web3forms.com/submit');
  assert.equal(sentBody.access_key, 'w3f_public_key_123');
  assert.equal(result.ok, true);
  assert.equal(result.transport, 'web3forms');
  assert.equal(JSON.stringify(result).includes('sudeepper'), false);
});

test('submitContactForm falls back from 503 MAIL_NOT_CONFIGURED to Formspree when configured', async () => {
  const calls: string[] = [];
  const result = await submitContactForm(
    {
      name: 'Sam',
      email: 'sam@acme.org',
      subject: 'Security Inquiry',
      message: 'Interested in discussing web security.',
      website: '',
    },
    {
      config: {
        hostname: 'ais-dev-demo.run.app',
        formspreeEndpoint: 'https://formspree.io/f/abcd1234',
      },
      fetchFn: (async (url) => {
        calls.push(String(url));
        if (String(url) === '/api/contact') {
          return new Response(
            JSON.stringify({ ok: false, code: 'MAIL_NOT_CONFIGURED', error: 'Needs secret' }),
            { status: 503 },
          );
        }
        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      }) as typeof fetch,
    },
  );

  assert.deepEqual(calls, ['/api/contact', 'https://formspree.io/f/abcd1234']);
  assert.equal(result.ok, true);
  assert.equal(result.transport, 'formspree');
});

test('submitContactForm uses VITE_CONTACT_API_URL on GitHub Pages when remote backend URL is provided', async () => {
  let requestedUrl = '';
  const result = await submitContactForm(
    {
      name: 'Riya',
      email: 'riya@example.com',
      subject: 'Hello',
      message: 'Reaching out from the static GitHub Pages site.',
      website: '',
    },
    {
      config: {
        hostname: 'sudeprijaloffical.github.io',
        contactApiUrl: 'https://portfolio-api.example.com/',
      },
      fetchFn: (async (url) => {
        requestedUrl = String(url);
        return new Response(JSON.stringify({ ok: true, message: 'Message sent!' }), {
          status: 200,
        });
      }) as typeof fetch,
    },
  );

  assert.equal(requestedUrl, 'https://portfolio-api.example.com/api/contact');
  assert.equal(result.ok, true);
  assert.equal(result.transport, 'api');
});

test('sanitizeFormspreeEndpoint rejects non-formspree or insecure URLs', () => {
  assert.equal(sanitizeFormspreeEndpoint('http://formspree.io/f/abc'), null);
  assert.equal(sanitizeFormspreeEndpoint('https://evil.example/f/abc'), null);
  assert.equal(
    sanitizeFormspreeEndpoint('https://formspree.io/f/xyz123'),
    'https://formspree.io/f/xyz123',
  );
});

test('submitContactForm defaults to the configured Web3Forms public key and short-circuits bots', async () => {
  let called = false;
  const botResult = await submitContactForm(
    { name: 'Bot', email: 'bot@example.com', subject: '', message: 'Spam link', website: 'http://spam' },
    {
      fetchFn: (async () => {
        called = true;
        return new Response('{}', { status: 200 });
      }) as typeof fetch,
    },
  );
  assert.equal(botResult.ok, true);
  assert.equal(called, false);

  let sentAccessKey = '';
  const liveResult = await submitContactForm(
    {
      name: 'Kiran',
      email: 'kiran@example.com',
      subject: 'UI Design',
      message: 'Would love to collaborate on a visual campaign.',
      website: '',
    },
    {
      fetchFn: (async (url, init) => {
        if (String(url) === '/api/contact') {
          return new Response(
            JSON.stringify({ ok: false, code: 'MAIL_NOT_CONFIGURED' }),
            { status: 503 },
          );
        }
        const body = JSON.parse(String(init?.body ?? '{}')) as { access_key?: string };
        sentAccessKey = body.access_key ?? '';
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      }) as typeof fetch,
    },
  );
  assert.equal(liveResult.ok, true);
  assert.equal(liveResult.transport, 'web3forms');
  assert.equal(sentAccessKey, '3b052f50-9347-426c-9b07-88f0e7005055');
});

test('submitContactForm falls back to Web3Forms when /api/contact returns 502 DELIVERY_FAILED', async () => {
  const calls: string[] = [];
  const result = await submitContactForm(
    {
      name: 'Nadia',
      email: 'nadia@studio.dev',
      subject: 'Motion Work',
      message: 'Following up after Resend rejection on server.',
      website: '',
    },
    {
      config: {
        hostname: 'ais-dev-demo.run.app',
        web3FormsKey: '3b052f50-9347-426c-9b07-88f0e7005055',
      },
      fetchFn: (async (url) => {
        calls.push(String(url));
        if (String(url) === '/api/contact') {
          return new Response(
            JSON.stringify({
              ok: false,
              code: 'DELIVERY_FAILED',
              error: 'Email provider rejected the request. Please verify RESEND_API_KEY and try again.',
            }),
            { status: 502 },
          );
        }
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      }) as typeof fetch,
    },
  );

  assert.deepEqual(calls, ['/api/contact', 'https://api.web3forms.com/submit']);
  assert.equal(result.ok, true);
  assert.equal(result.transport, 'web3forms');
});

test('submitContactForm invokes static fallback once and preserves server message if static relay throws', async () => {
  const calls: string[] = [];
  const result = await submitContactForm(
    {
      name: 'Nadia',
      email: 'nadia@studio.dev',
      subject: 'Motion Work',
      message: 'Checking single fallback behavior when relay throws CORS error.',
      website: '',
    },
    {
      config: {
        hostname: 'localhost',
        web3FormsKey: '3b052f50-9347-426c-9b07-88f0e7005055',
      },
      fetchFn: (async (url) => {
        calls.push(String(url));
        if (String(url) === '/api/contact') {
          return new Response(
            JSON.stringify({
              ok: false,
              code: 'DELIVERY_FAILED',
              error: 'Unable to reach mail server right now.',
            }),
            { status: 502 },
          );
        }
        throw new TypeError('Failed to fetch');
      }) as typeof fetch,
    },
  );

  assert.deepEqual(calls, ['/api/contact', 'https://api.web3forms.com/submit']);
  assert.equal(result.ok, false);
  assert.equal(result.message, 'Unable to reach mail server right now.');
});
