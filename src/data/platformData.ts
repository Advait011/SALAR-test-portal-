export type BillingCycle = 'monthly' | 'quarterly' | 'yearly';

export type PlanId = 'starter' | 'pro' | 'enterprise';

export interface PricingPlan {
  id: PlanId;
  tierLabel: string;
  name: string;
  deploymentLabel: string;
  recommended?: boolean;
  description: string;
  pricing: {
    monthly: number;
    quarterly: number;
    yearly: number;
  };
  limits: {
    students: number;
    exams: number;
    storageGb: number;
  };
  features: string[];
  addons: {
    per100Students: number;
    per10GbStorage: number;
  };
  ctaLabel: string;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'starter',
    tierLabel: 'Starter',
    name: 'Starter Institute',
    deploymentLabel: 'Multi-Tenant',
    description:
      'For emerging coaching batches up to 150 students with core CBT examination workflows.',
    pricing: {
      monthly: 2299,
      quarterly: 5499,
      yearly: 15999,
    },
    limits: {
      students: 150,
      exams: 40,
      storageGb: 2,
    },
    features: [
      'Basic Exam Management',
      'Standard Analytics',
      'CBT Engine',
      '2 GB Storage',
    ],
    addons: {
      per100Students: 699,
      per10GbStorage: 499,
    },
    ctaLabel: 'Choose Starter Institute',
  },
  {
    id: 'pro',
    tierLabel: 'Pro',
    name: 'Pro Academy',
    deploymentLabel: 'Multi-Tenant',
    recommended: true,
    description:
      'Full-featured coaching institute platform with Question Bank, AI OCR, PDF/Image uploads & custom branding.',
    pricing: {
      monthly: 4999,
      quarterly: 13999,
      yearly: 25999,
    },
    limits: {
      students: 1000,
      exams: 250,
      storageGb: 15,
    },
    features: [
      'Advanced Exam Management',
      'Question Bank & AI OCR',
      'PDF & Image Uploads',
      'Advanced Analytics',
      'Custom Branding',
      '15 GB Storage',
    ],
    addons: {
      per100Students: 499,
      per10GbStorage: 399,
    },
    ctaLabel: 'Start Pro Academy',
  },
  {
    id: 'enterprise',
    tierLabel: 'Enterprise',
    name: 'Enterprise Campus',
    deploymentLabel: 'Dedicated Allowed',
    description:
      'Dedicated infrastructure deployment, custom SLA, priority support & isolated storage for large institutions.',
    pricing: {
      monthly: 13999,
      quarterly: 19999,
      yearly: 45000,
    },
    limits: {
      students: 5000,
      exams: 2000,
      storageGb: 100,
    },
    features: [
      'Dedicated Deployment Option',
      'Infrastructure Monitoring',
      'Priority Support',
      'Custom Integrations & Domain SSL',
      '100 GB Isolated Storage',
    ],
    addons: {
      per100Students: 399,
      per10GbStorage: 299,
    },
    ctaLabel: 'Configure Enterprise Campus',
  },
];

