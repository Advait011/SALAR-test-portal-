import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import {
  BillingCycle,
  FAQ_ITEMS,
  formatInr,
  PlanId,
  PricingPlan,
} from '../data/platformData';
import { salarApi } from '../services/salarApi';
import { SelectedQuoteConfig } from './PricingSection';

interface ContactAndFaqProps {
  plans: PricingPlan[];
  selectedQuote: SelectedQuoteConfig | null;
}

export function ContactAndFaq({ plans, selectedQuote }: ContactAndFaqProps) {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Form State
  const [instituteName, setInstituteName] = useState('');
  const [contactName, setContactName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [planId, setPlanId] = useState<PlanId>('pro');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('yearly');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedResult, setSubmittedResult] = useState<{
    summary: string;
    ticketId?: string;
    ownerConsoleUrl: string;
  } | null>(null);

  useEffect(() => {
    if (!selectedQuote) return;
    setPlanId(selectedQuote.planId);
    setBillingCycle(selectedQuote.billingCycle);
    const plan = plans.find((p) => p.id === selectedQuote.planId);
    if (plan) {
      const addonParts: string[] = [];
      if (selectedQuote.extraStudentBlocks > 0) {
        addonParts.push(`+${selectedQuote.extraStudentBlocks * 100} extra students`);
      }
      if (selectedQuote.extraStorageBlocks > 0) {
        addonParts.push(`+${selectedQuote.extraStorageBlocks * 10} GB extra storage`);
      }
      const addonText = addonParts.length > 0 ? ` with ${addonParts.join(' and ')}` : '';
      setNotes(
        `Interested in ${plan.name} (${selectedQuote.billingCycle} billing${addonText}) — estimated ${formatInr(selectedQuote.estimatedTotal)}.`
      );
    }
    setSubmittedResult(null);
    setSubmitError('');
  }, [selectedQuote, plans]);

  const validate = () => {
    const nextErrors: Record<string, string> = {};
    if (instituteName.trim().length < 2) {
      nextErrors.instituteName = 'Enter your coaching institute, school, or company name.';
    }
    if (contactName.trim().length < 2) {
      nextErrors.contactName = 'Enter the primary contact name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail.trim())) {
      nextErrors.workEmail = 'Enter a valid work or institute email address.';
    }
    if (!/^[+\d][\d\s-]{8,15}$/.test(phone.trim())) {
      nextErrors.phone = 'Enter a valid 10-digit phone or WhatsApp number.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const chosenPlan = plans.find((p) => p.id === planId) ?? plans[1] ?? plans[0];

    setSubmitting(true);
    setSubmitError('');
    try {
      const response = await salarApi.submitInquiry({
        instituteName: instituteName.trim(),
        contactName: contactName.trim(),
        workEmail: workEmail.trim(),
        phone: phone.trim(),
        planName: chosenPlan.name,
        billingCycle,
        notes: notes.trim(),
      });

      setSubmittedResult({
        summary: `${instituteName.trim()} · ${chosenPlan.name} (${billingCycle}) · ${workEmail.trim()}`,
        ticketId: response.ticketId,
        ownerConsoleUrl: response.ownerConsoleUrl,
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Could not send inquiry to Salar Owner Backend. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 lg:py-24 bg-[#F8FAFC] border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Practical Buyer FAQs */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-sm font-medium text-[#0B39A8] mb-3">
                Frequently Asked Questions
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 text-balance mb-3">
                Straight answers on billing, AI OCR, and exam-day scaling.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Need a custom contract override for a multi-branch coaching network or university
                consortium? Mention your branch count in the request form.
              </p>
            </div>

            <div className="divide-y divide-slate-200 border-y border-slate-200">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={item.question} className="py-4">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-start justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="text-sm sm:text-base font-semibold text-slate-950">
                        {item.question}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-500 shrink-0 mt-1" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500 shrink-0 mt-1" />
                      )}
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-sm leading-relaxed text-slate-600 pr-6">
                        {item.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Trial & Custom Portal Provisioning Form */}
          <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-7 sm:p-8">
            <div className="mb-6">
              <p className="text-xs font-medium text-[#0B39A8] mb-1.5">
                Start 14-Day Trial or Request Portal Quote
              </p>
              <h3 className="text-2xl font-bold tracking-tight text-slate-950">
                Launch your institute CBT portal in under 24 hours.
              </h3>
            </div>

            {submittedResult ? (
              <div className="rounded-lg border border-[#047857]/30 bg-[#047857]/[0.05] p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#047857] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-base font-bold text-slate-950">
                      Portal Trial Request Recorded
                    </h4>
                    <p className="text-sm text-slate-700 mt-1 leading-relaxed">
                      Our onboarding team has received your configuration summary and will provision
                      your sandbox portal and GST invoice quote within one business day.
                    </p>
                    <p className="text-xs font-mono text-slate-600 mt-3 pt-3 border-t border-slate-200/80">
                      {submittedResult.summary}
                      {submittedResult.ticketId ? ` · Ref: ${submittedResult.ticketId}` : ''}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedResult(null);
                    setInstituteName('');
                    setContactName('');
                    setWorkEmail('');
                    setPhone('');
                    setNotes('');
                  }}
                  className="text-xs font-semibold text-[#0B39A8] hover:text-[#082B82] cursor-pointer underline-offset-4 hover:underline"
                >
                  Submit another request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {submitError && (
                  <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                    {submitError}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="instituteName"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Institute / Organization Name
                    </label>
                    <input
                      id="instituteName"
                      type="text"
                      value={instituteName}
                      onChange={(e) => setInstituteName(e.target.value)}
                      placeholder="e.g. Gurukul Science Academy"
                      className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B39A8]/25 focus:border-[#0B39A8] ${
                        errors.instituteName ? 'border-rose-500' : 'border-slate-300'
                      }`}
                    />
                    {errors.instituteName && (
                      <p className="text-xs text-rose-700 mt-1">{errors.instituteName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contactName"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="contactName"
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="e.g. Dr. Ananya Joshi"
                      className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B39A8]/25 focus:border-[#0B39A8] ${
                        errors.contactName ? 'border-rose-500' : 'border-slate-300'
                      }`}
                    />
                    {errors.contactName && (
                      <p className="text-xs text-rose-700 mt-1">{errors.contactName}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="workEmail"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Work Email
                    </label>
                    <input
                      id="workEmail"
                      type="email"
                      value={workEmail}
                      onChange={(e) => setWorkEmail(e.target.value)}
                      placeholder="director@academy.in"
                      className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B39A8]/25 focus:border-[#0B39A8] ${
                        errors.workEmail ? 'border-rose-500' : 'border-slate-300'
                      }`}
                    />
                    {errors.workEmail && (
                      <p className="text-xs text-rose-700 mt-1">{errors.workEmail}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Phone / WhatsApp
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98200 00000"
                      className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B39A8]/25 focus:border-[#0B39A8] ${
                        errors.phone ? 'border-rose-500' : 'border-slate-300'
                      }`}
                    />
                    {errors.phone && (
                      <p className="text-xs text-rose-700 mt-1">{errors.phone}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="planSelect"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Preferred Plan
                    </label>
                    <select
                      id="planSelect"
                      value={planId}
                      onChange={(e) => setPlanId(e.target.value as PlanId)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-950 focus:outline-none focus:ring-2 focus:ring-[#0B39A8]/25 focus:border-[#0B39A8]"
                    >
                      {plans.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.limits.students.toLocaleString('en-IN')} students)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="billingSelect"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Billing Period
                    </label>
                    <select
                      id="billingSelect"
                      value={billingCycle}
                      onChange={(e) => setBillingCycle(e.target.value as BillingCycle)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-950 focus:outline-none focus:ring-2 focus:ring-[#0B39A8]/25 focus:border-[#0B39A8]"
                    >
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="yearly">Yearly (Best Value)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="notes"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Configuration or Custom Deployment Notes (Optional)
                  </label>
                  <textarea
                    id="notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share your exam frequency, custom domain requirements, or branch count..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0B39A8]/25 focus:border-[#0B39A8]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#0B39A8] hover:bg-[#082B82] disabled:opacity-60 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B39A8]"
                >
                  {submitting
                    ? 'Submitting Request...'
                    : 'Request Trial Portal & Pricing Quote'}
                </button>

                <p className="text-xs text-slate-500 text-center">
                  No credit card required for sandbox setup · GST-compliant invoicing in INR
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
