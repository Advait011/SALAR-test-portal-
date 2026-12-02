import { useState } from 'react';
import { ArrowRight, Check, FileText, ShieldCheck, BarChart3 } from 'lucide-react';

interface HeroSectionProps {
  onStartTrial: () => void;
  onJumpToDemo: () => void;
  onJumpToPricing: () => void;
}

type PreviewTab = 'cbt' | 'ocr' | 'analytics';

const PROOF_METRICS = [
  {
    value: '120,000+',
    label: 'Online CBT exams conducted annually across coaching & campus portals',
  },
  {
    value: '99.94%',
    label: 'Exam-day platform availability backed by isolated infrastructure options',
  },
  {
    value: '< 0.8 sec',
    label: 'Automated grading, percentile rank generation & scorecard export',
  },
  {
    value: '150 – 5,000',
    label: 'Active student seats per portal with on-demand +100 student expansion',
  },
];

export function HeroSection({
  onStartTrial,
  onJumpToDemo,
  onJumpToPricing,
}: HeroSectionProps) {
  const [activePreview, setActivePreview] = useState<PreviewTab>('cbt');
  const [selectedHeroOption, setSelectedHeroOption] = useState<string>('B');

  return (
    <section className="relative bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-6 pt-12 pb-16 lg:pt-18 lg:pb-20">
        {/* Balanced 2-Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Editorial Proposition */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-sm font-medium text-[#0B39A8] tracking-tight mb-4">
                Online Assessment &amp; CBT Platform · Education, Coaching &amp; Enterprise
              </p>

              <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.08] font-bold tracking-[-0.025em] text-slate-950 text-balance mb-6">
                Online exams built for coaching institutes and large campuses.
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-slate-600 max-w-xl mb-8">
                Convert PDF or image test papers into live computer-based exams with AI OCR,
                prevent tab-switching during assessments, and publish batch rank analytics seconds
                after submission.
              </p>

              {/* Single Dominant Primary CTA + Quiet Secondary Links */}
              <div className="flex flex-wrap items-center gap-4 mb-10">
                <button
                  type="button"
                  onClick={onStartTrial}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-[#0B39A8] hover:bg-[#082B82] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B39A8]"
                >
                  Start 14-Day Free Trial
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onJumpToDemo}
                  className="inline-flex items-center gap-1.5 px-4 py-3 text-sm sm:text-base font-medium text-slate-700 hover:text-slate-950 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer underline-offset-4 hover:underline"
                >
                  Try Live CBT Exam
                </button>

                <button
                  type="button"
                  onClick={onJumpToPricing}
                  className="inline-flex items-center gap-1.5 px-2 py-3 text-sm sm:text-base font-medium text-slate-500 hover:text-slate-900 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View INR Plans
                </button>
              </div>
            </div>

            {/* Quiet Trust Line (Unboxed Metadata) */}
            <div className="pt-6 border-t border-slate-200/80 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-500">
              <span>Multi-Tenant &amp; Dedicated Campus Hosting</span>
              <span aria-hidden="true">·</span>
              <span>Custom Domain SSL</span>
              <span aria-hidden="true">·</span>
              <span>Plans from ₹2,299/mo</span>
            </div>
          </div>

          {/* Right Column: Interactive Product Surface Preview */}
          <div className="lg:col-span-6 flex">
            <div className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 flex flex-col justify-between">
              {/* Surface Top Bar with Segmented Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/90">
                <div className="text-xs font-medium text-slate-500">
                  Interactive Workspace Preview
                </div>

                <div
                  role="tablist"
                  aria-label="Workspace preview modes"
                  className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
                >
                  {(
                    [
                      { id: 'cbt', label: 'CBT Exam', icon: ShieldCheck },
                      { id: 'ocr', label: 'AI OCR', icon: FileText },
                      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
                    ] as const
                  ).map((tab) => {
                    const Icon = tab.icon;
                    const active = activePreview === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActivePreview(tab.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-white text-slate-950 shadow-xs'
                            : 'text-slate-600 hover:text-slate-950'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Surface Content */}
              <div className="py-5 flex-1 flex flex-col justify-between">
                {activePreview === 'cbt' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>JEE Main Physics · Question 14 of 30 · +4 / −1</span>
                      <span className="font-mono tabular-nums font-semibold text-slate-900">
                        00:42:18 remaining
                      </span>
                    </div>

                    <div className="bg-white rounded-lg border border-slate-200/90 p-4 sm:p-5">
                      <p className="text-sm font-medium text-slate-900 leading-relaxed mb-4">
                        Two blocks of masses 4 kg and 6 kg are connected by a light string over a
                        frictionless pulley. Find the acceleration of the system (g = 10 m/s²).
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {[
                          { id: 'A', label: '1.5 m/s²' },
                          { id: 'B', label: '2.0 m/s²' },
                          { id: 'C', label: '2.5 m/s²' },
                          { id: 'D', label: '4.0 m/s²' },
                        ].map((opt) => {
                          const isSelected = selectedHeroOption === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setSelectedHeroOption(opt.id)}
                              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg border text-left text-sm transition-colors duration-150 cursor-pointer ${
                                isSelected
                                  ? 'border-[#0B39A8] bg-[#0B39A8]/[0.05] text-slate-950 font-medium'
                                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                              }`}
                            >
                              <span
                                className={`w-6 h-6 rounded-md text-xs font-mono font-semibold inline-flex items-center justify-center shrink-0 ${
                                  isSelected
                                    ? 'bg-[#0B39A8] text-white'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {opt.id}
                              </span>
                              <span className="tabular-nums">{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Question Status Strip */}
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 pt-1">
                      <div className="flex items-center gap-4 tabular-nums">
                        <span>Answered: 12</span>
                        <span>Review: 2</span>
                        <span>Remaining: 16</span>
                      </div>
                      <span className="text-[#047857] font-medium">
                        Honest Respondent Lock Active
                      </span>
                    </div>
                  </div>
                )}

                {activePreview === 'ocr' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Source: Physics_Weekly_Test_12.pdf</span>
                      <span className="font-mono tabular-nums text-[#047857] font-medium">
                        30 / 30 questions parsed
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="bg-white rounded-lg border border-slate-200 p-4">
                        <p className="text-xs font-medium text-slate-500 mb-2">
                          Uploaded Paper Scan
                        </p>
                        <div className="font-mono text-xs text-slate-600 space-y-2 leading-relaxed">
                          <p>Q09. Find rms speed of O2 gas at 300 K.</p>
                          <p>Formula: v_rms = sqrt(3RT / M)</p>
                          <p>(A) 483 m/s (B) 390 m/s</p>
                          <p>(C) 512 m/s (D) 615 m/s</p>
                        </div>
                      </div>

                      <div className="bg-white rounded-lg border border-slate-200 p-4">
                        <p className="text-xs font-medium text-[#0B39A8] mb-2">
                          Structured CBT Bank Item
                        </p>
                        <p className="text-xs font-medium text-slate-900 mb-2">
                          Calculate the RMS speed of O₂ molecules at 300 K.
                        </p>
                        <p className="font-mono text-xs text-slate-700 bg-slate-50 px-2.5 py-1.5 rounded border border-slate-200/80 mb-2.5">
                          v_rms = √(3RT / M)
                        </p>
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span>Key: Option A</span>
                          <span className="font-mono tabular-nums text-slate-700">+4 / −1</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
                      <span>Equations, subscripts &amp; diagrams preserved automatically</span>
                      <span className="font-medium text-slate-900">Pro Academy &amp; Enterprise</span>
                    </div>
                  </div>
                )}

                {activePreview === 'analytics' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Batch A · All-India Mock Test 07</span>
                      <span className="font-mono tabular-nums font-medium text-slate-900">
                        942 / 1,000 students submitted
                      </span>
                    </div>

                    <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-4">
                      <div className="grid grid-cols-3 gap-3 pb-3 border-b border-slate-100">
                        <div>
                          <p className="text-xs text-slate-500">Batch Mean</p>
                          <p className="text-lg font-bold font-mono tabular-nums text-slate-950">
                            184 / 300
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Top Score</p>
                          <p className="text-lg font-bold font-mono tabular-nums text-[#0B39A8]">
                            286 / 300
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Avg. Accuracy</p>
                          <p className="text-lg font-bold font-mono tabular-nums text-[#047857]">
                            74.6%
                          </p>
                        </div>
                      </div>

                      {/* Subject Accuracy Bars */}
                      <div className="space-y-2.5">
                        {[
                          { subject: 'Physics', pct: 72 },
                          { subject: 'Chemistry', pct: 84 },
                          { subject: 'Mathematics', pct: 68 },
                        ].map((row) => (
                          <div key={row.subject} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-medium text-slate-700">{row.subject}</span>
                              <span className="font-mono tabular-nums text-slate-600">
                                {row.pct}% accuracy
                              </span>
                            </div>
                            <div className="h-2 w-full bg-slate-100 rounded-sm overflow-hidden">
                              <div
                                className="h-full bg-[#0B39A8] rounded-sm"
                                style={{ width: `${row.pct}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
                      <span className="inline-flex items-center gap-1.5 text-[#047857] font-medium">
                        <Check className="w-3.5 h-3.5" />
                        CSV &amp; PDF Rank Sheets Ready
                      </span>
                      <span>Question-level time diagnostics</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Action inside Preview */}
              <div className="pt-4 border-t border-slate-200/90 flex items-center justify-between gap-4">
                <span className="text-xs text-slate-500">
                  Zero student installs · Runs on desktop, tablet &amp; mobile browsers
                </span>
                <button
                  type="button"
                  onClick={onJumpToDemo}
                  className="text-xs font-semibold text-[#0B39A8] hover:text-[#082B82] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1"
                >
                  Launch Full Demo
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Quantified Proof Strip */}
        <div className="mt-14 pt-10 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {PROOF_METRICS.map((item) => (
            <div key={item.value} className="space-y-1.5">
              <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums tracking-tight text-slate-950">
                {item.value}
              </p>
              <p className="text-sm leading-relaxed text-slate-600">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
