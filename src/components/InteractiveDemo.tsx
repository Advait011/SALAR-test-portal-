import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Flag,
  RotateCcw,
  FileUp,
  ArrowRight,
  Check,
  XCircle,
} from 'lucide-react';
import { DEMO_QUESTIONS, OCR_SAMPLES } from '../data/platformData';

type DemoMode = 'cbt' | 'ocr';

export function InteractiveDemo() {
  const [mode, setMode] = useState<DemoMode>('cbt');

  // CBT Exam Sandbox State
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [markedForReview, setMarkedForReview] = useState<Record<number, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(12 * 60); // 12:00 timer

  // AI OCR Importer Preview State
  const [selectedOcrId, setSelectedOcrId] = useState<string>(OCR_SAMPLES[0].id);

  useEffect(() => {
    if (mode !== 'cbt' || submitted) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, submitted]);

  const currentQuestion = DEMO_QUESTIONS[currentIdx];
  const activeOcr = OCR_SAMPLES.find((s) => s.id === selectedOcrId) ?? OCR_SAMPLES[0];

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleSelectOption = (optionId: string) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionId }));
  };

  const handleClearResponse = () => {
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[currentQuestion.id];
      return next;
    });
  };

  const handleToggleReview = () => {
    setMarkedForReview((prev) => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id],
    }));
  };

  const handleNext = () => {
    if (currentIdx < DEMO_QUESTIONS.length - 1) {
      setCurrentIdx((prev) => prev + 1);
    }
  };

  const handleResetDemo = () => {
    setAnswers({});
    setMarkedForReview({});
    setSubmitted(false);
    setCurrentIdx(0);
    setSecondsLeft(12 * 60);
  };

  // Compute Scorecard
  const scorecard = DEMO_QUESTIONS.reduce(
    (acc, q) => {
      const chosen = answers[q.id];
      if (!chosen) {
        acc.unattempted += 1;
      } else if (chosen === q.correctOptionId) {
        acc.correct += 1;
        acc.score += q.marks.correct;
      } else {
        acc.incorrect += 1;
        acc.score -= q.marks.negative;
      }
      acc.maxScore += q.marks.correct;
      return acc;
    },
    { correct: 0, incorrect: 0, unattempted: 0, score: 0, maxScore: 0 }
  );

  const attemptedCount = scorecard.correct + scorecard.incorrect;
  const accuracyPct =
    attemptedCount > 0 ? Math.round((scorecard.correct / attemptedCount) * 100) : 0;

  return (
    <section id="live-demo" className="py-20 lg:py-24 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header + Mode Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#0B39A8] mb-3">
              Interactive Product Sandbox · Try Before Onboarding
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 text-balance mb-3">
              Experience the student CBT engine and AI OCR workflow live.
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Answer sample questions below to see negative marking and instant rank analytics, or
              inspect how raw PDF papers convert into structured online exams.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Live demo modes"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start lg:self-end shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'cbt'}
              onClick={() => setMode('cbt')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'cbt'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Student CBT Exam
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'ocr'}
              onClick={() => setMode('ocr')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'ocr'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              AI OCR Paper Importer
            </button>
          </div>
        </div>

        {/* Mode 1: Playable CBT Exam */}
        {mode === 'cbt' && (
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            {/* Exam Top Strip */}
            <div className="bg-[#F8FAFC] border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
              <div className="text-sm text-slate-700">
                <span className="font-semibold text-slate-950">Sample Competitive Mock Test</span>
                <span className="mx-2 text-slate-400" aria-hidden="true">
                  ·
                </span>
                <span className="text-slate-600">4 Questions · Scheme: +4 correct, −1 wrong</span>
              </div>

              <div className="flex items-center gap-5">
                <div className="inline-flex items-center gap-1.5 text-sm font-mono tabular-nums font-semibold text-slate-950">
                  <Clock className="w-4 h-4 text-[#0B39A8]" aria-hidden="true" />
                  <span>{formatTimer(secondsLeft)}</span>
                </div>

                {submitted ? (
                  <button
                    type="button"
                    onClick={handleResetDemo}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Retake Sample Test
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSubmitted(true)}
                    className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0B39A8] hover:bg-[#082B82] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Submit Test
                  </button>
                )}
              </div>
            </div>

            {!submitted ? (
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Main Question Canvas */}
                <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-8 border-b lg:border-b-0 lg:border-r border-slate-200">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-5">
                      <span>
                        Question {currentQuestion.id} of {DEMO_QUESTIONS.length} ·{' '}
                        {currentQuestion.subject}
                      </span>
                      <span className="font-mono tabular-nums">
                        {currentQuestion.difficulty} · +{currentQuestion.marks.correct} / −
                        {currentQuestion.marks.negative}
                      </span>
                    </div>

                    <p className="text-base sm:text-lg font-medium text-slate-950 leading-relaxed mb-5">
                      {currentQuestion.stem}
                    </p>

                    {currentQuestion.equation && (
                      <div className="mb-6 px-4 py-3 rounded-lg bg-[#F8FAFC] border border-slate-200 font-mono text-sm text-slate-800">
                        {currentQuestion.equation}
                      </div>
                    )}

                    <div className="space-y-3">
                      {currentQuestion.options.map((option) => {
                        const isSelected = answers[currentQuestion.id] === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => handleSelectOption(option.id)}
                            className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-lg border text-left transition-colors duration-150 cursor-pointer ${
                              isSelected
                                ? 'border-[#0B39A8] bg-[#0B39A8]/[0.05] text-slate-950 font-medium'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50/70'
                            }`}
                          >
                            <span
                              className={`w-7 h-7 rounded-md text-xs font-mono font-semibold inline-flex items-center justify-center shrink-0 ${
                                isSelected
                                  ? 'bg-[#0B39A8] text-white'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {option.id}
                            </span>
                            <span className="text-sm sm:text-base">{option.text}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bottom Exam Controls */}
                  <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleToggleReview}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          markedForReview[currentQuestion.id]
                            ? 'border-amber-500 bg-amber-50 text-amber-900'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <Flag className="w-3.5 h-3.5" />
                        {markedForReview[currentQuestion.id]
                          ? 'Marked for Review'
                          : 'Mark for Review'}
                      </button>

                      <button
                        type="button"
                        onClick={handleClearResponse}
                        disabled={!answers[currentQuestion.id]}
                        className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-950 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Clear Response
                      </button>
                    </div>

                    <div className="flex items-center gap-2.5">
                      {currentIdx < DEMO_QUESTIONS.length - 1 ? (
                        <button
                          type="button"
                          onClick={handleNext}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#0B39A8] hover:bg-[#082B82] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Save &amp; Next
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSubmitted(true)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#047857] hover:bg-[#065F46] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Finish &amp; View Scorecard
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Sidebar: Question Palette */}
                <div className="lg:col-span-4 bg-[#F8FAFC] p-6 sm:p-8 flex flex-col justify-between gap-6">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-950 mb-4">Question Palette</h3>

                    <div className="grid grid-cols-4 gap-2.5 mb-6">
                      {DEMO_QUESTIONS.map((q, index) => {
                        const isAnswered = Boolean(answers[q.id]);
                        const isReview = Boolean(markedForReview[q.id]);
                        const isCurrent = index === currentIdx;

                        let styleClass =
                          'bg-white border-slate-200 text-slate-700 hover:border-slate-400';
                        if (isReview) {
                          styleClass = 'bg-amber-50 border-amber-500 text-amber-900 font-semibold';
                        } else if (isAnswered) {
                          styleClass = 'bg-[#047857] border-[#047857] text-white font-semibold';
                        }

                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => setCurrentIdx(index)}
                            aria-label={`Go to question ${q.id}`}
                            className={`h-11 rounded-lg border font-mono text-sm tabular-nums transition-all cursor-pointer ${styleClass} ${
                              isCurrent ? 'ring-2 ring-offset-2 ring-[#0B39A8]' : ''
                            }`}
                          >
                            {String(q.id).padStart(2, '0')}
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-2.5 pt-4 border-t border-slate-200 text-xs text-slate-600">
                      <div className="flex items-center justify-between">
                        <span>Answered</span>
                        <span className="font-mono tabular-nums font-semibold text-[#047857]">
                          {Object.keys(answers).length}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Marked for Review</span>
                        <span className="font-mono tabular-nums font-semibold text-amber-800">
                          {Object.values(markedForReview).filter(Boolean).length}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Not Answered</span>
                        <span className="font-mono tabular-nums font-semibold text-slate-900">
                          {DEMO_QUESTIONS.length - Object.keys(answers).length}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-slate-500 pt-4 border-t border-slate-200">
                    In production portals, tab switches, fullscreen exits, and per-question response
                    durations are automatically captured in the proctor report.
                  </p>
                </div>
              </div>
            ) : (
              /* Instant Automated Scorecard View */
              <div className="p-6 sm:p-8 space-y-8">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pb-8 border-b border-slate-200">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Total Score (+4 / −1)</p>
                    <p className="text-3xl font-bold font-mono tabular-nums text-[#0B39A8]">
                      {scorecard.score} / {scorecard.maxScore}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Accuracy Rate</p>
                    <p className="text-3xl font-bold font-mono tabular-nums text-slate-950">
                      {accuracyPct}%
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Correct / Wrong</p>
                    <p className="text-3xl font-bold font-mono tabular-nums text-slate-950">
                      <span className="text-[#047857]">{scorecard.correct}</span>
                      <span className="text-slate-300 mx-1">/</span>
                      <span className="text-rose-700">{scorecard.incorrect}</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Unattempted</p>
                    <p className="text-3xl font-bold font-mono tabular-nums text-slate-950">
                      {scorecard.unattempted}
                    </p>
                  </div>
                </div>

                {/* Detailed Answer Review */}
                <div className="space-y-4">
                  <h3 className="text-base font-bold text-slate-950">
                    Question-by-Question Diagnostics
                  </h3>
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                    {DEMO_QUESTIONS.map((q) => {
                      const chosen = answers[q.id];
                      const isCorrect = chosen === q.correctOptionId;
                      return (
                        <div key={q.id} className="p-4 sm:p-5 bg-white">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                            <span className="text-xs font-medium text-slate-500">
                              Q{q.id} · {q.subject}
                            </span>
                            {chosen ? (
                              isCorrect ? (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#047857]">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Correct (+{q.marks.correct})
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700">
                                  <XCircle className="w-3.5 h-3.5" />
                                  Your Answer: {chosen} · Key: {q.correctOptionId} (−
                                  {q.marks.negative})
                                </span>
                              )
                            ) : (
                              <span className="text-xs font-medium text-slate-500">
                                Skipped · Key: {q.correctOptionId} (0)
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-medium text-slate-900 mb-1.5">{q.stem}</p>
                          <p className="text-xs leading-relaxed text-slate-600">{q.explanation}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Mode 2: AI OCR Paper Importer Preview */}
        {mode === 'ocr' && (
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            {/* Template Selector Row */}
            <div className="bg-[#F8FAFC] border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <FileUp className="w-4 h-4 text-[#0B39A8]" aria-hidden="true" />
                <span>Select a sample paper to inspect OCR extraction:</span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {OCR_SAMPLES.map((sample) => {
                  const isActive = sample.id === activeOcr.id;
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => setSelectedOcrId(sample.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#0B39A8] text-white'
                          : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {sample.title}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
              {/* Left: Source Paper */}
              <div className="p-6 sm:p-8 bg-[#F8FAFC]/60">
                <div className="mb-4">
                  <p className="text-xs font-medium text-slate-500">Uploaded Source File</p>
                  <p className="text-sm font-mono font-semibold text-slate-950 mt-0.5">
                    {activeOcr.sourceFile}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{activeOcr.sourceMeta}</p>
                </div>

                <div className="bg-white rounded-lg border border-slate-200 p-5 font-mono text-xs sm:text-sm text-slate-700 space-y-3 leading-relaxed">
                  {activeOcr.rawLines.map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              </div>

              {/* Right: Parsed Structured CBT Output */}
              <div className="p-6 sm:p-8 bg-white">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-xs font-medium text-[#0B39A8]">
                      Structured Question Bank Output
                    </p>
                    <p className="text-sm font-semibold text-slate-950 mt-0.5">
                      Ready to publish in Pro Academy &amp; Enterprise Campus
                    </p>
                  </div>
                </div>

                {activeOcr.parsedItems.map((item) => (
                  <div key={item.number} className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pb-3 border-b border-slate-100">
                      <span>
                        {item.number} · {item.topic}
                      </span>
                      <span className="font-mono tabular-nums text-slate-800">
                        {item.answerKey} · {item.marking}
                      </span>
                    </div>

                    <p className="text-sm sm:text-base font-medium text-slate-950 leading-relaxed">
                      {item.question}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {item.options.map((opt) => {
                        const isKey = opt.startsWith(item.answerKey.replace('Option ', ''));
                        return (
                          <div
                            key={opt}
                            className={`px-3.5 py-2.5 rounded-lg border text-sm ${
                              isKey
                                ? 'border-[#047857] bg-[#047857]/[0.05] text-slate-950 font-medium'
                                : 'border-slate-200 bg-white text-slate-700'
                            }`}
                          >
                            {opt}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
