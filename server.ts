import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_SALAR_BACKEND = 'https://salar-test-portal-lake.vercel.app';
const ALLOWED_UPSTREAM_HOSTS = new Set(['salar-test-portal-lake.vercel.app']);

function resolveUpstreamOrigin(): string {
  const raw = (process.env.SALAR_BACKEND_URL || DEFAULT_SALAR_BACKEND).trim().replace(/\/+$/, '');
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') {
      return DEFAULT_SALAR_BACKEND;
    }
    const hostname = parsed.hostname.toLowerCase();
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '::1' ||
      hostname.startsWith('10.') ||
      hostname.startsWith('192.168.') ||
      hostname.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(hostname)
    ) {
      return DEFAULT_SALAR_BACKEND;
    }
    if (!ALLOWED_UPSTREAM_HOSTS.has(hostname) && !hostname.endsWith('.vercel.app')) {
      return DEFAULT_SALAR_BACKEND;
    }
    return parsed.origin;
  } catch {
    return DEFAULT_SALAR_BACKEND;
  }
}

const SALAR_ORIGIN = resolveUpstreamOrigin();
const PORT = Number(process.env.PORT) || 3000;

interface CachedDefaultOrg {
  organizationId: string;
  fetchedAt: number;
}

let cachedDefaultOrg: CachedDefaultOrg | null = null;

async function fetchUpstreamJson(
  upstreamPath: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH';
    bearerToken?: string;
    body?: Record<string, unknown>;
  } = {}
): Promise<{ status: number; ok: boolean; data: Record<string, unknown> }> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  };

  if (options.bearerToken) {
    headers.Authorization = `Bearer ${options.bearerToken}`;
  }
  if (options.body) {
    headers['Content-Type'] = 'application/json';
  }

  const upstreamUrl = new URL(upstreamPath, SALAR_ORIGIN).toString();
  const response = await fetch(upstreamUrl, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
    signal: AbortSignal.timeout(12000),
  });

  const text = await response.text();
  let parsed: Record<string, unknown> = {};
  try {
    parsed = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    parsed = { error: text || `Upstream returned HTTP ${response.status}` };
  }

  return {
    status: response.status,
    ok: response.ok,
    data: parsed,
  };
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  const match = header.match(/^Bearer\s+([^\s]+)$/i);
  return match ? match[1] : null;
}

async function resolveDefaultOrganizationId(): Promise<string | undefined> {
  const now = Date.now();
  if (cachedDefaultOrg && now - cachedDefaultOrg.fetchedAt < 60_000) {
    return cachedDefaultOrg.organizationId;
  }
  try {
    const billing = await fetchUpstreamJson('/api/public/portal-billing');
    const org = billing.data.organization as { id?: unknown } | undefined;
    if (org && typeof org.id === 'string' && org.id.length > 0) {
      cachedDefaultOrg = { organizationId: org.id, fetchedAt: now };
      return org.id;
    }
  } catch {
    // Upstream lookup failed; let upstream resolve default org if possible
  }
  return undefined;
}