export interface ComparisonRow {
  category: string;
  feature: string;
  starter: string;
  pro: string;
  enterprise: string;
}

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    category: 'Capacity & Hosting',
    feature: 'Active student capacity',
    starter: '150 students',
    pro: '1,000 students',
    enterprise: '5,000 students',
  },
  {
    category: 'Capacity & Hosting',
    feature: 'Exam papers & test series',
    starter: '40 exams',
    pro: '250 exams',
    enterprise: '2,000 exams',
  },
  {
    category: 'Capacity & Hosting',
    feature: 'Media & paper storage',
    starter: '2 GB shared',
    pro: '15 GB shared',
    enterprise: '100 GB isolated',
  },
  {
    category: 'Capacity & Hosting',
    feature: 'Deployment architecture',
    starter: 'Multi-Tenant',
    pro: 'Multi-Tenant',
    enterprise: 'Dedicated Allowed',
  },
  {
    category: 'Authoring & CBT Engine',
    feature: 'CBT examination interface & section timers',
    starter: 'Included',
    pro: 'Included',
    enterprise: 'Included',
  },
  {
    category: 'Authoring & CBT Engine',
    feature: 'Question Bank & AI OCR ingestion',
    starter: 'Manual entry',
    pro: 'Included',
    enterprise: 'Included',
  },
  {
    category: 'Authoring & CBT Engine',
    feature: 'Bulk PDF & Image question uploads',
    starter: 'Not included',
    pro: 'Included',
    enterprise: 'Included',
  },
  {
    category: 'Security & Branding',
    feature: 'Honest Respondent tab-lock & shuffling',
    starter: 'Standard',
    pro: 'Advanced',
    enterprise: 'Advanced + Monitoring',
  },
  {
    category: 'Security & Branding',
    feature: 'White-label portal & custom domain SSL',
    starter: 'Salar subdomain',
    pro: 'Custom branding',
    enterprise: 'Custom domain + SSL',
  },
  {
    category: 'Analytics & Support',
    feature: 'Performance analytics & rank lists',
    starter: 'Standard Analytics',
    pro: 'Advanced Analytics',
    enterprise: 'Campus-wide + API Export',
  },
  {
    category: 'Analytics & Support',
    feature: 'Support & SLA commitment',
    starter: 'Email support',
    pro: 'Business hours support',
    enterprise: 'Priority Support & Custom SLA',
  },
  {
    category: 'Flexible Add-Ons',
    feature: 'Additional 100 student seats',
    starter: '+₹699 / block',
    pro: '+₹499 / block',
    enterprise: '+₹399 / block',
  },
  {
    category: 'Flexible Add-Ons',
    feature: 'Additional 10 GB storage',
    starter: '+₹499 / block',
    pro: '+₹399 / block',
    enterprise: '+₹299 / block',
  },
];

export interface DemoQuestion {
  id: number;
  subject: string;
  difficulty: 'Easy' | 'Moderate' | 'Challenging';
  marks: { correct: number; negative: number };
  stem: string;
  equation?: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation: string;
}

export const DEMO_QUESTIONS: DemoQuestion[] = [
  {
    id: 1,
    subject: 'Physics · Kinematics',
    difficulty: 'Moderate',
    marks: { correct: 4, negative: 1 },
    stem: 'A projectile is launched from level ground with initial speed u at an angle θ to the horizontal. If the maximum height attained is equal to one-fourth of the horizontal range, what is the value of tan θ?',
    equation: 'H = R / 4   where   H = (u² sin²θ) / 2g',
    options: [
      { id: 'A', text: 'tan θ = 1' },
      { id: 'B', text: 'tan θ = 2' },
      { id: 'C', text: 'tan θ = 1 / 2' },
      { id: 'D', text: 'tan θ = 4' },
    ],
    correctOptionId: 'A',
    explanation:
      'Since H / R = (tan θ) / 4, setting H = R / 4 directly yields tan θ = 1, meaning θ = 45°.',
  },
  {
    id: 2,
    subject: 'Mathematics · Calculus',
    difficulty: 'Easy',
    marks: { correct: 4, negative: 1 },
    stem: 'Evaluate the definite integral of f(x) = 3x² + 2x over the closed interval [1, 3].',
    equation: '∫₁³ (3x² + 2x) dx',
    options: [
      { id: 'A', text: '28' },
      { id: 'B', text: '32' },
      { id: 'C', text: '34' },
      { id: 'D', text: '36' },
    ],
    correctOptionId: 'C',
    explanation:
      'The antiderivative is x³ + x². Evaluating from 1 to 3 gives (27 + 9) − (1 + 1) = 36 − 2 = 34.',
  },
  {
    id: 3,
    subject: 'Chemistry · Chemical Bonding',
    difficulty: 'Moderate',
    marks: { correct: 4, negative: 1 },
    stem: 'Which of the following molecules exhibits sp³d hybridization on the central atom with a trigonal bipyramidal electron geometry?',
    options: [
      { id: 'A', text: 'SF₆' },
      { id: 'B', text: 'PCl₅' },
      { id: 'C', text: 'BF₃' },
      { id: 'D', text: 'CH₄' },
    ],
    correctOptionId: 'B',
    explanation:
      'PCl₅ has 5 bonding pairs and 0 lone pairs around phosphorus, resulting in sp³d hybridization and trigonal bipyramidal geometry.',
  },
  {
    id: 4,
    subject: 'Logical Reasoning · Data Sufficiency',
    difficulty: 'Challenging',
    marks: { correct: 4, negative: 1 },
    stem: 'A coaching batch of 120 students takes a computer-based mock test. The average score of the top 40 students is 82, and the average score of the remaining 80 students is 58. What is the overall batch average?',
    options: [
      { id: 'A', text: '64.0' },
      { id: 'B', text: '66.0' },
      { id: 'C', text: '68.0' },
      { id: 'D', text: '70.0' },
    ],
    correctOptionId: 'B',
    explanation:
      'Weighted average = (40 × 82 + 80 × 58) / 120 = (3280 + 4640) / 120 = 7920 / 120 = 66.0.',
  },
];

