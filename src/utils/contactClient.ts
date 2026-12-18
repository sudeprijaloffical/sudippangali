export interface ContactFormInput {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string;
}

export interface ContactClientConfig {
  contactApiUrl?: string;
  web3FormsKey?: string;
  formspreeEndpoint?: string;
  formsubmitToken?: string;
  hostname?: string;
}

export interface ContactSubmitResult {
  ok: boolean;
  message: string;
  transport?: 'api' | 'web3forms' | 'formspree' | 'formsubmit';
}

export interface ContactSubmitDeps {
  config?: ContactClientConfig;
  fetchFn?: typeof fetch;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const DEFAULT_WEB3FORMS_ACCESS_KEY = '3b052f50-9347-426c-9b07-88f0e7005055';

function readViteConfig(): ContactClientConfig {
  const env = ((import.meta as { env?: Record<string, string | undefined> }).env ?? {});
  return {
    contactApiUrl: env.VITE_CONTACT_API_URL,
    web3FormsKey: env.VITE_WEB3FORMS_ACCESS_KEY || DEFAULT_WEB3FORMS_ACCESS_KEY,
    formspreeEndpoint: env.VITE_FORMSPREE_ENDPOINT,
    formsubmitToken: env.VITE_FORMSUBMIT_TOKEN,
    hostname: typeof window !== 'undefined' ? window.location.hostname : '',
  };
}

export function isKnownStaticHost(hostname?: string): boolean {
  const host = (hostname ?? '').trim().toLowerCase();
  if (!host) return false;
  return (
    host.endsWith('.github.io') ||
    host.endsWith('.pages.dev') ||
    host.endsWith('.netlify.app') ||
    host.endsWith('.vercel.app')
  );
}

export function normalizeSafeHttpsUrl(raw?: string): string | null {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString().replace(/\/+$/, '');
  } catch {
    return null;
  }
}

