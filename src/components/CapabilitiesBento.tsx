import { useState } from 'react';
import { Check, Lock, Globe, Server } from 'lucide-react';

export function CapabilitiesBento() {
  const [hostingView, setHostingView] = useState<'multi' | 'dedicated'>('multi');

  return (
    <section id="platform" className="py-20 lg:py-24 bg-[#F8FAFC] border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-medium text-[#0B39A8] mb-3">
            Platform Architecture · Authoring to Analytics
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 text-balance mb-4">
            Every workflow needed to author, secure, and grade online tests at scale.
          </h2>
          <p className="text-base leading-relaxed text-slate-600">
            Designed around how Indian coaching institutes, schools, and exam controllers actually
            run weekly tests and high-stakes entrance simulations.
          </p>
        </div>

        {/* Asymmetric 3-Column Bento Grid (2+1 and 1+2) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 01. Marquee Card (col-span-2): Question Bank & AI OCR */}
          <article className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-7 sm:p-8 flex flex-col justify-between gap-8">
            <div className="max-w-xl">
              <h3 className="text-xl font-bold text-slate-950 mb-3">
                01. Question Bank &amp; AI OCR Ingestion
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-slate-600">
                Stop spending hours re-typing exam papers. Upload existing Word documents, multi-page
                PDFs, or photographed faculty worksheets. Salar Portal extracts equations, chemical
                formulas, and diagrams into reusable, topic-tagged question banks ready for instant
                CBT publishing.
              </p>
            </div>

            {/* Clean Architectural Pipeline Visual */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-100">
              <div className="space-y-1.5">
                <p className="text-xs font-mono font-medium text-slate-500">Step 1 · Input</p>
                <p className="text-sm font-semibold text-slate-900">PDF, Word or Image Scan</p>
                <p className="text-xs leading-relaxed text-slate-600">
                  Drag and drop printed test papers or handwritten sheets with embedded figures.
                </p>
              </div>
              <div className="space-y-1.5 sm:border-l sm:border-slate-200 sm:pl-4">
                <p className="text-xs font-mono font-medium text-[#0B39A8]">Step 2 · AI OCR</p>
                <p className="text-sm font-semibold text-slate-900">Auto-Structured MCQ &amp; Math</p>
                <p className="text-xs leading-relaxed text-slate-600">
                  Recognizes LaTeX expressions, option keys, negative marking, and chapter tags.
                </p>
              </div>
              <div className="space-y-1.5 sm:border-l sm:border-slate-200 sm:pl-4">
                <p className="text-xs font-mono font-medium text-[#047857]">Step 3 · Publish</p>
                <p className="text-sm font-semibold text-slate-900">Live CBT Test in Minutes</p>
                <p className="text-xs leading-relaxed text-slate-600">
                  Assign to batches with scheduled activation windows and randomized question sets.
                </p>
              </div>
            </div>
          </article>

          {/* 02. Honest Respondent Anti-Cheating (col-span-1) */}
          <article className="bg-white rounded-xl border border-slate-200 p-7 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <h3 className="text-xl font-bold text-slate-950 mb-3">
                02. Honest Respondent Security
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-slate-600">
                Keep remote and computer-lab exams fair without forcing invasive student software
                downloads.
              </p>
            </div>

            <ul className="space-y-3 pt-4 border-t border-slate-100 text-sm text-slate-700">
              {[
                'Fullscreen enforcement & tab-switch violation logs',
                'Unique question & option shuffling per student',
                'Strict section timers with automatic submission',
                'Clipboard copy, right-click & print blocking',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#0B39A8] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>

          {/* 03. Automated Grading & Cohort Analytics (col-span-1) */}
          <article className="bg-white rounded-xl border border-slate-200 p-7 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <h3 className="text-xl font-bold text-slate-950 mb-3">
                03. Automated Cohort Analytics
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-slate-600">
                Surface exact chapter gaps, average time per question, and comparative batch
                percentiles immediately when the clock ends.
              </p>
            </div>

            {/* Clean Inline SVG Score Distribution Graphic */}
            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
                <span>Score Distribution Curve</span>
                <span className="font-mono tabular-nums text-slate-900 font-medium">
                  Median 68.4%
                </span>
              </div>
              <svg
                viewBox="0 0 280 96"
                className="w-full h-24 overflow-visible"
                role="img"
                aria-label="Student score distribution histogram"
              >
                {[
                  { x: 4, h: 16, active: false },
                  { x: 34, h: 28, active: false },
                  { x: 64, h: 46, active: false },
                  { x: 94, h: 68, active: false },
                  { x: 124, h: 86, active: true },
                  { x: 154, h: 74, active: true },
                  { x: 184, h: 54, active: false },
                  { x: 214, h: 36, active: false },
                  { x: 244, h: 20, active: false },
                ].map((bar) => (
                  <rect
                    key={bar.x}
                    x={bar.x}
                    y={92 - bar.h}
                    width="22"
                    height={bar.h}
                    rx="3"
                    fill={bar.active ? '#0B39A8' : '#CBD5E1'}
                  />
                ))}
                <line x1="0" y1="93" x2="276" y2="93" stroke="#E2E8F0" strokeWidth="1" />
              </svg>
              <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-400 mt-1.5">
                <span>0%</span>
                <span>25%</span>
                <span>50%</span>
                <span>75%</span>
                <span>100%</span>
              </div>
            </div>
          </article>

          {/* 04. Marquee Card (col-span-2): White-Label Branding & Deployment Options */}
          <article className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-7 sm:p-8 flex flex-col justify-between gap-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-lg">
                <h3 className="text-xl font-bold text-slate-950 mb-3">
                  04. Custom Branding &amp; Flexible Deployment
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-slate-600">
                  Launch under your institute identity on Multi-Tenant cloud or provision Dedicated
                  Campus infrastructure with isolated storage, infrastructure monitoring, and custom
                  domain SSL.
                </p>
              </div>

              {/* Interactive Hosting Comparison Switch */}
              <div
                role="tablist"
                aria-label="Deployment architecture comparison"
                className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={hostingView === 'multi'}
                  onClick={() => setHostingView('multi')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    hostingView === 'multi'
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  Multi-Tenant
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={hostingView === 'dedicated'}
                  onClick={() => setHostingView('dedicated')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    hostingView === 'dedicated'
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  Dedicated Campus
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-slate-100">
              {hostingView === 'multi' ? (
                <>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
                      <Globe className="w-4 h-4 text-[#0B39A8]" aria-hidden="true" />
                      <span>Instant Provisioning</span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600">
                      Included with Starter Institute (150 seats) and Pro Academy (1,000 seats) with
                      custom institute logo branding.
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
                      <Server className="w-4 h-4 text-[#0B39A8]" aria-hidden="true" />
                      <span>2 GB – 15 GB Storage</span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600">
                      Store question papers, diagrams, and student response archives with instant
                      +10 GB storage expansion anytime.
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
                      <Lock className="w-4 h-4 text-[#0B39A8]" aria-hidden="true" />
                      <span>Logical Isolation</span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600">
                      Encrypted tenant boundaries, automated nightly backups, and role-based faculty
                      access controls.
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
                      <Server className="w-4 h-4 text-[#0B39A8]" aria-hidden="true" />
                      <span>Isolated Campus Stack</span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600">
                      Available on Enterprise Campus for up to 5,000 students and 2,000 exams with
                      100 GB isolated storage.
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
                      <Globe className="w-4 h-4 text-[#0B39A8]" aria-hidden="true" />
                      <span>Custom Domain &amp; SSL</span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600">
                      Serve exams directly on exams.yourcampus.edu with managed TLS certificates and
                      ERP/SIS integrations.
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
                      <Lock className="w-4 h-4 text-[#0B39A8]" aria-hidden="true" />
                      <span>Monitoring &amp; Priority SLA</span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600">
                      Proactive server health monitoring, load balancing during peak exam windows,
                      and dedicated priority support.
                    </p>
                  </div>
                </>
              )}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
