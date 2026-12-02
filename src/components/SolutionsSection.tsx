import { useState } from 'react';
import { SECTOR_SOLUTIONS } from '../data/platformData';

interface SolutionsSectionProps {
  onJumpToPricing: () => void;
}

export function SolutionsSection({ onJumpToPricing }: SolutionsSectionProps) {
  const [activeSectorId, setActiveSectorId] = useState<'coaching' | 'universities' | 'corporate'>(
    'coaching'
  );

  const activeSector =
    SECTOR_SOLUTIONS.find((s) => s.id === activeSectorId) ?? SECTOR_SOLUTIONS[0];

  return (
    <section id="solutions" className="py-20 lg:py-24 bg-[#F8FAFC] border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header + Sector Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#0B39A8] mb-3">
              Solutions by Sector · Proven Outcomes
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 text-balance">
              Built for weekly coaching tests, university semesters, and corporate hiring.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Assessment solutions by sector"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start lg:self-end shrink-0"
          >
            {SECTOR_SOLUTIONS.map((sector) => {
              const active = sector.id === activeSector.id;
              return (
                <button
                  key={sector.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveSectorId(sector.id)}
                  className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {sector.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2-Column Sector Detail + Adjacent Proof & Testimonial */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Workflows */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-7 sm:p-8 flex flex-col justify-between gap-8">
            <div>
              <p className="text-xs font-medium text-slate-500 mb-2">
                Recommended tier: {activeSector.recommendedTier}
              </p>
              <h3 className="text-2xl font-bold tracking-tight text-slate-950 text-balance mb-3">
                {activeSector.headline}
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-slate-600 mb-8">
                {activeSector.summary}
              </p>

              <div className="divide-y divide-slate-100 border-t border-slate-100">
                {activeSector.workflows.map((wf, idx) => (
                  <div key={wf.title} className="py-4 first:pt-5 last:pb-0 flex gap-4">
                    <span className="font-mono text-xs font-semibold text-[#0B39A8] pt-1 shrink-0 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <div>
                      <h4 className="text-sm sm:text-base font-semibold text-slate-950 mb-1">
                        {wf.title}
                      </h4>
                      <p className="text-sm leading-relaxed text-slate-600">{wf.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-500">
                Compare student quotas, exam caps, and dedicated hosting options.
              </span>
              <button
                type="button"
                onClick={onJumpToPricing}
                className="text-sm font-semibold text-[#0B39A8] hover:text-[#082B82] whitespace-nowrap shrink-0 cursor-pointer underline-offset-4 hover:underline"
              >
                See Matching Plan
              </button>
            </div>
          </div>

          {/* Right: Adjacent Quantitative Proof + Attributable Testimonial */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-7 sm:p-8 flex flex-col justify-between gap-8">
            <div className="pb-7 border-b border-slate-200">
              <p className="text-xs font-medium text-slate-500 mb-2">Verified Field Outcome</p>
              <p className="text-3xl sm:text-4xl font-bold font-mono tabular-nums tracking-tight text-[#0B39A8] mb-2">
                {activeSector.proofMetric}
              </p>
              <p className="text-sm leading-relaxed text-slate-600">{activeSector.proofContext}</p>
            </div>

            <blockquote className="flex-1 flex flex-col justify-between gap-6">
              <p className="text-base leading-relaxed text-slate-800">
                “{activeSector.testimonial.quote}”
              </p>

              <footer className="pt-5 border-t border-slate-100">
                <p className="text-sm font-semibold text-slate-950">
                  {activeSector.testimonial.author}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {activeSector.testimonial.role} · {activeSector.testimonial.organization}
                </p>
              </footer>
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}
