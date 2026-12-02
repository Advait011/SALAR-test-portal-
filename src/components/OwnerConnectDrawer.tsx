import { FormEvent, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  KeyRound,
  LogOut,
  RefreshCw,
  X,
} from 'lucide-react';
import { formatInr } from '../data/platformData';
import {
  OwnerBootstrapPayload,
  RemoteLicensePlan,
  salarApi,
  SalarConnectionStatus,
} from '../services/salarApi';

interface OwnerConnectDrawerProps {
  open: boolean;
  onClose: () => void;
  ownerToken: string | null;
  onTokenChange: (token: string | null) => void;
  bootstrap: OwnerBootstrapPayload | null;
  onBootstrapSync: (payload: OwnerBootstrapPayload | null) => void;
  connectionStatus: SalarConnectionStatus | null;
}

type DrawerTab = 'plans' | 'inquiries' | 'organizations';

export function OwnerConnectDrawer({
  open,
  onClose,
  ownerToken,
  onTokenChange,
  bootstrap,
  onBootstrapSync,
  connectionStatus,
}: OwnerConnectDrawerProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [mfaRequired, setMfaRequired] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<DrawerTab>('plans');
  const [syncing, setSyncing] = useState(false);
  const [editingPlan, setEditingPlan] = useState<RemoteLicensePlan | null>(null);
  const [savingPlan, setSavingPlan] = useState(false);
  const [actionNotice, setActionNotice] = useState('');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const ownerConsoleUrl =
    connectionStatus?.ownerConsoleUrl || 'https://salar-test-portal-lake.vercel.app/owner';

  const refreshOwnerData = async (token: string) => {
    setSyncing(true);
    setActionError('');
    try {
      const data = await salarApi.getOwnerBootstrap(token);
      onBootstrapSync(data);
    } catch (err) {
      const e = err as Error & { status?: number };
      if (e.status === 401) {
        onTokenChange(null);
        onBootstrapSync(null);
        setAuthError('Owner session expired. Sign in again.');
      } else {
        setActionError(e.message || 'Unable to refresh Owner Console data.');
      }
    } finally {
      setSyncing(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await salarApi.ownerLogin({
        username: username.trim(),
        password,
        mfaCode: mfaRequired ? mfaCode.trim() : undefined,
      });

      if (res.mfaRequired) {
        setMfaRequired(true);
        setAuthLoading(false);
        return;
      }

      if (res.ok && res.token) {
        onTokenChange(res.token);
        setPassword('');
        setMfaCode('');
        setMfaRequired(false);
        await refreshOwnerData(res.token);
      } else {
        setAuthError(res.error || 'Owner sign-in failed.');
      }
    } catch (err) {
      const error = err as Error & { mfaRequired?: boolean };
      if (error.mfaRequired) {
        setMfaRequired(true);
      } else {
        setAuthError(error.message || 'Sign-in failed. Verify your Salar Owner credentials.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (ownerToken) {
      try {
        await salarApi.ownerLogout(ownerToken);
      } catch {
        // Ignore network errors on sign out
      }
    }
    onTokenChange(null);
    onBootstrapSync(null);
    setEditingPlan(null);
    setActionNotice('');
    setActionError('');
  };

  const handleSavePlan = async (e: FormEvent) => {
    e.preventDefault();
    if (!ownerToken || !editingPlan) return;

    setSavingPlan(true);
    setActionError('');
    setActionNotice('');
    try {
      await salarApi.updateOwnerPlan(ownerToken, editingPlan.id, {
        name: editingPlan.name,
        monthlyPrice: Number(editingPlan.monthlyPrice),
        quarterlyPrice: Number(editingPlan.quarterlyPrice),
        yearlyPrice: Number(editingPlan.yearlyPrice),
        studentLimit: Number(editingPlan.studentLimit),
        examLimit: Number(editingPlan.examLimit),
        storageLimitMb: Number(editingPlan.storageLimitMb),
        allowDedicated: editingPlan.allowDedicated,
        addOnPrices: {
          extra100StudentsMonthly: Number(editingPlan.addOnPrices.extra100StudentsMonthly),
          extra10GbStorageMonthly: Number(editingPlan.addOnPrices.extra10GbStorageMonthly),
        },
      });
      setActionNotice(
        `Saved ${editingPlan.name} directly to salar-test-portal-lake.vercel.app and synced storefront pricing.`
      );
      setEditingPlan(null);
      await refreshOwnerData(ownerToken);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update plan pricing.');
    } finally {
      setSavingPlan(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-console-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl bg-white h-full overflow-y-auto border-l border-slate-200 flex flex-col">
        {/* Drawer Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#0B39A8]">
              SALAR Tech Backend Bridge · salar-test-portal-lake.vercel.app/owner
            </p>
            <h2
              id="owner-console-drawer-title"
              className="text-lg font-bold tracking-tight text-slate-950"
            >
              Owner Console Connection
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={ownerConsoleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B39A8] border border-slate-200 hover:bg-slate-50 rounded-md whitespace-nowrap shrink-0"
            >
              Open Full Console
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Owner Console drawer"
              className="w-9 h-9 rounded-md inline-flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Drawer Body */}
        <div className="p-6 flex-1 space-y-6">
          {/* Connection State Banner */}
          <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <p className="font-semibold text-slate-900">
                {connectionStatus?.connected
                  ? 'Connected to Salar Tech Owner Backend'
                  : 'Checking upstream Salar Tech Owner Backend'}
              </p>
              <p className="text-slate-600">
                Public trial inquiries automatically route to Support &amp; Inquiries. Sign in below
                to sync and edit live plan pricing directly from this storefront.
              </p>
            </div>
            <span
              className={`font-mono font-semibold whitespace-nowrap ${
                connectionStatus?.connected ? 'text-[#047857]' : 'text-slate-500'
              }`}
            >
              {connectionStatus?.connected ? 'Live Upstream' : 'Connecting'}
            </span>
          </div>

          {!ownerToken ? (
            /* Owner Authentication Form */
            <form
              onSubmit={handleLogin}
              className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
                <KeyRound className="w-4 h-4 text-[#0B39A8]" aria-hidden="true" />
                <div>
                  <h3 className="text-base font-bold text-slate-950">
                    Sign In with Owner Credentials
                  </h3>
                  <p className="text-xs text-slate-500">
                    Authenticates directly against /api/owner/auth/login on your Vercel backend.
                    Session token stays in browser memory only.
                  </p>
                </div>
              </div>

              {authError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                  {authError}
                </div>
              )}

              <div>
                <label
                  htmlFor="owner-username"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Owner Username
                </label>
                <input
                  id="owner-username"
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. Advait"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-950 focus:outline-none focus:ring-2 focus:ring-[#0B39A8]/25 focus:border-[#0B39A8]"
                />
              </div>

              <div>
                <label
                  htmlFor="owner-password"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Owner Password
                </label>
                <input
                  id="owner-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your Owner Console password"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-950 focus:outline-none focus:ring-2 focus:ring-[#0B39A8]/25 focus:border-[#0B39A8]"
                />
              </div>

              {mfaRequired && (
                <div>
                  <label
                    htmlFor="owner-mfa"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Authenticator MFA Code
                  </label>
                  <input
                    id="owner-mfa"
                    type="text"
                    inputMode="numeric"
                    required
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value)}
                    placeholder="6-digit verification code"
                    className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-slate-300 bg-white text-slate-950 focus:outline-none focus:ring-2 focus:ring-[#0B39A8]/25 focus:border-[#0B39A8]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0B39A8] hover:bg-[#082B82] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                {authLoading ? 'Connecting to Salar Owner Backend...' : 'Connect & Sync Live Plans'}
              </button>
            </form>
          ) : (
            /* Authenticated Live Owner Workspace */
            <div className="space-y-5">
              {/* Session Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  role="tablist"
                  className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
                >
                  {(
                    [
                      {
                        id: 'plans',
                        label: `Plans (${bootstrap?.licensePlans?.length ?? 0})`,
                      },
                      {
                        id: 'inquiries',
                        label: `Inquiries (${bootstrap?.supportTickets?.length ?? 0})`,
                      },
                      {
                        id: 'organizations',
                        label: `Clients (${bootstrap?.organizations?.length ?? 0})`,
                      },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activeTab === tab.id
                          ? 'bg-white text-slate-950 shadow-xs'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => refreshOwnerData(ownerToken)}
                    disabled={syncing}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-md cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-700 border border-rose-200 hover:bg-rose-50 rounded-md cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>

              {actionNotice && (
                <div className="p-3 rounded-lg bg-[#047857]/[0.07] border border-[#047857]/25 text-xs text-[#047857] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{actionNotice}</span>
                </div>
              )}

              {actionError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                  {actionError}
                </div>
              )}

              {/* Tab 1: Live Plans & Inline Editor */}
              {activeTab === 'plans' && (
                <div className="space-y-4">
                  {(bootstrap?.licensePlans || []).map((plan) => (
                    <div
                      key={plan.id}
                      className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-mono font-semibold text-[#0B39A8]">
                            {plan.code} · {plan.allowDedicated ? 'Dedicated Allowed' : 'Multi-Tenant'}
                          </p>
                          <h3 className="text-base font-bold text-slate-950">{plan.name}</h3>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingPlan({
                              ...plan,
                              addOnPrices: { ...plan.addOnPrices },
                            })
                          }
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0B39A8] hover:bg-[#082B82] rounded-md whitespace-nowrap cursor-pointer"
                        >
                          Edit Pricing &amp; Limits
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-100 text-xs font-mono tabular-nums">
                        <div>
                          <span className="text-slate-500 block font-sans">Monthly</span>
                          <span className="font-semibold text-slate-950">
                            {formatInr(plan.monthlyPrice)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block font-sans">Quarterly</span>
                          <span className="font-semibold text-slate-950">
                            {formatInr(plan.quarterlyPrice)}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block font-sans">Yearly</span>
                          <span className="font-semibold text-[#047857]">
                            {formatInr(plan.yearlyPrice)}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 font-mono tabular-nums">
                        {plan.studentLimit} students · {plan.examLimit} exams ·{' '}
                        {Math.round(plan.storageLimitMb / 1024)}GB storage · Add-ons +
                        {formatInr(plan.addOnPrices.extra100StudentsMonthly)}/100 stu · +
                        {formatInr(plan.addOnPrices.extra10GbStorageMonthly)}/10GB
                      </p>
                    </div>
                  ))}

                  {editingPlan && (
                    <form
                      onSubmit={handleSavePlan}
                      className="rounded-xl border border-[#0B39A8] bg-[#F8FAFC] p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                        <h4 className="text-sm font-bold text-slate-950">
                          Edit {editingPlan.code} Plan ({editingPlan.name})
                        </h4>
                        <button
                          type="button"
                          onClick={() => setEditingPlan(null)}
                          className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Monthly (INR)
                          </label>
                          <input
                            type="number"
                            min={1}
                            required
                            value={editingPlan.monthlyPrice}
                            onChange={(e) =>
                              setEditingPlan({
                                ...editingPlan,
                                monthlyPrice: Number(e.target.value),
                              })
                            }
                            className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Quarterly (INR)
                          </label>
                          <input
                            type="number"
                            min={1}
                            required
                            value={editingPlan.quarterlyPrice}
                            onChange={(e) =>
                              setEditingPlan({
                                ...editingPlan,
                                quarterlyPrice: Number(e.target.value),
                              })
                            }
                            className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Yearly (INR)
                          </label>
                          <input
                            type="number"
                            min={1}
                            required
                            value={editingPlan.yearlyPrice}
                            onChange={(e) =>
                              setEditingPlan({
                                ...editingPlan,
                                yearlyPrice: Number(e.target.value),
                              })
                            }
                            className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Student Limit
                          </label>
                          <input
                            type="number"
                            min={1}
                            required
                            value={editingPlan.studentLimit}
                            onChange={(e) =>
                              setEditingPlan({
                                ...editingPlan,
                                studentLimit: Number(e.target.value),
                              })
                            }
                            className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Exam Limit
                          </label>
                          <input
                            type="number"
                            min={1}
                            required
                            value={editingPlan.examLimit}
                            onChange={(e) =>
                              setEditingPlan({
                                ...editingPlan,
                                examLimit: Number(e.target.value),
                              })
                            }
                            className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Storage (GB)
                          </label>
                          <input
                            type="number"
                            min={1}
                            required
                            value={Math.round(editingPlan.storageLimitMb / 1024)}
                            onChange={(e) =>
                              setEditingPlan({
                                ...editingPlan,
                                storageLimitMb: Math.max(1, Number(e.target.value)) * 1024,
                              })
                            }
                            className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 bg-white"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Add-on: +100 Students (INR)
                          </label>
                          <input
                            type="number"
                            min={0}
                            required
                            value={editingPlan.addOnPrices.extra100StudentsMonthly}
                            onChange={(e) =>
                              setEditingPlan({
                                ...editingPlan,
                                addOnPrices: {
                                  ...editingPlan.addOnPrices,
                                  extra100StudentsMonthly: Number(e.target.value),
                                },
                              })
                            }
                            className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-700 mb-1">
                            Add-on: +10 GB Storage (INR)
                          </label>
                          <input
                            type="number"
                            min={0}
                            required
                            value={editingPlan.addOnPrices.extra10GbStorageMonthly}
                            onChange={(e) =>
                              setEditingPlan({
                                ...editingPlan,
                                addOnPrices: {
                                  ...editingPlan.addOnPrices,
                                  extra10GbStorageMonthly: Number(e.target.value),
                                },
                              })
                            }
                            className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 bg-white"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={savingPlan}
                        className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0B39A8] hover:bg-[#082B82] disabled:opacity-60 rounded-lg cursor-pointer"
                      >
                        {savingPlan ? 'Saving to Owner Backend...' : 'Save Changes to Live Backend'}
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* Tab 2: Live Support & Trial Inquiries */}
              {activeTab === 'inquiries' && (
                <div className="space-y-3">
                  {(bootstrap?.supportTickets || []).length === 0 ? (
                    <p className="text-sm text-slate-500 py-8 text-center">
                      No support or portal inquiries recorded yet.
                    </p>
                  ) : (
                    (bootstrap?.supportTickets || []).slice(0, 15).map((ticket) => (
                      <div
                        key={ticket.id}
                        className="rounded-lg border border-slate-200 bg-white p-4 space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                          <span className="font-mono font-medium text-slate-700">
                            {ticket.category || 'INQUIRY'} · {ticket.status || 'OPEN'}
                          </span>
                          <span>{ticket.submittedByEmail || ticket.submittedByName || ''}</span>
                        </div>
                        <p className="text-sm font-semibold text-slate-950">{ticket.subject}</p>
                        <p className="text-xs text-slate-600 whitespace-pre-line leading-relaxed">
                          {ticket.message}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Tab 3: Live Client Organizations */}
              {activeTab === 'organizations' && (
                <div className="space-y-3">
                  {(bootstrap?.organizations || []).length === 0 ? (
                    <p className="text-sm text-slate-500 py-8 text-center">
                      No client organizations provisioned yet.
                    </p>
                  ) : (
                    (bootstrap?.organizations || []).map((org) => (
                      <div
                        key={org.id}
                        className="rounded-lg border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-950">
                            {org.instituteName}
                          </p>
                          <p className="text-xs text-slate-500">
                            {org.id} · {org.email || org.portalSlug || 'Client Portal'}
                          </p>
                        </div>
                        <div className="text-right font-mono text-xs tabular-nums">
                          <p className="font-semibold text-[#0B39A8]">
                            {org.planCode || 'PRO'} · {org.status || 'ACTIVE'}
                          </p>
                          <p className="text-slate-500">
                            {org.studentCapacity ?? 0} stu · {org.examCapacity ?? 0} exams
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
