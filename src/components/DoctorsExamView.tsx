import { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Database,
  Eye,
  HelpCircle,
  KeyRound,
  RotateCcw,
  RotateCw,
  Sliders,
  XCircle,
} from 'lucide-react';
import {
  APPLIED_PROBLEM_PROMPT,
  DOCTOR_COMPLETIONS,
  DOCTOR_DEFINITIONS,
  DOCTOR_MCQ,
  DOCTOR_TRUE_FALSE,
} from '../data/doctorExamData';
import { DoctorProgress, LanguageMode } from '../types';
import { playClick, playError, playFlip, playSuccess } from '../utils/audio';
import { BilingualTextView } from './BilingualTextView';
import { MasteryRing } from './MasteryRing';
import { TiltCard } from './TiltCard';

interface DoctorsExamViewProps {
  lang: LanguageMode;
  progress: DoctorProgress;
  onUpdateProgress: (updater: (prev: DoctorProgress) => DoctorProgress) => void;
  onJumpToBank: () => void;
  onCelebrate: () => void;
}

export function calculateDoctorMastery(progress: DoctorProgress) {
  const defDone = DOCTOR_DEFINITIONS.filter((d) => progress.definitions[d.id]?.mastered).length;
  const mcqDone = DOCTOR_MCQ.filter((q) => progress.mcq[q.id] === q.correctKey).length;
  const compDone = DOCTOR_COMPLETIONS.filter((c) => progress.completions[c.id]?.correct).length;
  const tfDone = DOCTOR_TRUE_FALSE.filter((t) => progress.trueFalse[t.id]?.isCorrect).length;
  const appliedDone =
    (progress.applied.part1Correct ? 1 : 0) +
    (progress.applied.part2Correct ? 1 : 0) +
    (progress.applied.part3Correct ? 1 : 0);

  const completed = defDone + mcqDone + compDone + tfDone + appliedDone;
  const total =
    DOCTOR_DEFINITIONS.length +
    DOCTOR_MCQ.length +
    DOCTOR_COMPLETIONS.length +
    DOCTOR_TRUE_FALSE.length +
    3;

  return {
    defDone,
    mcqDone,
    compDone,
    tfDone,
    appliedDone,
    completed,
    total,
    percent: Math.round((completed / total) * 100),
  };
}

