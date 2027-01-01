import { useEffect, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Database,
  Eye,
  HelpCircle,
  KeyRound,
  Languages,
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
import { DoctorProgress } from '../types';
import { playClick, playFlip, playSuccess, triggerWrongFeedback } from '../utils/audio';
import { MasteryRing } from './MasteryRing';
import { TiltCard } from './TiltCard';

interface DoctorsExamViewProps {
  progress: DoctorProgress;
  onUpdateProgress: (updater: (prev: DoctorProgress) => DoctorProgress) => void;
  onJumpToSolved: () => void;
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
  progress,
  onUpdateProgress,
  onJumpToSolved,
  onCelebrate,
}: DoctorsExamViewProps) {
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [showSteps, setShowSteps] = useState<boolean>(true);
  const [showQTrans, setShowQTrans] = useState<boolean>(false);
  const [showOptTrans, setShowOptTrans] = useState<boolean>(false);
  const [simRecords, setSimRecords] = useState<number>(50000);
  const [simKbPerRecord, setSimKbPerRecord] = useState<number>(2);
  const [shakingId, setShakingId] = useState<string | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  const triggerCardShake = (id: string) => {
    if (shakeTimerRef.current) {
      window.clearTimeout(shakeTimerRef.current);
    }
    setShakingId(null);
    window.requestAnimationFrame(() => {
      setShakingId(id);
      shakeTimerRef.current = window.setTimeout(() => {
        setShakingId((curr) => (curr === id ? null : curr));
      }, 560);
    });
  };

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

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
      Math.max(
        matchedEn.length / Math.max(1, keywords.length),
        matchedAr.length / Math.max(1, keywordsAr.length),
      ),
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
    if (!currentlyMastered) playSuccess();
    else playClick();
    onUpdateProgress((prev) => {
      const existing = prev.definitions[id] || { mastered: false, userText: '', matchedRatio: 0 };
      const next = {
        ...prev,
        definitions: {
          ...prev.definitions,
          [id]: { ...existing, mastered: !currentlyMastered },
        },
      };
      if (!currentlyMastered && calculateDoctorMastery(next).percent === 100) onCelebrate();
      return next;
    });
  };

  const handleSelectMcq = (id: string, key: 'a' | 'b' | 'c' | 'd', correctKey: 'a' | 'b' | 'c' | 'd') => {
    if (key === correctKey) {
      playSuccess();
    } else {
      triggerWrongFeedback();
      triggerCardShake(id);
    }
    onUpdateProgress((prev) => {
      const next = { ...prev, mcq: { ...prev.mcq, [id]: key } };
      if (key === correctKey && calculateDoctorMastery(next).percent === 100) onCelebrate();
      return next;
    });
  };

  const handleCompletionCheck = (id: string, rawVal: string, aliases: string[]) => {
    const normalized = rawVal.trim().toLowerCase().replace(/[.,!?()]/g, '');
    const isCorrect =
      normalized.length > 0 &&
      aliases.some((alias) => normalized === alias.toLowerCase() || normalized.includes(alias.toLowerCase()));
    if (isCorrect) {
      playSuccess();
    } else {
      triggerWrongFeedback();
      triggerCardShake(id);
    }
    onUpdateProgress((prev) => {
      const next = {
        ...prev,
        completions: {
          ...prev.completions,
          [id]: { value: rawVal, correct: isCorrect, revealed: prev.completions[id]?.revealed || false },
        },
      };
      if (isCorrect && calculateDoctorMastery(next).percent === 100) onCelebrate();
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
    if (isCorrect) {
      playSuccess();
    } else {
      triggerWrongFeedback();
      triggerCardShake(id);
    }
    onUpdateProgress((prev) => {
      const next = {
        ...prev,
        trueFalse: {
          ...prev.trueFalse,
          [id]: { selected, correctionText, checked: true, isCorrect },
        },
      };
      if (isCorrect && calculateDoctorMastery(next).percent === 100) onCelebrate();
      return next;
    });
  };

  const checkAppliedPart1 = () => {
    const num = parseFloat(progress.applied.part1Input.replace(/[^\d.]/g, ''));
    const ok = Number.isFinite(num) && num >= 9.7 && num <= 9.85;
    if (ok) {
      playSuccess();
    } else {
      triggerWrongFeedback();
      triggerCardShake('applied-1');
    }
    onUpdateProgress((prev) => {
      const next = { ...prev, applied: { ...prev.applied, part1Correct: ok } };
      if (ok && calculateDoctorMastery(next).percent === 100) onCelebrate();
      return next;
    });
  };

  const checkAppliedPart2 = () => {
    const num = parseFloat(progress.applied.part2Input.replace(/[^\d.]/g, ''));
    const ok = Number.isFinite(num) && num >= 0.93 && num <= 0.98;
    if (ok) {
      playSuccess();
    } else {
      triggerWrongFeedback();
      triggerCardShake('applied-2');
    }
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
    if (ok) {
      playSuccess();
    } else {
      triggerWrongFeedback();
      triggerCardShake('applied-3');
    }
    onUpdateProgress((prev) => {
      const next = {
        ...prev,
        applied: { ...prev.applied, part3Correct: ok, part3Revealed: true },
      };
      if (ok && calculateDoctorMastery(next).percent === 100) onCelebrate();
      return next;
    });
  };

  const base5kMb = (5000 * 2) / 1024;
  const scaled500kMb = (500000 * 2) / 1024;
  const scaled500kGb = scaled500kMb / 1024;
  const simTotalKb = simRecords * simKbPerRecord;
  const simTotalMb = simTotalKb / 1024;
  const simTotalGb = simTotalMb / 1024;
  const maxBarMb = Math.max(scaled500kMb, simTotalMb, 100);

  const sectionLinks = [
    { href: '#doc-a', label: '(أ) التعريفات', count: `${stats.defDone}/5` },
    { href: '#doc-b', label: '(ب) اختيار من متعدد', count: `${stats.mcqDone}/4` },
    { href: '#doc-c', label: '(ج) أكمل الجمل', count: `${stats.compDone}/3` },
    { href: '#doc-d', label: '(د) صح أم خطأ', count: `${stats.tfDone}/3` },
    { href: '#doc-e', label: '(هـ) مسألة المتجر', count: `${stats.appliedDone}/3` },
  ];

  return (
    <div className="space-y-10 animate-view-enter pt-5">
      {/* HERO */}
      <section className="space-y-4">
        <TiltCard maxTilt={2.5} className="surface-panel rounded-3xl p-6 sm:p-9 shadow-xl">
          <div className="grid lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400">
                <Award className="w-4 h-4" />
                <span>الأسئلة الأساسية المرسلة من الدكتور · أولوية قصوى للامتحان</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
                أسئلة الدكتور
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                جميع الأسئلة حرفياً مع الحل التفاعلي والتصحيح الفوري، وبطاقات قلب ثلاثية الأبعاد للتعريفات، وحاسبة تفاعلية لمسألة قاعدة بيانات المتجر.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  onClick={() => {
                    playClick();
                    setShowQTrans((v) => !v);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                    showQTrans
                      ? 'bg-cyan-600 border-cyan-600 text-white'
                      : 'surface-muted text-slate-800 dark:text-slate-100 hover:border-cyan-400'
                  }`}
                >
                  <Languages className="w-4 h-4" />
                  <span>{showQTrans ? 'إخفاء ترجمة السؤال' : 'ترجمة السؤال بالعربي'}</span>
                </button>
                <button
                  onClick={() => {
                    playClick();
                    setShowOptTrans((v) => !v);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                    showOptTrans
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'surface-muted text-slate-800 dark:text-slate-100 hover:border-indigo-400'
                  }`}
                >
                  <span>{showOptTrans ? 'إخفاء ترجمة الاختيارات' : 'ترجمة الاختيارات'}</span>
                </button>
                <button
                  onClick={() => {
                    playClick();
                    onJumpToSolved();
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold cursor-pointer"
                >
                  عرضها مجابة مباشرة
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 flex items-center lg:justify-end gap-4 border-t lg:border-t-0 lg:border-r border-slate-200 dark:border-slate-800 pt-5 lg:pt-0 lg:pr-7">
              <MasteryRing percent={stats.percent} size={82} strokeWidth={7} />
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold">نسبة الإتقان</div>
                <div className="text-2xl font-extrabold font-mono-tabular text-slate-900 dark:text-white">
                  {stats.completed} / {stats.total}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {stats.percent === 100 ? 'مكتمل — جاهز للامتحان!' : `متبقي ${stats.total - stats.completed} فقرة`}
                </div>
              </div>
            </div>
          </div>
        </TiltCard>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {sectionLinks.map((sec) => (
            <a
              key={sec.href}
              href={sec.href}
              onClick={() => playClick()}
              className="surface-panel rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 hover:border-indigo-400 transition-colors"
            >
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{sec.label}</span>
              <span className="text-xs font-extrabold font-mono-tabular text-indigo-600 dark:text-cyan-400">
                {sec.count}
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* (أ) التعريفات */}
      <section id="doc-a" className="scroll-mt-24 space-y-4">
        <div className="flex items-end justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              (أ) عرّف المصطلحات التالية — Define the following terms
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              اضغط على أي بطاقة لقلبها 3D ومشاهدة التعريف النموذجي، أو اكتب إجابتك بالأسفل للتحقق من الكلمات المفتاحية.
            </p>
          </div>
          <span className="text-xs font-mono-tabular font-bold text-indigo-600 dark:text-cyan-400">
            {stats.defDone}/5
          </span>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {DOCTOR_DEFINITIONS.map((item) => {
            const isFlipped = !!flippedIds[item.id];
            const entry = progress.definitions[item.id] || {
              mastered: false,
              userText: '',
              matchedRatio: 0,
            };
            const matchedArCount = item.keywordsAr.filter((kw) => entry.userText.includes(kw)).length;
            const matchedEnCount = item.keywords.filter((kw) =>
              entry.userText.toLowerCase().includes(kw.toLowerCase()),
            ).length;

            return (
              <div key={item.id} className="surface-panel rounded-2xl p-4 sm:p-5 space-y-3.5">
                <div className="perspective-1200 h-[215px]">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => toggleFlip(item.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleFlip(item.id);
                      }
                    }}
                    className={`flip-card-inner cursor-pointer ${isFlipped ? 'is-flipped' : ''}`}
                  >
                    <div className="flip-card-face absolute inset-0 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-bold font-mono-tabular">مصطلح {item.number} من 5</span>
                        <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-cyan-400 font-bold">
                          <RotateCw className="w-3.5 h-3.5" /> اقلب البطاقة
                        </span>
                      </div>
                      <div className="my-auto space-y-1">
                        <div className="text-xl font-extrabold text-slate-900 dark:text-white">{item.term.ar}</div>
                        <div dir="ltr" className="text-base font-bold text-indigo-600 dark:text-cyan-300 text-right">
                          {item.term.en}
                        </div>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        تلميح: {item.hint.ar}
                      </div>
                    </div>

                    <div className="flip-card-face flip-card-back absolute inset-0 rounded-xl bg-emerald-50 dark:bg-emerald-950/90 border border-emerald-400/50 p-4 flex flex-col justify-between overflow-y-auto">
                      <div className="flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        <span>التعريف النموذجي</span>
                        <span className="inline-flex items-center gap-1">
                          <RotateCw className="w-3.5 h-3.5" /> العودة
                        </span>
                      </div>
                      <div className="space-y-2 my-auto py-1">
                        <p className="text-xs sm:text-sm font-bold text-emerald-950 dark:text-emerald-100 leading-relaxed">
                          {item.definition.ar}
                        </p>
                        <p dir="ltr" className="text-[11px] text-emerald-800/90 dark:text-emerald-200/80 text-right leading-relaxed">
                          {item.definition.en}
                        </p>
                      </div>
                      <div className="text-[11px] text-emerald-700 dark:text-emerald-300 pt-1 border-t border-emerald-500/20">
                        مثال: {item.example.ar}
                      </div>
                    </div>
                  </div>
                </div>

                <textarea
                  rows={2}
                  value={entry.userText}
                  onChange={(e) =>
                    handleDefTextChange(item.id, e.target.value, item.keywords, item.keywordsAr)
                  }
                  placeholder="اكتب تعريفك هنا بالعربي أو الإنجليزي للتحقق من الكلمات المفتاحية..."
                  className="w-full rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 resize-none"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <span className="font-bold text-slate-700 dark:text-slate-300">
                      الكلمات المفتاحية ({Math.max(matchedArCount, matchedEnCount)}):
                    </span>
                    {item.keywordsAr.slice(0, 4).map((kw) => {
                      const hit = entry.userText.includes(kw);
                      return (
                        <span key={kw} className={hit ? 'text-emerald-600 dark:text-emerald-400 font-bold' : ''}>
                          {hit ? '✓ ' : ''}
                          {kw}
                        </span>
                      );
                    })}
                  </div>
                  <button
                    onClick={() => handleToggleDefMastered(item.id)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      entry.mastered
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-600 hover:text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{entry.mastered ? 'تم الإتقان' : 'علّم كمُتقن'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* (ب) اختيار من متعدد */}
      <section id="doc-b" className="scroll-mt-24 space-y-4">
        <div className="flex items-end justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              (ب) اختر الإجابة الصحيحة — Choose the correct answer
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              4 أسئلة اختيار من متعدد مع تصحيح وشرح أخضر/أحمر فوري.
            </p>
          </div>
          <span className="text-xs font-mono-tabular font-bold text-indigo-600 dark:text-cyan-400">
            الدرجة: {stats.mcqDone}/4
          </span>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {DOCTOR_MCQ.map((q) => {
            const picked = progress.mcq[q.id];
            const isCorrect = picked === q.correctKey;
            const hintOpen = !!openHints[q.id];

            return (
              <div
                key={q.id}
                className={`surface-panel rounded-2xl p-5 space-y-4 transition-colors ${
                  shakingId === q.id ? 'animate-wrong-shake border-rose-500! dark:border-rose-500!' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1.5 flex-1">
                    <span className="text-xs font-mono-tabular font-bold text-indigo-600 dark:text-cyan-400">
                      Question {q.number}
                    </span>
                    <div dir="ltr" className="text-[15px] font-extrabold text-slate-900 dark:text-white text-left">
                      {q.question.en}
                    </div>
                    {showQTrans && (
                      <div className="rounded-lg bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-1.5 text-xs font-bold text-cyan-900 dark:text-cyan-200">
                        ترجمة السؤال: {q.question.ar}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => toggleHint(q.id)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>تلميح</span>
                  </button>
                </div>

                {hintOpen && (
                  <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
                    {q.hint.ar}
                  </div>
                )}

                <div className="space-y-2">
                  {q.options.map((opt) => {
                    const selected = picked === opt.key;
                    const showRight = !!picked && opt.key === q.correctKey;
                    const showWrong = selected && opt.key !== q.correctKey;

                    let style =
                      'bg-slate-50 dark:bg-slate-900/75 border-slate-200 dark:border-slate-800 hover:border-indigo-400 text-slate-800 dark:text-slate-100';
                    if (showRight) style = 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-500 text-emerald-950 dark:text-emerald-100';
                    else if (showWrong) style = 'bg-rose-50 dark:bg-rose-500/15 border-rose-500 text-rose-950 dark:text-rose-100';

                    return (
                      <button
                        key={opt.key}
                        onClick={() => handleSelectMcq(q.id, opt.key, q.correctKey)}
                        className={`w-full rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 transition-all cursor-pointer ${style}`}
                      >
                        <div className="flex items-center gap-2.5 flex-1 min-w-0">
                          <span className="font-mono-tabular font-extrabold text-xs uppercase w-6 h-6 rounded bg-white/60 dark:bg-slate-800 flex items-center justify-center shrink-0">
                            {opt.key.toUpperCase()}
                          </span>
                          <div className="flex-1 min-w-0 text-left">
                            <div dir="ltr" className="text-sm font-bold text-left">{opt.en}</div>
                            {showOptTrans && (
                              <div dir="rtl" className="text-xs opacity-80 text-right border-t border-current/15 pt-0.5 mt-0.5">
                                ترجمة الاختيار: {opt.ar}
                              </div>
                            )}
                          </div>
                        </div>
                        {showRight && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                        {showWrong && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {picked && (
                  <div
                    className={`rounded-xl border p-3 text-xs space-y-1 ${
                      isCorrect
                        ? 'bg-emerald-50 dark:bg-emerald-500/12 border-emerald-500/50 text-emerald-950 dark:text-emerald-100'
                        : 'bg-rose-50 dark:bg-rose-500/12 border-rose-500/50 text-rose-950 dark:text-rose-100'
                    }`}
                  >
                    <div className="font-bold">
                      {isCorrect ? '✓ إجابة صحيحة!' : `✗ الإجابة الصحيحة هي: ${q.correctKey.toUpperCase()}`}
                    </div>
                    <p>{q.rationale.ar}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* (ج) أكمل الجمل */}
      <section id="doc-c" className="scroll-mt-24 space-y-4">
        <div className="flex items-end justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              (ج) أكمل الجمل التالية — Complete the sentences
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              يقبل الإجابة بالعربية أو الإنجليزية (CPU / Record / Router).
            </p>
          </div>
          <span className="text-xs font-mono-tabular font-bold text-indigo-600 dark:text-cyan-400">
            {stats.compDone}/3
          </span>
        </div>

        <div className="space-y-3.5">
          {DOCTOR_COMPLETIONS.map((item) => {
            const entry = progress.completions[item.id] || { value: '', correct: false, revealed: false };
            const hintOpen = !!openHints[item.id];
            return (
              <div
                key={item.id}
                className={`surface-panel rounded-2xl p-5 space-y-3.5 transition-colors ${
                  shakingId === item.id ? 'animate-wrong-shake border-rose-500! dark:border-rose-500!' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1.5 flex-1">
                    <p dir="ltr" className="text-base font-extrabold text-slate-900 dark:text-white text-left">
                      {item.number}. {item.before.en}{' '}
                      <span className="inline-block min-w-[90px] border-b-2 border-indigo-500 text-center text-indigo-600 dark:text-cyan-300 px-2">
                        {entry.correct || entry.revealed ? item.canonicalAnswer.en : entry.value || '______'}
                      </span>
                      {item.after.en}
                    </p>
                    {showQTrans && (
                      <div className="rounded-lg bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-1.5 text-xs font-bold text-cyan-900 dark:text-cyan-200">
                        ترجمة السؤال: {item.before.ar} ...... {item.after.ar}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => toggleHint(item.id)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>تلميح</span>
                  </button>
                </div>

                {hintOpen && (
                  <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
                    {item.hint.ar}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={entry.value}
                    onChange={(e) => {
                      const val = e.target.value;
                      onUpdateProgress((prev) => ({
                        ...prev,
                        completions: { ...prev.completions, [item.id]: { ...entry, value: val } },
                      }));
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && handleCompletionCheck(item.id, entry.value, item.aliases)}
                    placeholder="اكتب الإجابة هنا..."
                    className="flex-1 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    onClick={() => handleCompletionCheck(item.id, entry.value, item.aliases)}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold cursor-pointer whitespace-nowrap"
                  >
                    تحقق
                  </button>
                  <button
                    onClick={() => handleCompletionReveal(item.id)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl surface-muted text-slate-700 dark:text-slate-200 text-sm font-bold cursor-pointer whitespace-nowrap"
                  >
                    <Eye className="w-4 h-4" />
                    <span>إظهار الحل</span>
                  </button>
                </div>

                {(entry.correct || entry.revealed) && (
                  <div
                    className={`rounded-xl border p-3.5 text-xs space-y-1 ${
                      entry.correct
                        ? 'bg-emerald-50 dark:bg-emerald-500/12 border-emerald-500/50 text-emerald-950 dark:text-emerald-100'
                        : 'bg-slate-50 dark:bg-slate-900/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <div className="font-bold">
                      {entry.correct ? '✓ إجابة صحيحة:' : 'الإجابة النموذجية:'} {item.canonicalAnswer.ar}
                    </div>
                    <p>{item.explanation.ar}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* (د) صح أم خطأ مع التصحيح */}
      <section id="doc-d" className="scroll-mt-24 space-y-4">
        <div className="flex items-end justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              (د) صح أم خطأ مع تصحيح العبارات الخاطئة
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              العبارات الثلاث جميعها خاطئة — اختر (خطأ) واكتب التصحيح لمقارنته بالتصحيح النموذجي.
            </p>
          </div>
          <span className="text-xs font-mono-tabular font-bold text-indigo-600 dark:text-cyan-400">
            {stats.tfDone}/3
          </span>
        </div>

        <div className="space-y-3.5">
          {DOCTOR_TRUE_FALSE.map((item) => {
            const entry = progress.trueFalse[item.id] || {
              selected: null,
              correctionText: '',
              checked: false,
              isCorrect: false,
            };
            return (
              <div
                key={item.id}
                className={`surface-panel rounded-2xl p-5 space-y-3.5 transition-colors ${
                  shakingId === item.id ? 'animate-wrong-shake border-rose-500! dark:border-rose-500!' : ''
                }`}
              >
                <div className="space-y-1.5">
                  <div dir="ltr" className="text-base font-extrabold text-slate-900 dark:text-white text-left">
                    {item.number}. {item.statement.en}
                  </div>
                  {showQTrans && (
                    <div className="rounded-lg bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-1.5 text-xs font-bold text-cyan-900 dark:text-cyan-200">
                      ترجمة السؤال: {item.statement.ar}
                    </div>
                  )}
                </div>

                <div className="flex gap-2.5">
                  <button
                    onClick={() => {
                      playClick();
                      onUpdateProgress((prev) => ({
                        ...prev,
                        trueFalse: { ...prev.trueFalse, [item.id]: { ...entry, selected: true } },
                      }));
                    }}
                    className={`px-5 py-2 rounded-xl text-sm font-bold border cursor-pointer ${
                      entry.selected === true
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'surface-muted text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    صح (True)
                  </button>
                  <button
                    onClick={() => {
                      playClick();
                      onUpdateProgress((prev) => ({
                        ...prev,
                        trueFalse: { ...prev.trueFalse, [item.id]: { ...entry, selected: false } },
                      }));
                    }}
                    className={`px-5 py-2 rounded-xl text-sm font-bold border cursor-pointer ${
                      entry.selected === false
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'surface-muted text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    خطأ (False)
                  </button>
                </div>

                <textarea
                  rows={2}
                  value={entry.correctionText}
                  onChange={(e) => {
                    const val = e.target.value;
                    onUpdateProgress((prev) => ({
                      ...prev,
                      trueFalse: { ...prev.trueFalse, [item.id]: { ...entry, correctionText: val } },
                    }));
                  }}
                  placeholder="اكتب تصحيح العبارة هنا..."
                  className="w-full rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 resize-none"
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
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-sm font-bold cursor-pointer"
                >
                  تحقق وإظهار التصحيح
                </button>

                {entry.checked && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/90 p-4 space-y-2.5 text-xs">
                    <div className={`font-bold ${entry.isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                      {entry.isCorrect ? '✓ ممتاز! إجابتك وتصحيحك صحيحان' : 'الإجابة الصحيحة هي: خطأ (False)'}
                    </div>
                    <div className="rounded-lg bg-rose-500/10 border border-rose-500/25 px-3 py-2 text-rose-700 dark:text-rose-300">
                      <span className="font-bold ml-1">− خطأ:</span>
                      <span className="line-through">{item.wrongSegment.ar}</span>
                    </div>
                    <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/25 px-3 py-2 text-emerald-700 dark:text-emerald-300">
                      <span className="font-bold ml-1">+ الصحيح:</span>
                      <span>{item.rightSegment.ar}</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 pt-1 leading-relaxed">
                      {item.correctedStatement.ar}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* (هـ) مسألة قاعدة بيانات المتجر */}
      <section id="doc-e" className="scroll-mt-24 space-y-4">
        <div className="flex items-end justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-cyan-500" />
              <span>(هـ) مسألة قاعدة بيانات المتجر (تطبيقية)</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              حساب مساحة التخزين والمفتاح الأساسي مع حاسبة تفاعلية توضح الخطوات بالتفصيل.
            </p>
          </div>
          <span className="text-xs font-mono-tabular font-bold text-indigo-600 dark:text-cyan-400">
            {stats.appliedDone}/3
          </span>
        </div>

        <div className="surface-panel rounded-2xl p-5 sm:p-7 space-y-6">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-4 text-sm sm:text-base font-medium text-slate-900 dark:text-white leading-relaxed">
            {APPLIED_PROBLEM_PROMPT.scenario.ar}
          </div>

          <div className="grid lg:grid-cols-3 gap-4">
            {/* (i) */}
            <div
              className={`rounded-xl bg-white dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 space-y-3 transition-colors ${
                shakingId === 'applied-1' ? 'animate-wrong-shake border-rose-500! dark:border-rose-500!' : ''
              }`}
            >
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-indigo-600 dark:text-cyan-400">المطلوب (1): الحجم بـ MB</span>
                {progress.applied.part1Correct && (
                  <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> صحيح
                  </span>
                )}
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                ما إجمالي حجم 5,000 سجل بالميجابايت (MB)؟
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
                  placeholder="مثال: 9.77"
                  className="flex-1 min-w-0 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm font-mono-tabular"
                />
                <button
                  onClick={checkAppliedPart1}
                  className="px-3 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                >
                  تحقق
                </button>
              </div>
              {showSteps && (
                <div dir="ltr" className="text-[11px] font-mono-tabular text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 rounded-lg p-2.5 text-left">
                  5,000 × 2 KB = 10,000 KB<br />
                  10,000 ÷ 1,024 ≈ <strong className="text-emerald-600 dark:text-emerald-400">9.77 MB</strong>
                </div>
              )}
            </div>

            {/* (ii) */}
            <div
              className={`rounded-xl bg-white dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 space-y-3 transition-colors ${
                shakingId === 'applied-2' ? 'animate-wrong-shake border-rose-500! dark:border-rose-500!' : ''
              }`}
            >
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-indigo-600 dark:text-cyan-400">المطلوب (2): الحجم بـ GB</span>
                {progress.applied.part2Correct && (
                  <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> صحيح
                  </span>
                )}
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                ما الحجم بالجيجابايت (GB) لـ 500,000 سجل؟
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
                  placeholder="مثال: 0.95"
                  className="flex-1 min-w-0 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm font-mono-tabular"
                />
                <button
                  onClick={checkAppliedPart2}
                  className="px-3 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                >
                  تحقق
                </button>
              </div>
              {showSteps && (
                <div dir="ltr" className="text-[11px] font-mono-tabular text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 rounded-lg p-2.5 text-left">
                  500,000 × 2 KB = 1,000,000 KB<br />
                  1,000,000 ÷ 1,024 ÷ 1,024 ≈ <strong className="text-emerald-600 dark:text-emerald-400">0.95 GB</strong>
                </div>
              )}
            </div>

            {/* (iii) */}
            <div
              className={`rounded-xl bg-white dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 space-y-3 transition-colors ${
                shakingId === 'applied-3' ? 'animate-wrong-shake border-rose-500! dark:border-rose-500!' : ''
              }`}
            >
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-indigo-600 dark:text-cyan-400 inline-flex items-center gap-1">
                  <KeyRound className="w-3.5 h-3.5" /> المطلوب (3): المفتاح الأساسي
                </span>
                {progress.applied.part3Correct && (
                  <span className="text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> صحيح
                  </span>
                )}
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                ما المفتاح الأساسي الأنسب لجدول العملاء؟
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
                  placeholder="Customer_ID"
                  className="flex-1 min-w-0 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm"
                />
                <button
                  onClick={checkAppliedPart3}
                  className="px-3 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                >
                  تحقق
                </button>
              </div>
              <button
                onClick={() => {
                  playFlip();
                  onUpdateProgress((prev) => ({
                    ...prev,
                    applied: { ...prev.applied, part3Revealed: !prev.applied.part3Revealed },
                  }));
                }}
                className="text-xs font-bold text-indigo-600 dark:text-cyan-400 hover:underline cursor-pointer"
              >
                {progress.applied.part3Revealed ? 'إخفاء الشرح' : 'إظهار السبب والشرح'}
              </button>
            </div>
          </div>

          {progress.applied.part3Revealed && (
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/12 border border-emerald-500/40 p-4 text-xs sm:text-sm space-y-1">
              <div className="font-extrabold text-emerald-900 dark:text-emerald-200">
                الإجابة النموذجية: {APPLIED_PROBLEM_PROMPT.primaryKeyAnswer.ar}
              </div>
              <p className="text-emerald-950/90 dark:text-emerald-100 leading-relaxed">
                {APPLIED_PROBLEM_PROMPT.primaryKeyExplanation.ar}
              </p>
            </div>
          )}

          {/* الحاسبة التفاعلية والمقارنة البصرية */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-5 grid lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                  مقارنة بصرية لسعة التخزين
                </h3>
                <button
                  onClick={() => setShowSteps((s) => !s)}
                  className="text-xs font-bold text-indigo-600 dark:text-cyan-400 hover:underline cursor-pointer"
                >
                  {showSteps ? 'إخفاء خطوات الحساب' : 'إظهار خطوات الحساب'}
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>5,000 سجل × 2 KB</span>
                    <span className="font-mono-tabular text-indigo-600 dark:text-indigo-300">
                      {base5kMb.toFixed(2)} MB
                    </span>
                  </div>
                  <div className="h-6 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0.5 overflow-hidden">
                    <div
                      className="h-full rounded-md bg-gradient-to-l from-indigo-500 to-indigo-400 transition-all duration-300"
                      style={{ width: `${Math.max(3, (base5kMb / maxBarMb) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>500,000 سجل × 2 KB (100×)</span>
                    <span className="font-mono-tabular text-cyan-600 dark:text-cyan-300">
                      {scaled500kGb.toFixed(2)} GB ({scaled500kMb.toFixed(1)} MB)
                    </span>
                  </div>
                  <div className="h-6 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0.5 overflow-hidden">
                    <div
                      className="h-full rounded-md bg-gradient-to-l from-cyan-500 to-emerald-500 transition-all duration-300"
                      style={{ width: `${Math.max(5, (scaled500kMb / maxBarMb) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between font-bold text-amber-700 dark:text-amber-300">
                    <span>تجربتك: {simRecords.toLocaleString()} سجل × {simKbPerRecord} KB</span>
                    <span className="font-mono-tabular">
                      {simTotalGb >= 1 ? `${simTotalGb.toFixed(2)} GB` : `${simTotalMb.toFixed(2)} MB`}
                    </span>
                  </div>
                  <div className="h-6 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0.5 overflow-hidden">
                    <div
                      className="h-full rounded-md bg-gradient-to-l from-amber-500 to-orange-500 transition-all duration-300"
                      style={{ width: `${Math.max(3, (simTotalMb / maxBarMb) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-indigo-500" />
                  <span>حاسبة تخزين تفاعلية</span>
                </h4>
                <button
                  onClick={() => {
                    setSimRecords(50000);
                    setSimKbPerRecord(2);
                  }}
                  className="text-xs font-bold text-slate-500 hover:text-indigo-500 inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> إعادة
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <label htmlFor="ar-sim-rec">عدد السجلات</label>
                  <span className="font-mono-tabular text-indigo-600 dark:text-cyan-400">
                    {simRecords.toLocaleString()}
                  </span>
                </div>
                <input
                  id="ar-sim-rec"
                  type="range"
                  min={1000}
                  max={1500000}
                  step={1000}
                  value={simRecords}
                  onChange={(e) => setSimRecords(Number(e.target.value))}
                  className="w-full spatial-slider"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <label htmlFor="ar-sim-kb">حجم السجل الواحد (KB)</label>
                  <span className="font-mono-tabular text-indigo-600 dark:text-cyan-400">
                    {simKbPerRecord} KB
                  </span>
                </div>
                <input
                  id="ar-sim-kb"
                  type="range"
                  min={0.5}
                  max={32}
                  step={0.5}
                  value={simKbPerRecord}
                  onChange={(e) => setSimKbPerRecord(Number(e.target.value))}
                  className="w-full spatial-slider"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-center text-xs">
                <div>
                  <div className="text-slate-500">KB</div>
                  <div className="font-mono-tabular font-extrabold">{Math.round(simTotalKb).toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-slate-500">MB</div>
                  <div className="font-mono-tabular font-extrabold text-indigo-600 dark:text-indigo-300">
                    {simTotalMb.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">GB</div>
                  <div className="font-mono-tabular font-extrabold text-cyan-600 dark:text-cyan-300">
                    {simTotalGb.toFixed(3)}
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