export function sanitizeFormspreeEndpoint(raw?: string): string | null {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' || parsed.hostname !== 'formspree.io') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

async function submitViaStaticProvider(
  input: ContactFormInput,
  config: ContactClientConfig,
  fetchFn: typeof fetch,
): Promise<ContactSubmitResult | null> {
  const web3Key = (config.web3FormsKey ?? '').trim();
  if (web3Key) {
    const res = await fetchFn('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: web3Key,
        from_name: 'Sudip Pangali Portfolio',
        name: input.name,
        email: input.email,
        replyto: input.email,
        subject: input.subject || 'Portfolio Inquiry',
        message: input.message,
      }),
    });
    const payload = (await res.json().catch(() => ({}))) as {
      success?: boolean;
      message?: string;
    };
    if (res.ok && payload.success) {
      return {
        ok: true,
        transport: 'web3forms',
        message: 'Message sent! Thank you for reaching out.',
      };
    }
    return {
      ok: false,
      transport: 'web3forms',
      message: payload.message || 'Could not deliver via Web3Forms. Please check the access key.',
    };
  }

  const formspreeUrl = sanitizeFormspreeEndpoint(config.formspreeEndpoint);
  if (formspreeUrl) {
    const res = await fetchFn(formspreeUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        name: input.name,
        email: input.email,
        _replyto: input.email,
        _subject: input.subject || 'Portfolio Inquiry',
        message: input.message,
        _gotcha: input.website,
      }),
    });
    const payload = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      error?: string;
    };
    if (res.ok) {
      return {
        ok: true,
        transport: 'formspree',
        message: 'Message sent! Thank you for reaching out.',
      };
    }
    return {
      ok: false,
      transport: 'formspree',
      message: payload.error || 'Could not deliver via Formspree. Please check the endpoint.',
    };
  }

  const formsubmitToken = (config.formsubmitToken ?? '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
  if (formsubmitToken) {
    const res = await fetchFn(`https://formsubmit.co/ajax/${formsubmitToken}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        name: input.name,
        email: input.email,
        _subject: input.subject || 'Portfolio Inquiry',
        message: input.message,
        _honey: input.website,
      }),
    });
    const payload = (await res.json().catch(() => ({}))) as {
      success?: string | boolean;
      message?: string;
    };
    const isSuccess = payload.success === true || payload.success === 'true';
    if (res.ok && isSuccess) {
      return {
        ok: true,
        transport: 'formsubmit',
        message: 'Message sent! Thank you for reaching out.',
      };
    }
    return {
      ok: false,
      transport: 'formsubmit',
      message: payload.message || 'Could not deliver via FormSubmit right now.',
    };
  }

  return null;
}

export async function submitContactForm(
  rawInput: ContactFormInput,
  deps: ContactSubmitDeps = {},
): Promise<ContactSubmitResult> {
  const input: ContactFormInput = {
    name: rawInput.name.trim(),
    email: rawInput.email.trim(),
    subject: rawInput.subject.trim(),
    message: rawInput.message.trim(),
    website: rawInput.website,
  };

  if (input.website.trim().length > 0) {
    return { ok: true, message: 'Message received. Thank you for reaching out.' };
  }
  if (input.name.length < 2) {
    return { ok: false, message: 'Please enter your name.' };
  }
  if (!input.email || !EMAIL_PATTERN.test(input.email)) {
    return { ok: false, message: 'Please enter a valid email address so I can reply.' };
  }
  if (input.message.length < 5) {
    return { ok: false, message: 'Please write a brief message (at least 5 characters).' };
  }

  const config = deps.config ?? readViteConfig();
  const fetchFn = deps.fetchFn ?? fetch;

  const remoteApiBase = normalizeSafeHttpsUrl(config.contactApiUrl);
  const staticHost = isKnownStaticHost(config.hostname);

  // On static hosts without a remote backend URL, go straight to static relay if configured
  if (staticHost && !remoteApiBase) {
    try {
      const staticResult = await submitViaStaticProvider(input, config, fetchFn);
      if (staticResult) return staticResult;
    } catch {
      return {
        ok: false,
        message: 'Network error while sending your message. Please try again.',
      };
    }
    return {
      ok: false,
      message:
        'Static hosting has no mail server. Add VITE_WEB3FORMS_ACCESS_KEY (or VITE_FORMSPREE_ENDPOINT) to GitHub repository secrets.',
    };
  }

  const endpoint = remoteApiBase ? `${remoteApiBase}/api/contact` : '/api/contact';
  let attemptedStaticFallback = false;

  try {
    const response = await fetchFn(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(input),
    });

    const payload = (await response.json().catch(() => ({}))) as {
      ok?: boolean;
      message?: string;
      error?: string;
      code?: string;
    };

    if (response.ok && payload.ok) {
      return {
        ok: true,
        transport: 'api',
        message: payload.message || 'Message sent! Thank you for reaching out.',
      };
    }

    // Fall back to configured static provider (e.g. Web3Forms) when backend isn't present (404/405), lacks mail secrets (503), or mail provider rejects (502)
    if (
      response.status === 404 ||
      response.status === 405 ||
      response.status === 502 ||
      response.status === 503 ||
      payload.code === 'MAIL_NOT_CONFIGURED' ||
      payload.code === 'DELIVERY_FAILED'
    ) {
      attemptedStaticFallback = true;
      try {
        const staticResult = await submitViaStaticProvider(input, config, fetchFn);
        if (staticResult) return staticResult;
      } catch {
        return {
          ok: false,
          transport: 'api',
          message:
            payload.error ||
            payload.message ||
            'Unable to deliver your message right now. Please check mail settings or try again later.',
        };
      }

      if (response.status === 404 || response.status === 405) {
        return {
          ok: false,
          message:
            'No mail backend found on this host. Add VITE_WEB3FORMS_ACCESS_KEY (or VITE_FORMSPREE_ENDPOINT) for static hosting.',
        };
      }
    }

    return {
      ok: false,
      transport: 'api',
      message:
        payload.error ||
        payload.message ||
        'Could not send your message right now. Please try again.',
    };
  } catch {
    if (!attemptedStaticFallback) {
      try {
        const staticResult = await submitViaStaticProvider(input, config, fetchFn);
        if (staticResult) return staticResult;
      } catch {
        // Fall through to network error message
      }
    }
    return {
      ok: false,
      message: 'Network error while sending your message. Please try again.',
    };
  }
}