export function DoctorsExamView({
  lang,
  progress,
  onUpdateProgress,
  onJumpToBank,
  onCelebrate,
}: DoctorsExamViewProps) {
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [showSteps, setShowSteps] = useState<boolean>(true);

  // Applied problem interactive simulator state
  const [simRecords, setSimRecords] = useState<number>(50000);
  const [simKbPerRecord, setSimKbPerRecord] = useState<number>(2);

  const stats = calculateDoctorMastery(progress);

  const toggleFlip = (id: string) => {
    playFlip();
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleHint = (id: string) => {
    playClick();
    setOpenHints((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleDefTextChange = (id: string, value: string, keywords: string[], keywordsAr: string[]) => {
    const lower = value.toLowerCase();
    const matchedEn = keywords.filter((kw) => lower.includes(kw.toLowerCase()));
    const matchedAr = keywordsAr.filter((kw) => value.includes(kw));
    const ratio = Math.min(
      1,
      Math.max(matchedEn.length / Math.max(1, keywords.length), matchedAr.length / Math.max(1, keywordsAr.length)),
    );

    onUpdateProgress((prev) => ({
      ...prev,
      definitions: {
        ...prev.definitions,
        [id]: {
          mastered: prev.definitions[id]?.mastered || false,
          userText: value,
          matchedRatio: ratio,
        },
      },
    }));
  };

  const handleToggleDefMastered = (id: string) => {
    const currentlyMastered = !!progress.definitions[id]?.mastered;
    if (!currentlyMastered) {
      playSuccess();
    } else {
      playClick();
    }
    onUpdateProgress((prev) => {
      const existing = prev.definitions[id] || { mastered: false, userText: '', matchedRatio: 0 };
      const next = {
        ...prev,
        definitions: {
          ...prev.definitions,
          [id]: { ...existing, mastered: !currentlyMastered },
        },
      };
      if (!currentlyMastered && calculateDoctorMastery(next).percent === 100) {
        onCelebrate();
      }
      return next;
    });
  };

  const handleSelectMcq = (id: string, key: 'a' | 'b' | 'c' | 'd', correctKey: 'a' | 'b' | 'c' | 'd') => {
    if (key === correctKey) {
      playSuccess();
    } else {
      playError();
    }
    onUpdateProgress((prev) => {
      const next = {
        ...prev,
        mcq: { ...prev.mcq, [id]: key },
      };
      if (key === correctKey && calculateDoctorMastery(next).percent === 100) {
        onCelebrate();
      }
      return next;
    });
  };

  const handleCompletionCheck = (id: string, rawVal: string, aliases: string[]) => {
    const normalized = rawVal.trim().toLowerCase().replace(/[.,!?()]/g, '');
    const isCorrect =
      normalized.length > 0 &&
      aliases.some((alias) => normalized === alias.toLowerCase() || normalized.includes(alias.toLowerCase()));
    if (isCorrect) playSuccess();
    else playError();

    onUpdateProgress((prev) => {
      const next = {
        ...prev,
        completions: {
          ...prev.completions,
          [id]: { value: rawVal, correct: isCorrect, revealed: prev.completions[id]?.revealed || false },
        },
      };
      if (isCorrect && calculateDoctorMastery(next).percent === 100) {
        onCelebrate();
      }
      return next;
    });
  };

  const handleCompletionReveal = (id: string) => {
    playFlip();
    onUpdateProgress((prev) => ({
      ...prev,
      completions: {
        ...prev.completions,
        [id]: {
          value: prev.completions[id]?.value || '',
          correct: prev.completions[id]?.correct || false,
          revealed: true,
        },
      },
    }));
  };

  const handleTfCheck = (
    id: string,
    selected: boolean,
    correctionText: string,
    actualIsTrue: boolean,
    requiredKeywords: string[],
  ) => {
    const boolOk = selected === actualIsTrue;
    const lower = correctionText.toLowerCase();
    const hasReason =
      actualIsTrue ||
      requiredKeywords.some((kw) => lower.includes(kw.toLowerCase()) || correctionText.includes(kw));
    const isCorrect = boolOk && (actualIsTrue || hasReason);

    if (isCorrect) playSuccess();
    else playError();

    onUpdateProgress((prev) => {
      const next = {
        ...prev,
        trueFalse: {
          ...prev.trueFalse,
          [id]: { selected, correctionText, checked: true, isCorrect },
        },
      };
      if (isCorrect && calculateDoctorMastery(next).percent === 100) {
        onCelebrate();
      }
      return next;
    });
  };

  const checkAppliedPart1 = () => {
    const num = parseFloat(progress.applied.part1Input.replace(/[^\d.]/g, ''));
    const ok = Number.isFinite(num) && num >= 9.7 && num <= 9.85;
    if (ok) playSuccess();
    else playError();
    onUpdateProgress((prev) => {
      const next = { ...prev, applied: { ...prev.applied, part1Correct: ok } };
      if (ok && calculateDoctorMastery(next).percent === 100) onCelebrate();
      return next;
    });
  };

  const checkAppliedPart2 = () => {
    const num = parseFloat(progress.applied.part2Input.replace(/[^\d.]/g, ''));
    const ok = Number.isFinite(num) && num >= 0.93 && num <= 0.98;
    if (ok) playSuccess();
    else playError();
    onUpdateProgress((prev) => {
      const next = { ...prev, applied: { ...prev.applied, part2Correct: ok } };
      if (ok && calculateDoctorMastery(next).percent === 100) onCelebrate();
      return next;
    });
  };

  const checkAppliedPart3 = () => {
    const txt = progress.applied.part3Input.toLowerCase();
    const ok =
      txt.includes('customer_id') ||
      txt.includes('customer id') ||
      txt.includes('id') ||
      txt.includes('رقم العميل') ||
      txt.includes('معرف') ||
      txt.includes('مُعرّف');
    if (ok) playSuccess();
    else playError();
    onUpdateProgress((prev) => {
      const next = {
        ...prev,
        applied: { ...prev.applied, part3Correct: ok, part3Revealed: true },
      };
      if (ok && calculateDoctorMastery(next).percent === 100) onCelebrate();
      return next;
    });
  };

  // Calculations for Applied Storage Simulator
  const base5kMb = (5000 * 2) / 1024; // 9.765625 MB
  const scaled500kMb = (500000 * 2) / 1024; // 976.5625 MB
  const scaled500kGb = scaled500kMb / 1024; // 0.95367 GB
  const simTotalKb = simRecords * simKbPerRecord;
  const simTotalMb = simTotalKb / 1024;
  const simTotalGb = simTotalMb / 1024;
  const maxBarMb = Math.max(scaled500kMb, simTotalMb, 100);

  const sectionLinks = [
    { href: '#sec-a', label: '(a) Definitions', count: `${stats.defDone}/5` },
    { href: '#sec-b', label: '(b) Multiple Choice', count: `${stats.mcqDone}/4` },
    { href: '#sec-c', label: '(c) Complete', count: `${stats.compDone}/3` },
    { href: '#sec-d', label: '(d) True / False', count: `${stats.tfDone}/3` },
    { href: '#sec-e', label: '(e) Applied Math', count: `${stats.appliedDone}/3` },
  ];

  return (
    <div className="space-y-12 animate-view-enter">
      {/* ==================== HERO BANNER ==================== */}
      <section className="pt-4 sm:pt-8">
        <TiltCard maxTilt={3.5} className="rounded-3xl surface-panel p-6 sm:p-10 shadow-xl shadow-slate-900/5 dark:shadow-black/30 overflow-hidden">
          <div className="relative z-10 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-700 dark:text-cyan-300">
                <Award className="w-4 h-4 text-amber-500" />
                <span>High-Priority Exam Set</span>
                <span aria-hidden="true" className="opacity-40">·</span>
                <span className="font-arabic">مراجعة الدكتور الأساسية</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15] text-balance">
                <span className="font-arabic block sm:inline">أسئلة الدكتور</span>
                <span className="hidden sm:inline mx-2.5 text-indigo-500">—</span>
                <span>Doctor&apos;s Exam Questions</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                {lang === 'AR'
                  ? 'أسئلة الأولوية المختارة مباشرة من الدكتور — مع بطاقات قلب ثلاثية الأبعاد، وتصحيح فوري، ومحاكاة تطبيقية لحساب سعة التخزين.'
                  : 'Curated Priority Questions Directly From the Doctor — complete with 3D flip definitions, instant MCQ and completion grading, diff-style corrections, and an interactive storage simulator.'}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#sec-a"
                  onClick={() => playClick()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors shadow-lg shadow-indigo-500/25 whitespace-nowrap"
                >
                  <span>Start Priority Review</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  onClick={() => {
                    playClick();
                    onJumpToBank();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl surface-muted text-slate-800 dark:text-slate-100 hover:border-indigo-400 dark:hover:border-indigo-500/60 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Open Full Question Bank (98)</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 pt-6 lg:pt-0 lg:pl-8">
              <div className="flex items-center gap-4">
                <MasteryRing percent={stats.percent} size={84} strokeWidth={7} label={`Doctor Exam Mastery: ${stats.percent}%`} />
                <div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {lang === 'AR' ? 'نسبة الإتقان' : 'Priority Mastery'}
                  </div>
                  <div className="text-2xl font-extrabold font-mono-tabular text-slate-900 dark:text-white">
                    {stats.completed} / {stats.total}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {stats.percent === 100
                      ? 'Exam Ready — Complete'
                      : `${stats.total - stats.completed} items remaining`}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TiltCard>

        {/* Quick Section Strip (Full-Width 5-column KPI row below hero) */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {sectionLinks.map((sec) => (
            <a
              key={sec.href}
              href={sec.href}
              onClick={() => playClick()}
              className="surface-panel rounded-xl px-4 py-3 flex items-center justify-between gap-2 hover:border-indigo-400 dark:hover:border-indigo-500/60 transition-colors"
            >
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                {sec.label}
              </span>
              <span className="text-xs font-bold font-mono-tabular text-indigo-600 dark:text-cyan-400 shrink-0">
                {sec.count}
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* ==================== SECTION (a): DEFINITIONS ==================== */}
      <section id="sec-a" className="scroll-mt-24 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              (a) Define the following terms
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 font-arabic">
              عرّف المصطلحات التالية — Click any card to flip in 3D, or type your own answer to check rubric keywords.
            </p>
          </div>
          <span className="text-sm font-mono-tabular font-semibold text-indigo-600 dark:text-cyan-400">
            {stats.defDone} / 5 mastered
          </span>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {DOCTOR_DEFINITIONS.map((item) => {
            const isFlipped = !!flippedIds[item.id];
            const entry = progress.definitions[item.id] || {
              mastered: false,
              userText: '',
              matchedRatio: 0,
            };
            const matchedCount = item.keywords.filter((kw) =>
              entry.userText.toLowerCase().includes(kw.toLowerCase()),
            ).length;

            return (
              <div
                key={item.id}
                className="surface-panel rounded-2xl p-5 space-y-4 flex flex-col justify-between"
              >
                {/* 3D Flip Card Area */}
                <div className="perspective-1200 h-[230px] sm:h-[215px]">
                  <div
                    onClick={() => toggleFlip(item.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleFlip(item.id);
                      }
                    }}
                    className={`flip-card-inner cursor-pointer ${isFlipped ? 'is-flipped' : ''}`}
                    aria-label={`Flip definition card for ${item.term.en}`}
                  >
                    {/* Front Face */}
                    <div className="flip-card-face absolute inset-0 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono-tabular font-semibold">Term {item.number} of 5</span>
                        <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-cyan-400 font-medium">
                          <RotateCw className="w-3.5 h-3.5" />
                          Flip for Model Answer
                        </span>
                      </div>

                      <div className="space-y-1.5 my-auto">
                        <BilingualTextView
                          text={item.term}
                          lang={lang}
                          enClassName="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white"
                          arClassName="text-lg font-bold text-indigo-600 dark:text-cyan-300"
                        />
                      </div>

                      <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">Hint: </span>
                        {lang === 'AR' ? item.hint.ar : item.hint.en}
                      </div>
                    </div>

                    {/* Back Face */}
                    <div className="flip-card-face flip-card-back absolute inset-0 rounded-xl bg-indigo-50/90 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-500/40 p-5 flex flex-col justify-between overflow-y-auto">
                      <div className="flex items-center justify-between text-xs text-indigo-700 dark:text-indigo-300 mb-1">
                        <span className="font-semibold">Model Definition</span>
                        <span className="inline-flex items-center gap-1">
                          <RotateCw className="w-3.5 h-3.5" />
                          Back to Term
                        </span>
                      </div>

                      <BilingualTextView
                        text={item.definition}
                        lang={lang}
                        enClassName="text-xs sm:text-[13px] text-slate-800 dark:text-slate-100 leading-snug"
                        arClassName="text-xs sm:text-[13px] text-indigo-900 dark:text-cyan-200 leading-snug"
                      />

                      <div className="pt-2 mt-2 border-t border-indigo-200/70 dark:border-indigo-500/30 text-[11px] text-slate-700 dark:text-slate-300">
                        <span className="font-semibold">Example: </span>
                        {lang === 'AR' ? item.example.ar : item.example.en}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Typed Self-Check + Rubric Keywords */}
                <div className="space-y-2.5">
                  <textarea
                    rows={2}
                    value={entry.userText}
                    onChange={(e) =>
                      handleDefTextChange(item.id, e.target.value, item.keywords, item.keywordsAr)
                    }
                    placeholder={
                      lang === 'AR'
                        ? 'اكتب تعريفك هنا للتحقق من الكلمات المفتاحية...'
                        : 'Type your definition here to check rubric keywords...'
                    }
                    className="w-full rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-1.5 text-slate-500 dark:text-slate-400">
                      <span className="font-mono-tabular font-semibold text-slate-700 dark:text-slate-300">
                        Keywords ({matchedCount}/{item.keywords.length}):
                      </span>
                      {item.keywords.map((kw) => {
                        const hit = entry.userText.toLowerCase().includes(kw.toLowerCase());
                        return (
                          <span
                            key={kw}
                            className={`transition-colors ${
                              hit
                                ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                                : 'text-slate-400 dark:text-slate-500'
                            }`}
                          >
                            {hit ? '✓ ' : ''}
                            {kw}
                          </span>
                        );
                      })}
                    </div>

                    <button
                      onClick={() => handleToggleDefMastered(item.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        entry.mastered
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-indigo-600 hover:text-white'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{entry.mastered ? 'Mastered' : 'Mark Mastered'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ==================== SECTION (b): MULTIPLE CHOICE ==================== */}
      <section id="sec-b" className="scroll-mt-24 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              (b) Choose the correct answer
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 font-arabic">
              اختر الإجابة الصحيحة — Instant validation with rationale.
            </p>
          </div>
          <span className="text-sm font-mono-tabular font-semibold text-indigo-600 dark:text-cyan-400">
            Score: {stats.mcqDone} / 4
          </span>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {DOCTOR_MCQ.map((q) => {
            const picked = progress.mcq[q.id];
            const isCorrect = picked === q.correctKey;
            const hintOpen = !!openHints[q.id];

            return (
              <div key={q.id} className="surface-panel rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-xs font-mono-tabular font-semibold text-slate-500 dark:text-slate-400">
                      Question {q.number}
                    </div>
                    <BilingualTextView
                      text={q.question}
                      lang={lang}
                      enClassName="text-[15px] font-semibold text-slate-900 dark:text-white"
                      arClassName="text-sm font-medium text-indigo-700 dark:text-cyan-300"
                    />
                  </div>
                  <button
                    onClick={() => toggleHint(q.id)}
                    aria-label="Toggle hint"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Hint</span>
                  </button>
                </div>

                {hintOpen && (
                  <div className="rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-200">
                    <BilingualTextView text={q.hint} lang={lang} />
                  </div>
                )}

                <div className="space-y-2">
                  {q.options.map((opt) => {
                    const selected = picked === opt.key;
                    const showAsCorrect = picked && opt.key === q.correctKey;
                    const showAsWrong = selected && opt.key !== q.correctKey;

                    let style =
                      'bg-slate-50 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/60 text-slate-800 dark:text-slate-200';
                    if (showAsCorrect) {
                      style =
                        'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-500 text-emerald-900 dark:text-emerald-200';
                    } else if (showAsWrong) {
                      style =
                        'bg-rose-50 dark:bg-rose-500/15 border-rose-500 text-rose-900 dark:text-rose-200';
                    }

                    return (
                      <button
                        key={opt.key}
                        onClick={() => handleSelectMcq(q.id, opt.key, q.correctKey)}
                        className={`w-full text-left rounded-xl border px-3.5 py-2.5 transition-all flex items-center justify-between gap-3 cursor-pointer ${style}`}
                      >
                        <div className="flex items-start gap-2.5 text-sm">
                          <span className="font-mono-tabular font-bold uppercase opacity-75 shrink-0">
                            {opt.key})
                          </span>
                          <BilingualTextView
                            text={{ en: opt.en, ar: opt.ar }}
                            lang={lang}
                            inline
                            enClassName="font-medium"
                          />
                        </div>
                        {showAsCorrect && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                            <CheckCircle2 className="w-4 h-4" /> Correct
                          </span>
                        )}
                        {showAsWrong && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400 shrink-0">
                            <XCircle className="w-4 h-4" /> Incorrect
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {picked && (
                  <div
                    className={`rounded-xl border px-4 py-3 text-xs space-y-1 ${
                      isCorrect
                        ? 'bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-900 dark:text-emerald-100'
                        : 'bg-rose-50/70 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30 text-rose-900 dark:text-rose-100'
                    }`}
                  >
                    <div className="font-semibold">
                      {isCorrect ? '✓ Correct answer!' : `✗ Correct answer is ${q.correctKey.toUpperCase()}`}
                    </div>
                    <BilingualTextView text={q.rationale} lang={lang} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ==================== SECTION (c): COMPLETE THE SENTENCES ==================== */}
      <section id="sec-c" className="scroll-mt-24 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              (c) Complete the sentences
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 font-arabic">
              أكمل الجمل التالية — Case-insensitive grading accepts both English and Arabic equivalents.
            </p>
          </div>
          <span className="text-sm font-mono-tabular font-semibold text-indigo-600 dark:text-cyan-400">
            {stats.compDone} / 3 correct
          </span>
        </div>

        <div className="space-y-4">
          {DOCTOR_COMPLETIONS.map((item) => {
            const entry = progress.completions[item.id] || {
              value: '',
              correct: false,
              revealed: false,
            };
            const hintOpen = !!openHints[item.id];

            return (
              <div key={item.id} className="surface-panel rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1 min-w-[240px]">
                    <div className="text-xs font-mono-tabular font-semibold text-slate-500 dark:text-slate-400">
                      Sentence {item.number}
                    </div>
                    {lang !== 'AR' && (
                      <p dir="ltr" className="text-[15px] sm:text-base font-medium text-slate-900 dark:text-white leading-relaxed">
                        {item.before.en}{' '}
                        <span className="inline-block min-w-[110px] border-b-2 border-indigo-500/70 text-center text-indigo-600 dark:text-cyan-300 font-semibold px-2">
                          {entry.correct || entry.revealed
                            ? item.canonicalAnswer.en
                            : entry.value || '______'}
                        </span>
                        {item.after.en}
                      </p>
                    )}
                    {lang !== 'EN' && (
                      <p dir="rtl" className="font-arabic text-sm sm:text-[15px] text-indigo-700 dark:text-cyan-300 leading-relaxed">
                        {item.before.ar}{' '}
                        <span className="inline-block min-w-[100px] border-b-2 border-indigo-400 text-center font-semibold px-2">
                          {entry.correct || entry.revealed
                            ? item.canonicalAnswer.ar
                            : entry.value || '______'}
                        </span>
                        {item.after.ar}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => toggleHint(item.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Hint</span>
                  </button>
                </div>

                {hintOpen && (
                  <div className="rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 px-3.5 py-2 text-xs text-amber-800 dark:text-amber-200">
                    <BilingualTextView text={item.hint} lang={lang} />
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={entry.value}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdateProgress((prev) => ({
                        ...prev,
                        completions: {
                          ...prev.completions,
                          [item.id]: { ...entry, value: val },
                        },
                      }));
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleCompletionCheck(item.id, entry.value, item.aliases);
                    }}
                    placeholder={lang === 'AR' ? 'اكتب الإجابة...' : 'Type your answer...'}
                    className="flex-1 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    onClick={() => handleCompletionCheck(item.id, entry.value, item.aliases)}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Check Answer
                  </button>
                  <button
                    onClick={() => handleCompletionReveal(item.id)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl surface-muted text-slate-700 dark:text-slate-200 text-sm font-semibold hover:border-indigo-400 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Reveal</span>
                  </button>
                </div>

                {(entry.correct || entry.revealed) && (
                  <div
                    className={`rounded-xl border px-4 py-3 text-xs space-y-1 ${
                      entry.correct
                        ? 'bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-900 dark:text-emerald-100'
                        : 'bg-slate-100 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <div className="font-semibold">
                      {entry.correct ? '✓ Correct!' : 'Model Answer:'}{' '}
                      <span className="font-mono-tabular">{item.canonicalAnswer.en}</span>
                    </div>
                    <BilingualTextView text={item.explanation} lang={lang} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ==================== SECTION (d): TRUE / FALSE & CORRECTION ==================== */}
      <section id="sec-d" className="scroll-mt-24 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              (d) True or False &amp; Correct the False Statements
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 font-arabic">
              صح أم خطأ مع تصحيح العبارات الخاطئة — Select False and provide your correction to see the diff-style model answer.
            </p>
          </div>
          <span className="text-sm font-mono-tabular font-semibold text-indigo-600 dark:text-cyan-400">
            {stats.tfDone} / 3 mastered
          </span>
        </div>

        <div className="space-y-4">
          {DOCTOR_TRUE_FALSE.map((item) => {
            const entry = progress.trueFalse[item.id] || {
              selected: null,
              correctionText: '',
              checked: false,
              isCorrect: false,
            };
            const hintOpen = !!openHints[item.id];

            return (
              <div key={item.id} className="surface-panel rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-xs font-mono-tabular font-semibold text-slate-500 dark:text-slate-400">
                      Statement {item.number}
                    </div>
                    <BilingualTextView
                      text={item.statement}
                      lang={lang}
                      enClassName="text-[15px] sm:text-base font-semibold text-slate-900 dark:text-white"
                      arClassName="text-sm sm:text-[15px] font-medium text-indigo-700 dark:text-cyan-300"
                    />
                  </div>
                  <button
                    onClick={() => toggleHint(item.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Hint</span>
                  </button>
                </div>

                {hintOpen && (
                  <div className="rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 px-3.5 py-2 text-xs text-amber-800 dark:text-amber-200">
                    <BilingualTextView text={item.hint} lang={lang} />
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => {
                      playClick();
                      onUpdateProgress((prev) => ({
                        ...prev,
                        trueFalse: {
                          ...prev.trueFalse,
                          [item.id]: { ...entry, selected: true },
                        },
                      }));
                    }}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                      entry.selected === true
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'surface-muted text-slate-700 dark:text-slate-200 hover:border-indigo-400'
                    }`}
                  >
                    True · صح
                  </button>
                  <button
                    onClick={() => {
                      playClick();
                      onUpdateProgress((prev) => ({
                        ...prev,
                        trueFalse: {
                          ...prev.trueFalse,
                          [item.id]: { ...entry, selected: false },
                        },
                      }));
                    }}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                      entry.selected === false
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'surface-muted text-slate-700 dark:text-slate-200 hover:border-indigo-400'
                    }`}
                  >
                    False · خطأ
                  </button>
                </div>

                <div className="space-y-2.5">
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Required correction if False (تصحيح العبارة الخاطئة):
                  </label>
                  <textarea
                    rows={2}
                    value={entry.correctionText}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdateProgress((prev) => ({
                        ...prev,
                        trueFalse: {
                          ...prev.trueFalse,
                          [item.id]: { ...entry, correctionText: val },
                        },
                      }));
                    }}
                    placeholder={
                      lang === 'AR'
                        ? 'اكتب التصحيح الصحيح للعبارة...'
                        : 'Write the corrected statement here...'
                    }
                    className="w-full rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 resize-none"
                  />
                  <button
                    disabled={entry.selected === null}
                    onClick={() => {
                      if (entry.selected === null) return;
                      handleTfCheck(
                        item.id,
                        entry.selected,
                        entry.correctionText,
                        item.isTrue,
                        item.requiredKeywords,
                      );
                    }}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Check &amp; Show Diff Correction
                  </button>
                </div>

                {entry.checked && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/90 p-4 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      {entry.isCorrect ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-4 h-4" /> Correctly identified as False &amp; corrected
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                          <XCircle className="w-4 h-4" /> Answer is False — review the correction diff below
                        </span>
                      )}
                    </div>

                    {/* Diff-Style Comparison */}
                    <div className="space-y-1.5 text-xs font-mono-tabular">
                      <div className="rounded-lg bg-rose-500/10 border border-rose-500/25 px-3 py-2 text-rose-700 dark:text-rose-300">
                        <span className="font-bold mr-2">−</span>
                        <span className="line-through">{item.wrongSegment.en}</span>
                        {lang !== 'EN' && (
                          <span dir="rtl" className="font-arabic block line-through mt-0.5">
                            − {item.wrongSegment.ar}
                          </span>
                        )}
                      </div>
                      <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/25 px-3 py-2 text-emerald-700 dark:text-emerald-300">
                        <span className="font-bold mr-2">+</span>
                        <span>{item.rightSegment.en}</span>
                        {lang !== 'EN' && (
                          <span dir="rtl" className="font-arabic block mt-0.5">
                            + {item.rightSegment.ar}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-xs text-slate-600 dark:text-slate-300 pt-1">
                      <BilingualTextView text={item.correctedStatement} lang={lang} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ==================== SECTION (e): APPLIED STORAGE & DATABASE PROBLEM ==================== */}
      <section id="sec-e" className="scroll-mt-24 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-cyan-500" />
              <span>(e) Applied Storage &amp; Database Problem</span>
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 font-arabic">
              مسألة تطبيقية — Step-by-step math visualizer, primary key constraint check, and custom storage simulator.
            </p>
          </div>
          <span className="text-sm font-mono-tabular font-semibold text-indigo-600 dark:text-cyan-400">
            {stats.appliedDone} / 3 parts verified
          </span>
        </div>

        <div className="surface-panel rounded-2xl p-5 sm:p-8 space-y-8">
          {/* Scenario */}
          <div className="rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
            <BilingualTextView
              text={APPLIED_PROBLEM_PROMPT.scenario}
              lang={lang}
              enClassName="text-[15px] font-medium text-slate-900 dark:text-slate-100"
              arClassName="text-sm text-indigo-700 dark:text-cyan-300"
            />
          </div>

          {/* Interactive Parts (i), (ii), (iii) */}
          <div className="grid lg:grid-cols-3 gap-5">
            {/* Part (i) */}
            <div className="rounded-xl bg-white dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono-tabular text-indigo-600 dark:text-cyan-400">
                  Part (i)
                </span>
                {progress.applied.part1Correct && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Total size in MB for 5,000 records (2 KB each)?
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={progress.applied.part1Input}
                  onChange={(e) =>
                    onUpdateProgress((prev) => ({
                      ...prev,
                      applied: { ...prev.applied, part1Input: e.target.value },
                    }))
                  }
                  onKeyDown={(e) => e.key === 'Enter' && checkAppliedPart1()}
                  placeholder="e.g. 9.77"
                  className="flex-1 min-w-0 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm font-mono-tabular text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  onClick={checkAppliedPart1}
                  className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  Check
                </button>
              </div>
              {showSteps && (
                <div className="text-[11px] font-mono-tabular text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/90 rounded-lg p-2.5 leading-relaxed">
                  5,000 × 2 KB = 10,000 KB
                  <br />
                  10,000 ÷ 1,024 ≈ <strong className="text-emerald-600 dark:text-emerald-400">9.77 MB</strong>
                </div>
              )}
            </div>

            {/* Part (ii) */}
            <div className="rounded-xl bg-white dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono-tabular text-indigo-600 dark:text-cyan-400">
                  Part (ii)
                </span>
                {progress.applied.part2Correct && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Size in GB for 500,000 records (2 KB each)?
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={progress.applied.part2Input}
                  onChange={(e) =>
                    onUpdateProgress((prev) => ({
                      ...prev,
                      applied: { ...prev.applied, part2Input: e.target.value },
                    }))
                  }
                  onKeyDown={(e) => e.key === 'Enter' && checkAppliedPart2()}
                  placeholder="e.g. 0.95"
                  className="flex-1 min-w-0 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm font-mono-tabular text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  onClick={checkAppliedPart2}
                  className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  Check
                </button>
              </div>
              {showSteps && (
                <div className="text-[11px] font-mono-tabular text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/90 rounded-lg p-2.5 leading-relaxed">
                  500,000 × 2 KB = 1,000,000 KB
                  <br />
                  1,000,000 ÷ 1,024 ÷ 1,024 ≈ <strong className="text-emerald-600 dark:text-emerald-400">0.95 GB</strong>
                </div>
              )}
            </div>

            {/* Part (iii) */}
            <div className="rounded-xl bg-white dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono-tabular text-indigo-600 dark:text-cyan-400 flex items-center gap-1">
                  <KeyRound className="w-3.5 h-3.5" /> Part (iii)
                </span>
                {progress.applied.part3Correct && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Suitable primary key for the Customers table?
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={progress.applied.part3Input}
                  onChange={(e) =>
                    onUpdateProgress((prev) => ({
                      ...prev,
                      applied: { ...prev.applied, part3Input: e.target.value },
                    }))
                  }
                  onKeyDown={(e) => e.key === 'Enter' && checkAppliedPart3()}
                  placeholder="e.g. Customer_ID"
                  className="flex-1 min-w-0 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  onClick={checkAppliedPart3}
                  className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  Check
                </button>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>Key must be UNIQUE &amp; NOT NULL</span>
                <button
                  onClick={() => {
                    playFlip();
                    onUpdateProgress((prev) => ({
                      ...prev,
                      applied: { ...prev.applied, part3Revealed: !prev.applied.part3Revealed },
                    }));
                  }}
                  className="text-indigo-600 dark:text-cyan-400 font-semibold cursor-pointer hover:underline"
                >
                  {progress.applied.part3Revealed ? 'Hide' : 'Explain'}
                </button>
              </div>
            </div>
          </div>

          {/* Primary Key Explanation Drawer */}
          {progress.applied.part3Revealed && (
            <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 p-4 text-xs sm:text-sm space-y-1.5">
              <div className="font-bold text-indigo-800 dark:text-cyan-300">
                Recommended Key: {APPLIED_PROBLEM_PROMPT.primaryKeyAnswer.en}
              </div>
              <BilingualTextView text={APPLIED_PROBLEM_PROMPT.primaryKeyExplanation} lang={lang} />
            </div>
          )}

          {/* Visual Storage Bar Comparison + Custom Simulator */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-6 grid lg:grid-cols-12 gap-8 items-start">
            {/* Visual Comparison Bars */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Visual Storage Footprint Comparison
                </h3>
                <button
                  onClick={() => {
                    playClick();
                    setShowSteps((s) => !s);
                  }}
                  className="text-xs font-semibold text-indigo-600 dark:text-cyan-400 hover:underline cursor-pointer"
                >
                  {showSteps ? 'Hide Step Math' : 'Show Step Math'}
                </button>
              </div>

              <div className="space-y-4">
                {/* Bar 1: 5,000 records */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono-tabular">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      (i) 5,000 records × 2 KB
                    </span>
                    <span className="text-indigo-600 dark:text-indigo-300 font-bold">
                      {base5kMb.toFixed(2)} MB (10,000 KB)
                    </span>
                  </div>
                  <div className="h-7 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden p-1">
                    <div
                      className="h-full rounded-lg bg-gradient-to-r from-indigo-500 to-indigo-400 transition-all duration-500"
                      style={{ width: `${Math.max(2.5, (base5kMb / maxBarMb) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Bar 2: 500,000 records */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono-tabular">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      (ii) 500,000 records × 2 KB (100× scale)
                    </span>
                    <span className="text-cyan-600 dark:text-cyan-300 font-bold">
                      {scaled500kGb.toFixed(2)} GB ({scaled500kMb.toFixed(1)} MB)
                    </span>
                  </div>
                  <div className="h-7 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden p-1">
                    <div
                      className="h-full rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-500 transition-all duration-500"
                      style={{ width: `${Math.max(4, (scaled500kMb / maxBarMb) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Bar 3: Custom Simulator */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono-tabular">
                    <span className="font-semibold text-amber-700 dark:text-amber-300">
                      Custom: {simRecords.toLocaleString()} records × {simKbPerRecord} KB
                    </span>
                    <span className="text-amber-600 dark:text-amber-300 font-bold">
                      {simTotalGb >= 1
                        ? `${simTotalGb.toFixed(2)} GB`
                        : `${simTotalMb.toFixed(2)} MB`}
                    </span>
                  </div>
                  <div className="h-7 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden p-1">
                    <div
                      className="h-full rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-300"
                      style={{ width: `${Math.max(2.5, (simTotalMb / maxBarMb) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Custom Simulator Sliders */}
            <div className="lg:col-span-5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-5 space-y-5">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-indigo-500" />
                  <span>Custom Storage Simulator</span>
                </h4>
                <button
                  onClick={() => {
                    playClick();
                    setSimRecords(50000);
                    setSimKbPerRecord(2);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-indigo-500 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <label htmlFor="sim-records" className="font-medium text-slate-700 dark:text-slate-300">
                    Number of Records
                  </label>
                  <span className="font-mono-tabular font-bold text-indigo-600 dark:text-cyan-400">
                    {simRecords.toLocaleString()} records
                  </span>
                </div>
                <input
                  id="sim-records"
                  type="range"
                  min={1000}
                  max={1500000}
                  step={1000}
                  value={simRecords}
                  onChange={(e) => setSimRecords(Number(e.target.value))}
                  className="w-full spatial-slider"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <label htmlFor="sim-kb" className="font-medium text-slate-700 dark:text-slate-300">
                    Record Size (KB/record)
                  </label>
                  <span className="font-mono-tabular font-bold text-indigo-600 dark:text-cyan-400">
                    {simKbPerRecord} KB
                  </span>
                </div>
                <input
                  id="sim-kb"
                  type="range"
                  min={0.5}
                  max={32}
                  step={0.5}
                  value={simKbPerRecord}
                  onChange={(e) => setSimKbPerRecord(Number(e.target.value))}
                  className="w-full spatial-slider"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-center">
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Kilobytes</div>
                  <div className="text-xs font-bold font-mono-tabular text-slate-900 dark:text-white">
                    {Math.round(simTotalKb).toLocaleString()} KB
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Megabytes</div>
                  <div className="text-xs font-bold font-mono-tabular text-indigo-600 dark:text-indigo-300">
                    {simTotalMb.toFixed(2)} MB
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Gigabytes</div>
                  <div className="text-xs font-bold font-mono-tabular text-cyan-600 dark:text-cyan-300">
                    {simTotalGb.toFixed(3)} GB
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
