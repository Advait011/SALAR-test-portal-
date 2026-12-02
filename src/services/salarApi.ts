import { PlanId, PricingPlan } from '../data/platformData';

export interface SalarConnectionStatus {
  connected: boolean;
  ownerConsoleUrl: string;
  mfaEnabled?: boolean;
  requiresClaim?: boolean;
  error?: string;
}

export interface RemoteLicensePlan {
  id: string;
  code: string;
  name: string;
  description: string;
  monthlyPrice: number;
  quarterlyPrice: number;
  yearlyPrice: number;
  studentLimit: number;
  examLimit: number;
  storageLimitMb: number;
  allowDedicated: boolean;
  features: string[];
  addOnPrices: {
    extra100StudentsMonthly: number;
    extra10GbStorageMonthly: number;
  };
}

export interface RemoteOrganization {
  id: string;
  instituteName: string;
  email?: string;
  planCode?: string;
  billingCycle?: string;
  status?: string;
  studentCapacity?: number;
  examCapacity?: number;
  portalSlug?: string;
}

export interface RemoteSupportTicket {
  id: string;
  subject: string;
  message: string;
  submittedByName?: string;
  submittedByEmail?: string;
  category?: string;
  priority?: string;
  status?: string;
  createdAt?: string;
}

export interface OwnerBootstrapPayload {
  licensePlans: RemoteLicensePlan[];
  organizations: RemoteOrganization[];
  supportTickets: RemoteSupportTicket[];
  owner?: {
    username?: string;
    name?: string;
  };
}

export interface InquirySubmissionPayload {
  instituteName: string;
  contactName: string;
  workEmail: string;
  phone: string;
  planName: string;
  billingCycle: string;
  notes: string;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init?.headers || {}),
    },
  });

  const text = await res.text();
  let data: Record<string, unknown> = {};
  try {
    data = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    data = { error: text || `Request failed (${res.status})` };
  }

  if (!res.ok) {
    const err = new Error(
      typeof data.error === 'string' ? data.error : `Request failed with HTTP ${res.status}`
    ) as Error & { status?: number; mfaRequired?: boolean };
    err.status = res.status;
    err.mfaRequired = Boolean(data.mfaRequired);
    throw err;
  }

  return data as T;
}

export const salarApi = {
  getStatus(): Promise<SalarConnectionStatus> {
    return requestJson<SalarConnectionStatus>('/api/salar/status');
  },

  submitInquiry(
    payload: InquirySubmissionPayload
  ): Promise<{ ok: boolean; ticketId?: string; ownerConsoleUrl: string }> {
    return requestJson('/api/salar/inquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  ownerLogin(payload: {
    username: string;
    password: string;
    mfaCode?: string;
  }): Promise<{ ok?: boolean; token?: string; mfaRequired?: boolean; error?: string }> {
    return requestJson('/api/salar/owner/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  ownerLogout(token: string): Promise<{ ok: boolean }> {
    return requestJson('/api/salar/owner/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  getOwnerBootstrap(token: string): Promise<OwnerBootstrapPayload> {
    return requestJson<OwnerBootstrapPayload>('/api/salar/owner/bootstrap', {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });
  },

  updateOwnerPlan(
    token: string,
    planId: string,
    payload: {
      name: string;
      monthlyPrice: number;
      quarterlyPrice: number;
      yearlyPrice: number;
      studentLimit: number;
      examLimit: number;
      storageLimitMb: number;
      allowDedicated: boolean;
      addOnPrices: {
        extra100StudentsMonthly: number;
        extra10GbStorageMonthly: number;
      };
    }
  ): Promise<Record<string, unknown>> {
    return requestJson(`/api/salar/owner/plans/${encodeURIComponent(planId)}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    });
  },
};

export function mapRemotePlansToStorefront(
  remotePlans: RemoteLicensePlan[],
  fallbackPlans: PricingPlan[]
): PricingPlan[] {
  if (!Array.isArray(remotePlans) || remotePlans.length === 0) {
    return fallbackPlans;
  }

  const codeToId: Record<string, PlanId> = {
    STARTER: 'starter',
    PRO: 'pro',
    ENTERPRISE: 'enterprise',
  };

  return fallbackPlans.map((fallback) => {
    const matched = remotePlans.find(
      (rp) => codeToId[String(rp.code || '').toUpperCase()] === fallback.id
    );
    if (!matched) return fallback;

    return {
      ...fallback,
      name: matched.name || fallback.name,
      description: matched.description || fallback.description,
      deploymentLabel: matched.allowDedicated ? 'Dedicated Allowed' : 'Multi-Tenant',
      pricing: {
        monthly: Number(matched.monthlyPrice) || fallback.pricing.monthly,
        quarterly: Number(matched.quarterlyPrice) || fallback.pricing.quarterly,
        yearly: Number(matched.yearlyPrice) || fallback.pricing.yearly,
      },
      limits: {
        students: Number(matched.studentLimit) || fallback.limits.students,
        exams: Number(matched.examLimit) || fallback.limits.exams,
        storageGb:
          Math.max(1, Math.round((Number(matched.storageLimitMb) || 0) / 1024)) ||
          fallback.limits.storageGb,
      },
      features:
        Array.isArray(matched.features) && matched.features.length > 0
          ? matched.features
          : fallback.features,
      addons: {
        per100Students:
          Number(matched.addOnPrices?.extra100StudentsMonthly) || fallback.addons.per100Students,
        per10GbStorage:
          Number(matched.addOnPrices?.extra10GbStorageMonthly) || fallback.addons.per10GbStorage,
      },
    };
  });
}