export interface OcrSampleTemplate {
  id: string;
  title: string;
  sourceFile: string;
  sourceMeta: string;
  rawLines: string[];
  parsedItems: {
    number: string;
    topic: string;
    question: string;
    options: string[];
    answerKey: string;
    marking: string;
  }[];
}

export const OCR_SAMPLES: OcrSampleTemplate[] = [
  {
    id: 'jee-physics',
    title: 'JEE Main Physics Mock',
    sourceFile: 'Phase2_Mechanics_Paper_Scan.pdf',
    sourceMeta: '300 DPI PDF · 30 Questions · LaTeX Auto-Parsed',
    rawLines: [
      'Q14. Two blocks of masses 4 kg and 6 kg are connected by a light string passing over a frictionless pulley.',
      'Find the acceleration of the system (take g = 10 m/s^2).',
      '(A) 1.5 m/s^2   (B) 2.0 m/s^2   (C) 2.5 m/s^2   (D) 4.0 m/s^2',
      'Ans: (B) | Scheme: +4 / -1',
    ],
    parsedItems: [
      {
        number: 'Q14',
        topic: 'Laws of Motion',
        question:
          'Two blocks of masses 4 kg and 6 kg are connected by a light string over a frictionless pulley. Find the acceleration of the system (g = 10 m/s²).',
        options: ['A. 1.5 m/s²', 'B. 2.0 m/s²', 'C. 2.5 m/s²', 'D. 4.0 m/s²'],
        answerKey: 'Option B',
        marking: '+4 / −1',
      },
    ],
  },
  {
    id: 'neet-bio',
    title: 'NEET Biology Diagram Set',
    sourceFile: 'Plant_Physiology_Test08.png',
    sourceMeta: 'High-Res Image Upload · 45 Questions · Diagram Preserved',
    rawLines: [
      'Q22. During non-cyclic photophosphorylation in chloroplasts, the primary electron donor to Photosystem II is:',
      '(1) Water molecule (H2O)   (2) Plastoquinone',
      '(3) NADPH                  (4) Cytochrome b6f',
      'Key: (1) | Marks: +4 / -1',
    ],
    parsedItems: [
      {
        number: 'Q22',
        topic: 'Photosynthesis in Higher Plants',
        question:
          'During non-cyclic photophosphorylation in chloroplasts, the primary electron donor to Photosystem II is:',
        options: [
          'A. Water molecule (H₂O)',
          'B. Plastoquinone',
          'C. NADPH',
          'D. Cytochrome b₆f',
        ],
        answerKey: 'Option A',
        marking: '+4 / −1',
      },
    ],
  },
  {
    id: 'corp-aptitude',
    title: 'Campus Placement Aptitude',
    sourceFile: 'Graduate_Screening_2026.pdf',
    sourceMeta: 'Multi-Section PDF · 60 Questions · Time-Locked',
    rawLines: [
      'Q08. A server processes 450 requests in 18 seconds. How many requests will 3 identical servers process in 2 minutes?',
      'A) 6,000   B) 7,500   C) 9,000   D) 10,500',
      'Answer: C | Weight: +2 / 0',
    ],
    parsedItems: [
      {
        number: 'Q08',
        topic: 'Quantitative Aptitude',
        question:
          'A server processes 450 requests in 18 seconds. How many requests will 3 identical servers process in 2 minutes?',
        options: ['A. 6,000', 'B. 7,500', 'C. 9,000', 'D. 10,500'],
        answerKey: 'Option C',
        marking: '+2 / 0',
      },
    ],
  },
];