function sanitizeString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  // 1. Public connection & owner auth status check
  app.get('/api/salar/status', async (_req: Request, res: Response) => {
    try {
      const upstream = await fetchUpstreamJson('/api/owner/auth/status');
      res.status(200).json({
        connected: upstream.ok,
        ownerConsoleUrl: `${SALAR_ORIGIN}/owner`,
        mfaEnabled: Boolean(upstream.data.mfaEnabled),
        requiresClaim: Boolean(upstream.data.requiresClaim),
      });
    } catch {
      res.status(502).json({
        connected: false,
        ownerConsoleUrl: `${SALAR_ORIGIN}/owner`,
        error: 'Unable to reach Salar Tech backend right now.',
      });
    }
  });

  // 2. Public trial / pricing inquiry submission -> routes directly to Owner Support & Inquiries
  app.post('/api/salar/inquiries', async (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const instituteName = sanitizeString(body.instituteName, 140);
    const contactName = sanitizeString(body.contactName, 120);
    const workEmail = sanitizeString(body.workEmail, 160);
    const phone = sanitizeString(body.phone, 32);
    const planName = sanitizeString(body.planName, 60);
    const billingCycle = sanitizeString(body.billingCycle, 24);
    const notes = sanitizeString(body.notes, 1000);

    if (instituteName.length < 2 || contactName.length < 2) {
      res.status(400).json({ error: 'Institute name and contact name are required.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail)) {
      res.status(400).json({ error: 'A valid work email address is required.' });
      return;
    }
    if (!/^[+\d][\d\s-]{8,15}$/.test(phone)) {
      res.status(400).json({ error: 'A valid phone or WhatsApp number is required.' });
      return;
    }

    const organizationId = await resolveDefaultOrganizationId();
    const subject = `New Portal Trial / Quote: ${instituteName} (${planName || 'Pro Academy'} · ${billingCycle || 'yearly'})`;
    const messageLines = [
      `Institute / Organization: ${instituteName}`,
      `Primary Contact: ${contactName}`,
      `Email: ${workEmail}`,
      `Phone / WhatsApp: ${phone}`,
      `Selected Plan: ${planName || 'Pro Academy'} (${billingCycle || 'yearly'})`,
      notes ? `Configuration Notes: ${notes}` : null,
      `Source: Salar Portal Public Website`,
    ].filter(Boolean);

    try {
      const upstream = await fetchUpstreamJson('/api/public/support-tickets', {
        method: 'POST',
        body: {
          organizationId,
          submittedByEmail: workEmail,
          submittedByName: `${contactName} — ${instituteName}`,
          category: 'PLAN_UPGRADE',
          priority: 'HIGH',
          subject,
          message: messageLines.join('\n'),
        },
      });

      if (!upstream.ok) {
        res.status(upstream.status >= 400 ? upstream.status : 502).json({
          error:
            typeof upstream.data.error === 'string'
              ? upstream.data.error
              : 'Could not forward inquiry to Salar Owner Console.',
        });
        return;
      }

      const ticket = (upstream.data.ticket || upstream.data) as { id?: string };
      res.status(201).json({
        ok: true,
        ticketId: typeof ticket.id === 'string' ? ticket.id : undefined,
        ownerConsoleUrl: `${SALAR_ORIGIN}/owner`,
      });
    } catch {
      res.status(502).json({
        error: 'Unable to reach Salar Owner Console to record this inquiry.',
      });
    }
  });

  // 3. Owner Sign-In (proxies credentials to https://salar-test-portal-lake.vercel.app/api/owner/auth/login)
  app.post('/api/salar/owner/login', async (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const username = sanitizeString(body.username, 120);
    const password = typeof body.password === 'string' ? body.password.slice(0, 200) : '';
    const mfaCode = sanitizeString(body.mfaCode, 16);

    if (!username || !password) {
      res.status(400).json({ error: 'Owner username and password are required.' });
      return;
    }

    try {
      const upstream = await fetchUpstreamJson('/api/owner/auth/login', {
        method: 'POST',
        body: {
          username,
          password,
          ...(mfaCode ? { mfaCode } : {}),
        },
      });

      res.status(upstream.status).json(upstream.data);
    } catch {
      res.status(502).json({ error: 'Unable to reach Salar Owner authentication service.' });
    }
  });

  // 4. Owner Sign-Out
  app.post('/api/salar/owner/logout', async (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (!token) {
      res.status(200).json({ ok: true });
      return;
    }

    try {
      const upstream = await fetchUpstreamJson('/api/owner/auth/logout', {
        method: 'POST',
        bearerToken: token,
      });
      res.status(upstream.ok ? 200 : upstream.status).json(upstream.data);
    } catch {
      res.status(200).json({ ok: true });
    }
  });

  // 5. Owner Bootstrap (live licensePlans, organizations, supportTickets)
  app.get('/api/salar/owner/bootstrap', async (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (!token) {
      res.status(401).json({ error: 'Owner sign-in required.' });
      return;
    }

    try {
      const upstream = await fetchUpstreamJson('/api/owner/bootstrap', {
        method: 'GET',
        bearerToken: token,
      });
      res.status(upstream.status).json(upstream.data);
    } catch {
      res.status(502).json({ error: 'Unable to load live Owner Console data.' });
    }
  });

  // 6. Owner Plan Update (syncs edits directly to https://salar-test-portal-lake.vercel.app/api/owner/plans/:planId)
  app.patch('/api/salar/owner/plans/:planId', async (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (!token) {
      res.status(401).json({ error: 'Owner sign-in required.' });
      return;
    }

    const planId = String(req.params.planId || '').trim();
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(planId)) {
      res.status(400).json({ error: 'Invalid plan identifier.' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const monthlyPrice = Number(body.monthlyPrice);
    const quarterlyPrice = Number(body.quarterlyPrice);
    const yearlyPrice = Number(body.yearlyPrice);
    const studentLimit = Number(body.studentLimit);
    const examLimit = Number(body.examLimit);
    const storageLimitMb = Number(body.storageLimitMb);

    if (
      ![monthlyPrice, quarterlyPrice, yearlyPrice, studentLimit, examLimit, storageLimitMb].every(
        (n) => Number.isFinite(n) && n > 0
      )
    ) {
      res.status(400).json({ error: 'All pricing and capacity limits must be positive numbers.' });
      return;
    }

    const rawAddOns = (body.addOnPrices || {}) as Record<string, unknown>;
    const extra100StudentsMonthly = Number(rawAddOns.extra100StudentsMonthly);
    const extra10GbStorageMonthly = Number(rawAddOns.extra10GbStorageMonthly);

    if (
      !Number.isFinite(extra100StudentsMonthly) ||
      extra100StudentsMonthly < 0 ||
      !Number.isFinite(extra10GbStorageMonthly) ||
      extra10GbStorageMonthly < 0
    ) {
      res.status(400).json({ error: 'Add-on rates must be valid non-negative numbers.' });
      return;
    }

    const payload = {
      name: sanitizeString(body.name, 80),
      monthlyPrice,
      quarterlyPrice,
      yearlyPrice,
      studentLimit,
      examLimit,
      storageLimitMb,
      allowDedicated: Boolean(body.allowDedicated),
      addOnPrices: {
        extra100StudentsMonthly,
        extra10GbStorageMonthly,
      },
    };

    try {
      const upstream = await fetchUpstreamJson(`/api/owner/plans/${encodeURIComponent(planId)}`, {
        method: 'PATCH',
        bearerToken: token,
        body: payload,
      });
      res.status(upstream.status).json(upstream.data);
    } catch {
      res.status(502).json({ error: 'Unable to update plan on Salar Owner Console.' });
    }
  });

  // Mount Vite in development or serve built dist/ in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Salar Portal server running on http://0.0.0.0:${PORT} (upstream: ${SALAR_ORIGIN})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
