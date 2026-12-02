import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Minus, Plus, ArrowRight } from 'lucide-react';
import {
  BillingCycle,
  COMPARISON_ROWS,
  formatInr,
  PlanId,
  PricingPlan,
} from '../data/platformData';

export interface SelectedQuoteConfig {
  planId: PlanId;
  billingCycle: BillingCycle;
  extraStudentBlocks: number;
  extraStorageBlocks: number;
  estimatedTotal: number;
}

interface PricingSectionProps {
  plans: PricingPlan[];
  billingCycle: BillingCycle;
  onBillingCycleChange: (cycle: BillingCycle) => void;
  onSelectPlanConfig: (config: SelectedQuoteConfig) => void;
}

const BILLING_LABELS: { id: BillingCycle; label: string; suffix: string; multiplier: number }[] = [
  { id: 'monthly', label: 'Monthly', suffix: '/ month', multiplier: 1 },
  { id: 'quarterly', label: 'Quarterly', suffix: '/ quarter', multiplier: 3 },
  { id: 'yearly', label: 'Yearly', suffix: '/ year', multiplier: 12 },
];

export function PricingSection({
  plans,
  billingCycle,
  onBillingCycleChange,
  onSelectPlanConfig,
}: PricingSectionProps) {
  const [estimatorPlanId, setEstimatorPlanId] = useState<PlanId>('pro');
  const [extraStudentBlocks, setExtraStudentBlocks] = useState<number>(0);
  const [extraStorageBlocks, setExtraStorageBlocks] = useState<number>(0);
  const [showComparison, setShowComparison] = useState<boolean>(false);

  const activeCycleMeta =
    BILLING_LABELS.find((b) => b.id === billingCycle) ?? BILLING_LABELS[2];

  const estimatorPlan = plans.find((p) => p.id === estimatorPlanId) ?? plans[1] ?? plans[0];

  const basePlanAmount = estimatorPlan.pricing[billingCycle];
  const extraStudentsCost = extraStudentBlocks * estimatorPlan.addons.per100Students;
  const extraStorageCost = extraStorageBlocks * estimatorPlan.addons.per10GbStorage;
  const estimatedTotal = basePlanAmount + extraStudentsCost + extraStorageCost;

  const totalStudents = estimatorPlan.limits.students + extraStudentBlocks * 100;
  const totalStorageGb = estimatorPlan.limits.storageGb + extraStorageBlocks * 10;

  const computeSavingsPct = (monthly: number, periodPrice: number, months: number) => {
    const baseline = monthly * months;
    if (baseline <= periodPrice) return 0;
    return Math.round(((baseline - periodPrice) / baseline) * 100);
  };

  return (
    <section id="pricing" className="py-20 lg:py-24 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header + Billing Cycle Segmented Control */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#0B39A8] mb-3">
              Plans &amp; Pricing · Transparent INR Subscriptions
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 text-balance mb-3">
              Predictable pricing built for coaching batches and large campuses.
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Start on Monthly, Quarterly, or Yearly billing with zero hidden per-exam fees. Expand
              student seats or storage anytime in clean add-on blocks.
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
            <div
              role="tablist"
              aria-label="Billing cycle selector"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
            >
              {BILLING_LABELS.map((cycle) => {
                const active = billingCycle === cycle.id;
                return (
                  <button
                    key={cycle.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onBillingCycleChange(cycle.id)}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-slate-950 shadow-xs'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {cycle.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#047857] font-medium">
              Save 42% to 73% when billed yearly compared to monthly rates
            </p>
          </div>
        </div>

        {/* 3 Exact Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {plans.map((plan) => {
            const activePrice = plan.pricing[billingCycle];
            const savingsPct =
              billingCycle === 'monthly'
                ? 0
                : computeSavingsPct(
                    plan.pricing.monthly,
                    activePrice,
                    activeCycleMeta.multiplier
                  );

            return (
              <article
                key={plan.id}
                className={`rounded-xl border p-7 flex flex-col justify-between transition-colors ${
                  plan.recommended
                    ? 'border-[#0B39A8] bg-white ring-1 ring-[#0B39A8]/15'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div>
                  {/* Quiet 1-line Kicker Metadata (Zero Pills) */}
                  <div className="flex items-center justify-between gap-2 text-xs font-medium mb-3">
                    <span className="text-[#0B39A8] font-semibold">
                      {plan.tierLabel}
                      {plan.recommended ? ' · Most Popular' : ''}
                    </span>
                    <span className="text-slate-500">{plan.deploymentLabel}</span>
                  </div>

                  {/* Plan Title & Description */}
                  <h3 className="text-2xl font-bold tracking-tight text-slate-950 mb-2">
                    {plan.name}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600 min-h-[3.75rem] mb-6">
                    {plan.description}
                  </p>

                  {/* Primary Active Billing Display */}
                  <div className="mb-5">
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl sm:text-4xl font-bold font-mono tabular-nums tracking-tight text-slate-950">
                        {formatInr(activePrice)}
                      </span>
                      <span className="text-sm text-slate-500">{activeCycleMeta.suffix}</span>
                    </div>
                    <p className="text-xs mt-1.5 min-h-[1rem]">
                      {savingsPct > 0 ? (
                        <span className="text-[#047857] font-medium">
                          Save {savingsPct}% vs. monthly billing ({formatInr(plan.pricing.monthly)}
                          /mo)
                        </span>
                      ) : (
                        <span className="text-slate-500">
                          Or {formatInr(plan.pricing.yearly)} billed yearly
                        </span>
                      )}
                    </p>
                  </div>

                  {/* Complete 3-Cycle Billing Schedule (Faithful to User Screenshot) */}
                  <div className="rounded-lg bg-[#F8FAFC] border border-slate-200/80 divide-y divide-slate-200/70 mb-6">
                    {(
                      [
                        { id: 'monthly', label: 'Monthly', amount: plan.pricing.monthly },
                        { id: 'quarterly', label: 'Quarterly', amount: plan.pricing.quarterly },
                        { id: 'yearly', label: 'Yearly', amount: plan.pricing.yearly },
                      ] as const
                    ).map((row) => {
                      const isCurrentRow = billingCycle === row.id;
                      return (
                        <button
                          key={row.id}
                          type="button"
                          onClick={() => onBillingCycleChange(row.id)}
                          className={`w-full px-3.5 py-2 flex items-center justify-between text-xs transition-colors cursor-pointer ${
                            isCurrentRow
                              ? 'bg-white font-semibold text-slate-950'
                              : 'text-slate-600 hover:bg-white/60'
                          }`}
                        >
                          <span>{row.label}</span>
                          <span
                            className={`font-mono tabular-nums font-semibold ${
                              row.id === 'yearly' ? 'text-[#047857]' : 'text-slate-900'
                            }`}
                          >
                            {formatInr(row.amount)}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Clean 3-Column Quota Strip (Hairline Divided, No Nested Boxes) */}
                  <div className="grid grid-cols-3 divide-x divide-slate-200 py-4 border-y border-slate-200 mb-6 text-center">
                    <div className="px-2">
                      <p className="text-base font-bold font-mono tabular-nums text-slate-950">
                        {plan.limits.students.toLocaleString('en-IN')}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">Students</p>
                    </div>
                    <div className="px-2">
                      <p className="text-base font-bold font-mono tabular-nums text-slate-950">
                        {plan.limits.exams.toLocaleString('en-IN')}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">Exams</p>
                    </div>
                    <div className="px-2">
                      <p className="text-base font-bold font-mono tabular-nums text-slate-950">
                        {plan.limits.storageGb}GB
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">Storage</p>
                    </div>
                  </div>

                  {/* Feature List */}
                  <ul className="space-y-2.5 text-sm text-slate-700 mb-7">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check
                          className="w-4 h-4 text-[#047857] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Add-ons Metadata + CTA Button */}
                <div className="pt-5 border-t border-slate-100 space-y-4">
                  <p className="text-xs text-slate-500 font-mono tabular-nums">
                    Add-ons: +{formatInr(plan.addons.per100Students)}/100 stu · +
                    {formatInr(plan.addons.per10GbStorage)}/10GB
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      onSelectPlanConfig({
                        planId: plan.id,
                        billingCycle,
                        extraStudentBlocks: 0,
                        extraStorageBlocks: 0,
                        estimatedTotal: activePrice,
                      })
                    }
                    className={`w-full py-2.5 px-4 text-sm font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B39A8] ${
                      plan.recommended
                        ? 'bg-[#0B39A8] hover:bg-[#082B82] text-white'
                        : 'bg-slate-950 hover:bg-slate-800 text-white'
                    }`}
                  >
                    {plan.ctaLabel}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Interactive Add-On & Total Cost Estimator */}
        <div className="mt-12 rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Controls */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-medium text-[#0B39A8] mb-1.5">
                  Interactive Capacity &amp; Add-On Estimator
                </p>
                <h3 className="text-xl font-bold text-slate-950">
                  Estimate your portal cost with extra student or storage blocks.
                </h3>
              </div>

              {/* Plan Picker */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-600">Base Plan Tier</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {plans.map((plan) => {
                    const active = estimatorPlanId === plan.id;
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => setEstimatorPlanId(plan.id)}
                        className={`px-3.5 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#0B39A8] bg-white text-slate-950 font-semibold'
                            : 'border-slate-200 bg-white/60 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <p className="text-sm leading-tight">{plan.name}</p>
                        <p className="text-xs font-mono tabular-nums text-slate-500 mt-0.5">
                          {formatInr(plan.pricing[billingCycle])} {activeCycleMeta.suffix}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Add-on Steppers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white rounded-lg border border-slate-200 p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">Extra Students</p>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      +{formatInr(estimatorPlan.addons.per100Students)} per 100 stu
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      aria-label="Decrease extra student blocks"
                      onClick={() => setExtraStudentBlocks((prev) => Math.max(0, prev - 1))}
                      disabled={extraStudentBlocks === 0}
                      className="w-8 h-8 rounded-md border border-slate-200 inline-flex items-center justify-center text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-12 text-center text-sm font-mono tabular-nums font-semibold text-slate-950">
                      +{extraStudentBlocks * 100}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase extra student blocks"
                      onClick={() => setExtraStudentBlocks((prev) => Math.min(20, prev + 1))}
                      className="w-8 h-8 rounded-md border border-slate-200 inline-flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-lg border border-slate-200 p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">Extra Storage</p>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      +{formatInr(estimatorPlan.addons.per10GbStorage)} per 10 GB
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      aria-label="Decrease extra storage blocks"
                      onClick={() => setExtraStorageBlocks((prev) => Math.max(0, prev - 1))}
                      disabled={extraStorageBlocks === 0}
                      className="w-8 h-8 rounded-md border border-slate-200 inline-flex items-center justify-center text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-12 text-center text-sm font-mono tabular-nums font-semibold text-slate-950">
                      +{extraStorageBlocks * 10}GB
                    </span>
                    <button
                      type="button"
                      aria-label="Increase extra storage blocks"
                      onClick={() => setExtraStorageBlocks((prev) => Math.min(20, prev + 1))}
                      className="w-8 h-8 rounded-md border border-slate-200 inline-flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Live Calculation Summary */}
            <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <p className="text-sm font-bold text-slate-950">{estimatorPlan.name}</p>
                  <p className="text-xs text-slate-500">
                    {activeCycleMeta.label} Billing · {estimatorPlan.deploymentLabel}
                  </p>
                </div>
                <p className="text-xs font-mono tabular-nums text-slate-600">
                  {totalStudents.toLocaleString('en-IN')} stu · {totalStorageGb} GB
                </p>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Base {activeCycleMeta.label} Subscription</span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {formatInr(basePlanAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>
                    Extra Students ({extraStudentBlocks > 0 ? `+${extraStudentBlocks * 100}` : '0'})
                  </span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {formatInr(extraStudentsCost)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>
                    Extra Storage ({extraStorageBlocks > 0 ? `+${extraStorageBlocks * 10} GB` : '0 GB'})
                  </span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {formatInr(extraStorageCost)}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-baseline justify-between">
                <span className="text-sm font-semibold text-slate-950">Estimated Total</span>
                <div className="text-right">
                  <span className="text-2xl font-bold font-mono tabular-nums text-[#0B39A8]">
                    {formatInr(estimatedTotal)}
                  </span>
                  <span className="text-xs text-slate-500 ml-1.5">{activeCycleMeta.suffix}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onSelectPlanConfig({
                    planId: estimatorPlan.id,
                    billingCycle,
                    extraStudentBlocks,
                    extraStorageBlocks,
                    estimatedTotal,
                  })
                }
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#0B39A8] hover:bg-[#082B82] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Request This Configuration
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Expandable Full Plan Comparison Matrix */}
        <div className="mt-10">
          <button
            type="button"
            onClick={() => setShowComparison((prev) => !prev)}
            aria-expanded={showComparison}
            className="w-full py-4 px-6 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors flex items-center justify-between text-sm font-semibold text-slate-950 cursor-pointer"
          >
            <span>Compare all plan limits, AI OCR capabilities, and SLA commitments</span>
            {showComparison ? (
              <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
            )}
          </button>

          {showComparison && (
            <div className="mt-4 rounded-xl border border-slate-200 overflow-x-auto bg-white">
              <table className="w-full min-w-[680px] text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3.5 px-5">Capability</th>
                    <th className="py-3.5 px-5">Starter Institute</th>
                    <th className="py-3.5 px-5 text-[#0B39A8]">Pro Academy</th>
                    <th className="py-3.5 px-5">Enterprise Campus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-5">
                        <p className="font-medium text-slate-900">{row.feature}</p>
                        <p className="text-xs text-slate-500">{row.category}</p>
                      </td>
                      <td className="py-3.5 px-5 text-slate-700 font-mono tabular-nums text-xs sm:text-sm">
                        {row.starter}
                      </td>
                      <td className="py-3.5 px-5 text-slate-950 font-medium font-mono tabular-nums text-xs sm:text-sm bg-[#0B39A8]/[0.02]">
                        {row.pro}
                      </td>
                      <td className="py-3.5 px-5 text-slate-700 font-mono tabular-nums text-xs sm:text-sm">
                        {row.enterprise}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