export interface SectorSolution {
  id: 'coaching' | 'universities' | 'corporate';
  label: string;
  headline: string;
  summary: string;
  recommendedTier: string;
  workflows: { title: string; detail: string }[];
  proofMetric: string;
  proofContext: string;
  testimonial: {
    quote: string;
    author: string;
    role: string;
    organization: string;
  };
}

export const SECTOR_SOLUTIONS: SectorSolution[] = [
  {
    id: 'coaching',
    label: 'Coaching Institutes',
    headline: 'Replicate NTA & competitive CBT exams for every weekly test batch.',
    summary:
      'Run JEE, NEET, MHT-CET, GATE, and banking mock test series under your academy logo. Convert typed or scanned faculty test papers into live online tests in under 10 minutes with AI OCR.',
    recommendedTier: 'Starter Institute or Pro Academy',
    workflows: [
      {
        title: 'Authentic NTA-style CBT screen',
        detail:
          'Color-coded question palette, Mark for Review states, section switching, and automated +4 / −1 negative marking.',
      },
      {
        title: 'AI OCR paper-to-portal import',
        detail:
          'Upload existing Word, PDF, or photo test sheets and automatically preserve equations, diagrams, and answer keys.',
      },
      {
        title: 'Instant rank & parent-ready scorecards',
        detail:
          'Generate All-Batch Rank, subject percentile, and time-spent-per-question diagnostics seconds after submission.',
      },
    ],
    proofMetric: '48 hrs → 90 sec',
    proofContext: 'Result publication turnaround across 840 weekly JEE mock test students',
    testimonial: {
      quote:
        'Before moving to Salar Portal, our faculty spent every Sunday evening scanning OMR sheets and manually calculating rank lists. Now we upload our PDF paper through AI OCR on Friday and students receive full topic-wise accuracy reports ninety seconds after the Sunday test closes.',
      author: 'Rajeshwar Kulkarni',
      role: 'Academic Director',
      organization: 'Sankalp Science Academy, Pune',
    },
  },
  {
    id: 'universities',
    label: 'Universities & Schools',
    headline: 'Conduct concurrent semester and entrance exams with isolated reliability.',
    summary:
      'Administer internal assessments, mid-terms, and multi-department entrance tests across thousands of seats with browser lockdown, randomized question pools, and dedicated campus deployment.',
    recommendedTier: 'Pro Academy or Enterprise Campus',
    workflows: [
      {
        title: 'Honest Respondent browser enforcement',
        detail:
          'Fullscreen exam lock, real-time tab-switch logging, copy-paste disablement, and configurable violation thresholds.',
      },
      {
        title: 'Unique randomized paper sets',
        detail:
          'Draw balanced questions by chapter weightage and difficulty so neighboring desks never share identical sequences.',
      },
      {
        title: 'Dedicated domain SSL & isolated storage',
        detail:
          'Deploy on exams.yourcampus.edu with 100 GB isolated storage, infrastructure monitoring, and guaranteed exam-day uptime.',
      },
    ],
    proofMetric: '3,400 concurrent seats',
    proofContext: 'Zero downtime across 14 engineering department semester examinations in 2026',
    testimonial: {
      quote:
        'Running simultaneous first-year engineering assessments used to overwhelm our internal LMS. With Enterprise Campus dedicated deployment and isolated storage, 3,400 students completed their exams smoothly with full audit trails for every submission.',
      author: 'Dr. Meenakshi Deshmukh',
      role: 'Controller of Examinations',
      organization: 'Vidya Vardhini Institute of Technology',
    },
  },
  {
    id: 'corporate',
    label: 'Corporate Hiring & L&D',
    headline: 'Screen technical candidates and certify internal teams with objective scores.',
    summary:
      'Replace inconsistent manual interviews and compliance spreadsheets with timed aptitude assessments, role-specific skill tests, and automated candidate ranking.',
    recommendedTier: 'Pro Academy or Enterprise Campus',
    workflows: [
      {
        title: 'Pre-employment screening links',
        detail:
          'Distribute time-windowed assessment invites to campus hiring cohorts with automatic shortlist thresholds.',
      },
      {
        title: 'Compliance & onboarding certification',
        detail:
          'Track quarterly policy training retention and export audit-ready completion logs per department.',
      },
      {
        title: 'Custom integrations & branded portals',
        detail:
          'Present a cohesive company assessment experience with custom branding, webhooks, and priority enterprise support.',
      },
    ],
    proofMetric: '62% faster shortlisting',
    proofContext: 'Reduction in engineering screening hours across 1,800 campus applicants',
    testimonial: {
      quote:
        'During our annual graduate hiring drive, our engineers used to review hundreds of paper aptitude tests manually. Salar Portal automated scoring, flagged tab switches transparently, and gave our hiring managers ranked candidate sheets the same afternoon.',
      author: 'Siddharth Menon',
      role: 'Head of Talent Acquisition',
      organization: 'Kinetix Systems India',
    },
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Can we start on Monthly billing and switch to Quarterly or Yearly later?',
    answer:
      'Yes. Institutes frequently start with a Monthly Starter Institute or Pro Academy subscription for an initial batch and upgrade to Yearly billing once admissions scale—saving up to 57% on Pro Academy and 73% on Enterprise Campus.',
  },
  {
    question: 'How do extra student and storage add-ons work when batch size grows?',
    answer:
      'You never have to jump tiers mid-season for a small surge. Add extra capacity in clean blocks anytime: +100 students starts at ₹699 on Starter, ₹499 on Pro, and ₹399 on Enterprise; +10 GB storage starts at ₹499 on Starter, ₹399 on Pro, and ₹299 on Enterprise.',
  },
  {
    question: 'How accurate is the AI OCR & PDF/Image question upload in Pro Academy?',
    answer:
      'Our AI OCR pipeline is trained on Indian competitive exam layouts (JEE, NEET, CET, SSC) and academic PDFs. It parses multi-column layouts, mathematical equations, chemical formulas, and embedded diagrams directly into editable CBT questions before you publish.',
  },
  {
    question: 'What is the difference between Multi-Tenant and Dedicated Deployment?',
    answer:
      'Starter Institute and Pro Academy run on our high-availability Multi-Tenant cloud with strict logical separation and fast setup. Enterprise Campus unlocks Dedicated Deployment with isolated compute, 100 GB isolated storage, custom domain SSL, infrastructure monitoring, and custom SLAs.',
  },
  {
    question: 'Do students need to install an app to take CBT exams?',
    answer:
      'No downloads are required. Students sign in through any modern desktop, Chromebook, tablet, or mobile browser using their institute portal URL, with Honest Respondent fullscreen and tab-monitoring safeguards built directly into the browser session.',
  },
];

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
