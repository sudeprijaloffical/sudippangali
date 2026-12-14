import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import dns from 'node:dns';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createRateLimiter,
  isAllowedOrigin,
  sendContactInquiry,
  validateContactPayload,
} from './src/server/contactService.ts';

// Avoid slow IPv6 connect fallbacks inside Cloud Run when dialing smtp.gmail.com / api.resend.com
dns.setDefaultResultOrder('ipv4first');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  const allowContactRequest = createRateLimiter({
    windowMs: 10 * 60_000,
    maxRequests: 8,
  });

  app.post('/api/contact', async (req: Request, res: Response) => {
    if (!req.is('application/json')) {
      res.status(415).json({ ok: false, error: 'Unsupported media type.' });
      return;
    }

    const originHeader = req.get('origin');
    const expectedHost = req.get('x-forwarded-host') || req.get('host');
    if (!isAllowedOrigin(originHeader, expectedHost, process.env.APP_URL)) {
      res.status(403).json({ ok: false, error: 'Cross-origin submission rejected.' });
      return;
    }

    const clientIp = req.ip || 'unknown';
    if (!allowContactRequest(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Too many messages sent recently. Please wait a few minutes and try again.',
      });
      return;
    }

    const validated = validateContactPayload(req.body);
    if (!validated.ok) {
      res.status(400).json({ ok: false, error: validated.error });
      return;
    }

    try {
      const result = await sendContactInquiry(validated.data);
      res.status(result.statusCode).json({
        ok: result.ok,
        ...(result.ok ? { message: result.message } : { error: result.message, code: result.code }),
      });
    } catch {
      res.status(502).json({
        ok: false,
        error: 'Unable to reach mail server right now. Check GMAIL_APP_PASSWORD or try again shortly.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*path}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
