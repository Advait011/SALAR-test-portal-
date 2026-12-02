import express, { Request, Response, Router } from 'express';

const DEFAULT_SALAR_BACKEND = 'https://salar-client.vercel.app';
const ALLOWED_UPSTREAM_HOSTS = new Set([
  'salar-client.vercel.app',
  'salar-test-portal-lake.vercel.app',
]);

function isAllowedUpstreamUrl(url: URL): boolean {
  if (url.protocol !== 'https:') return false;
  const hostname = url.hostname.toLowerCase();
  if (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '::1' ||
    hostname.startsWith('10.') ||
    hostname.startsWith('192.168.') ||
    hostname.startsWith('169.254.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(hostname)
  ) {
    return false;
  }
  return ALLOWED_UPSTREAM_HOSTS.has(hostname);
}

export function resolveUpstreamOrigin(): string {
  const raw = (process.env.SALAR_BACKEND_URL || DEFAULT_SALAR_BACKEND).trim().replace(/\/+$/, '');
  try {
    const parsed = new URL(raw);
    if (!isAllowedUpstreamUrl(parsed)) {
      return DEFAULT_SALAR_BACKEND;
    }
    return parsed.origin;
  } catch {
    return DEFAULT_SALAR_BACKEND;
  }
}

interface CachedDefaultOrg {
  organizationId: string;
  fetchedAt: number;
}

let cachedDefaultOrg: CachedDefaultOrg | null = null;

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  const match = header.match(/^Bearer\s+([^\s]+)$/i);
  return match ? match[1] : null;
}

function sanitizeString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

export function createSalarRouter(): Router {
  const router = express.Router();
  const salarOrigin = resolveUpstreamOrigin();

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

    const requestInit: RequestInit = {
      method: options.method || 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
      redirect: 'manual',
      signal: AbortSignal.timeout(12000),
    };

    let currentUrl = new URL(upstreamPath, salarOrigin);
    let response = await fetch(currentUrl.toString(), requestInit);

    // Explicitly follow up to 2 redirects ONLY between allowlisted Salar HTTPS origins
    // so Node fetch does not strip the Authorization header on 307/308 domain redirects.
    for (let hops = 0; hops < 2; hops++) {
      if (![301, 302, 307, 308].includes(response.status)) break;
      const location = response.headers.get('location');
      if (!location) break;
      const nextUrl = new URL(location, currentUrl);
      if (!isAllowedUpstreamUrl(nextUrl)) {
        break;
      }
      currentUrl = nextUrl;
      response = await fetch(currentUrl.toString(), requestInit);
    }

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

  // 1. Public connection & owner auth status check
  router.get('/status', async (_req: Request, res: Response) => {
    try {
      const upstream = await fetchUpstreamJson('/api/owner/auth/status');
      res.status(200).json({
        connected: upstream.ok,
        ownerConsoleUrl: `${salarOrigin}/owner`,
        mfaEnabled: Boolean(upstream.data.mfaEnabled),
        requiresClaim: Boolean(upstream.data.requiresClaim),
      });
    } catch {
      res.status(502).json({
        connected: false,
        ownerConsoleUrl: `${salarOrigin}/owner`,
        error: 'Unable to reach Salar Tech backend right now.',
      });
    }
  });

  // 2. Public trial / pricing inquiry submission -> routes directly to Owner Support & Inquiries
  router.post('/inquiries', async (req: Request, res: Response) => {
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
        ownerConsoleUrl: `${salarOrigin}/owner`,
      });
    } catch {
      res.status(502).json({
        error: 'Unable to reach Salar Owner Console to record this inquiry.',
      });
    }
  });

  // 3. Owner Sign-In
  router.post('/owner/login', async (req: Request, res: Response) => {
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
  router.post('/owner/logout', async (req: Request, res: Response) => {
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

  // 5. Owner Bootstrap
  router.get('/owner/bootstrap', async (req: Request, res: Response) => {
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

  // 6. Owner Plan Update
  router.patch('/owner/plans/:planId', async (req: Request, res: Response) => {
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

  return router;
}
