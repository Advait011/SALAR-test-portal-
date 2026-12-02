export function Footer() {
  return (
    <footer className="bg-white py-14">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-slate-200">
          <div className="md:col-span-5 space-y-3">
            <a
              href="#"
              className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-950"
            >
              <span
                className="w-6 h-6 rounded-md bg-[#0B39A8] text-white inline-flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M8 1.5L13.5 4.2V8.4C13.5 11.4 11.1 13.7 8 14.7C4.9 13.7 2.5 11.4 2.5 8.4V4.2L8 1.5Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M5.6 8.1L7.2 9.7L10.6 6.3"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              Salar Portal
            </a>
            <p className="text-sm text-slate-600 max-w-sm leading-relaxed">
              Computer-based testing, AI OCR paper ingestion, and exam analytics infrastructure by
              Salar Tech for coaching institutes, schools, universities, and hiring teams.
            </p>
            <p className="text-xs text-slate-500">
              Multi-Tenant &amp; Dedicated Campus Deployments · Transparent INR Billing
            </p>
          </div>

          <div className="md:col-span-2 space-y-2.5 text-sm">
            <p className="font-semibold text-slate-950">Platform</p>
            <ul className="space-y-2 text-slate-600">
              <li>
                <a href="#platform" className="hover:text-slate-950 transition-colors">
                  CBT Engine
                </a>
              </li>
              <li>
                <a href="#platform" className="hover:text-slate-950 transition-colors">
                  Question Bank &amp; AI OCR
                </a>
              </li>
              <li>
                <a href="#live-demo" className="hover:text-slate-950 transition-colors">
                  Live Sandbox
                </a>
              </li>
              <li>
                <a href="#platform" className="hover:text-slate-950 transition-colors">
                  Custom Branding
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-2.5 text-sm">
            <p className="font-semibold text-slate-950">Solutions</p>
            <ul className="space-y-2 text-slate-600">
              <li>
                <a href="#solutions" className="hover:text-slate-950 transition-colors">
                  Coaching Institutes
                </a>
              </li>
              <li>
                <a href="#solutions" className="hover:text-slate-950 transition-colors">
                  Universities &amp; Schools
                </a>
              </li>
              <li>
                <a href="#solutions" className="hover:text-slate-950 transition-colors">
                  Corporate Hiring
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="font-semibold text-slate-950">Plans &amp; Support</p>
            <ul className="space-y-2 text-slate-600">
              <li>
                <a href="#pricing" className="hover:text-slate-950 transition-colors">
                  Starter Institute — ₹2,299/mo
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-slate-950 transition-colors">
                  Pro Academy — ₹4,999/mo
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-slate-950 transition-colors">
                  Enterprise Campus — ₹13,999/mo
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-slate-950 transition-colors">
                  Request Custom Override
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Salar Tech. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#pricing" className="hover:text-slate-900 transition-colors">
              Pricing Terms
            </a>
            <a href="#platform" className="hover:text-slate-900 transition-colors">
              Data Isolation
            </a>
            <a href="#contact" className="hover:text-slate-900 transition-colors">
              Onboarding Support
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
