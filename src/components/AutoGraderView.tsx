import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Copy,
  History,
  Loader2,
  RotateCcw,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  DOCTOR_COMPLETIONS,
  DOCTOR_DEFINITIONS,
  DOCTOR_MCQ,
  DOCTOR_TRUE_FALSE,
} from '../data/doctorExamData';
import { ALL_BANK_QUESTIONS } from '../data/questionBankData';
import {
  playCheerfulSuccess,
  playClick,
  playError,
  triggerVibration,
} from '../utils/audio';

type GraderQuestionType = 'essay' | 'tf' | 'mcq' | 'completion';
type GraderStatus = 'correct' | 'partial' | 'incorrect';

interface GradeResult {
  status: GraderStatus;
  statusLabel: string;
  score: number;
  matched_points: string[];
  missing_or_wrong_points: string[];
  feedback_ar: string;
  requiredAction: string;
  gradedBy: 'deterministic' | 'ai';
}

interface HistoryEntry {
  id: string;
  timestamp: number;
  questionType: GraderQuestionType;
  question: string;
  modelAnswer: string;
  studentAnswer: string;
  result: GradeResult;
}

interface PresetOption {
  id: string;
  group: string;
  label: string;
  questionType: GraderQuestionType;
  question: string;
  modelAnswer: string;
}

const HISTORY_KEY = 'is_auto_grader_history_v2';

const TYPE_META: {
  id: GraderQuestionType;
  label: string;
  rule: string;
}[] = [
  {
    id: 'essay',
    label: 'مقالي',
    rule: 'تقييم صارم بالعناصر الأساسية: ✅ صح (80–100%) / ⚠️ متقاربة (40–79%) / ❌ غلط (أقل من 40%).',
  },
  {
    id: 'tf',
    label: 'صح وخطأ',
    rule: 'تصحيح صارم بدون «متقاربة»: صح = 100% أو غلط = 0%.',
  },
  {
    id: 'mcq',
    label: 'اختيار من متعدد',
    rule: 'تصحيح صارم بدون «متقاربة»: صح = 100% أو غلط = 0%.',
  },
  {
    id: 'completion',
    label: 'إكمال مباشر',
    rule: 'تصحيح صارم بدون «متقاربة»: صح = 100% أو غلط = 0% (يمكن فصل البدائل بـ |).',
  },
];

function loadHistory(): HistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 15) : [];
  } catch {
    return [];
  }
}

function saveHistory(items: HistoryEntry[]) {
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 15)));
  } catch {
    // Ignore storage quota errors
  }
}

function formatTypeLabel(type: GraderQuestionType): string {
  return TYPE_META.find((t) => t.id === type)?.label ?? type;
}

function toStrictJsonObject(r: GradeResult) {
  return {
    status: r.status,
    score: r.score,
    matched_points: r.matched_points,
    missing_or_wrong_points: r.missing_or_wrong_points,
    feedback_ar: r.feedback_ar,
  };
}

export function AutoGraderView() {
  const [questionType, setQuestionType] = useState<GraderQuestionType>('essay');
  const [question, setQuestion] = useState('');
  const [modelAnswer, setModelAnswer] = useState('');
  const [studentAnswer, setStudentAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [lastDurationSec, setLastDurationSec] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<GradeResult | null>(null);
  const [showJson, setShowJson] = useState(false);
  const [copiedMode, setCopiedMode] = useState<'text' | 'json' | null>(null);
  const [shakeResult, setShakeResult] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState('');
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());

  const presets = useMemo<PresetOption[]>(() => {
    const list: PresetOption[] = [];

    for (const d of DOCTOR_DEFINITIONS) {
      list.push({
        id: `doc-def-${d.id}`,
        group: 'أسئلة الدكتور — تعريفات (مقالي)',
        label: `تعريف ${d.number}: ${d.term.en} (${d.term.ar})`,
        questionType: 'essay',
        question: `Define ${d.term.en}. / عرّف ${d.term.ar}.`,
        modelAnswer: `${d.definition.en}\n${d.definition.ar}`,
      });
    }

    for (const q of DOCTOR_MCQ) {
      const correctOpt = q.options.find((o) => o.key === q.correctKey);
      list.push({
        id: `doc-mcq-${q.id}`,
        group: 'أسئلة الدكتور — اختيار من متعدد',
        label: `س ${q.number}: ${q.question.ar.slice(0, 48)}`,
        questionType: 'mcq',
        question: `${q.question.en}\n${q.question.ar}`,
        modelAnswer: `${q.correctKey}) ${correctOpt?.en ?? ''}`,
      });
    }

    for (const c of DOCTOR_COMPLETIONS) {
      list.push({
        id: `doc-comp-${c.id}`,
        group: 'أسئلة الدكتور — إكمال مباشر',
        label: `أكمل ${c.number}: ${c.before.ar.slice(0, 42)}...`,
        questionType: 'completion',
        question: `${c.before.en} ______${c.after.en}\n${c.before.ar} ______${c.after.ar}`,
        modelAnswer: [c.canonicalAnswer.en, c.canonicalAnswer.ar, ...c.aliases]
          .filter((v, i, a) => v && a.indexOf(v) === i)
          .join(' | '),
      });
    }

    for (const t of DOCTOR_TRUE_FALSE) {
      list.push({
        id: `doc-tf-${t.id}`,
        group: 'أسئلة الدكتور — صح وخطأ',
        label: `صح/خطأ ${t.number}: ${t.statement.ar.slice(0, 44)}`,
        questionType: 'tf',
        question: `${t.statement.en}\n${t.statement.ar}`,
        modelAnswer: t.isTrue ? 'True' : 'False',
      });
    }

    for (const q of ALL_BANK_QUESTIONS.filter((x) => x.type === 'essay')) {
      list.push({
        id: `bank-essay-${q.id}`,
        group: 'بنك الأسئلة — الأسئلة المقالية (9 نماذج)',
        label: `${q.id} (م${q.lecture}): ${q.prompt.ar.slice(0, 52)}`,
        questionType: 'essay',
        question: `${q.prompt.en}\n${q.prompt.ar}`,
        modelAnswer: `${q.answer.en}\n${q.answer.ar}`,
      });
    }

    for (const q of ALL_BANK_QUESTIONS.filter((x) => x.type === 'short')) {
      list.push({
        id: `bank-short-${q.id}`,
        group: 'بنك الأسئلة — أسئلة قصيرة (مقالي)',
        label: `${q.id} (م${q.lecture}): ${q.prompt.ar.slice(0, 52)}`,
        questionType: 'essay',
        question: `${q.prompt.en}\n${q.prompt.ar}`,
        modelAnswer: `${q.answer.en}\n${q.answer.ar}`,
      });
    }

    for (const q of ALL_BANK_QUESTIONS.filter((x) => x.type === 'tf')) {
      list.push({
        id: `bank-tf-${q.id}`,
        group: 'بنك الأسئلة — صح وخطأ',
        label: `${q.id} (م${q.lecture}): ${q.prompt.ar.slice(0, 50)}`,
        questionType: 'tf',
        question: `${q.prompt.en}\n${q.prompt.ar}`,
        modelAnswer: q.correctBoolean ? 'True' : 'False',
      });
    }

    for (const q of ALL_BANK_QUESTIONS.filter((x) => x.type === 'mcq')) {
      const correctOpt = q.options?.find((o) => o.key === q.correctOption);
      list.push({
        id: `bank-mcq-${q.id}`,
        group: 'بنك الأسئلة — اختيار من متعدد',
        label: `${q.id} (م${q.lecture}): ${q.prompt.ar.slice(0, 50)}`,
        questionType: 'mcq',
        question: `${q.prompt.en}\n${q.prompt.ar}`,
        modelAnswer: `${q.correctOption ?? ''}) ${correctOpt?.en ?? ''}`,
      });
    }

    return list;
  }, []);

  const presetGroups = useMemo(() => {
    const map = new Map<string, PresetOption[]>();
    for (const p of presets) {
      if (!map.has(p.group)) map.set(p.group, []);
      map.get(p.group)!.push(p);
    }
    return Array.from(map.entries());
  }, [presets]);

  const handleSelectPreset = (id: string) => {
    setSelectedPreset(id);
    if (!id) return;
    const found = presets.find((p) => p.id === id);
    if (!found) return;
    playClick();
    setQuestionType(found.questionType);
    setQuestion(found.question);
    setModelAnswer(found.modelAnswer);
    setStudentAnswer('');
    setResult(null);
    setErrorMsg(null);
  };

  const handleReset = () => {
    playClick();
    setSelectedPreset('');
    setQuestion('');
    setModelAnswer('');
    setStudentAnswer('');
    setResult(null);
    setErrorMsg(null);
    setShowJson(false);
  };

  const handleGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setCopiedMode(null);

    if (!question.trim() || !modelAnswer.trim() || !studentAnswer.trim()) {
      setErrorMsg('يرجى تعبئة السؤال وإجابة النموذج وإجابة الطالب قبل التصحيح.');
      playError();
      return;
    }

    setLoading(true);
    setElapsedMs(0);
    setLastDurationSec(null);
    const startTime = performance.now();
    const timer = window.setInterval(() => {
      setElapsedMs(performance.now() - startTime);
    }, 100);
    try {
      const response = await fetch('/api/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionType,
          question: question.trim(),
          model_answer: modelAnswer.trim(),
          student_answer: studentAnswer.trim(),
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setErrorMsg(
          typeof data?.error === 'string'
            ? data.error
            : 'تعذّر إتمام التصحيح. يرجى المحاولة مرة أخرى.',
        );
        playError();
        return;
      }

      const graded = data as GradeResult;
      setResult(graded);

      if (graded.status === 'correct') {
        playCheerfulSuccess();
      } else if (graded.status === 'incorrect') {
        playError();
        triggerVibration([70, 40, 90]);
        setShakeResult(false);
        window.setTimeout(() => setShakeResult(true), 10);
        window.setTimeout(() => setShakeResult(false), 520);
      } else {
        playClick();
      }

      const entry: HistoryEntry = {
        id: `${Date.now()}`,
        timestamp: Date.now(),
        questionType,
        question: question.trim(),
        modelAnswer: modelAnswer.trim(),
        studentAnswer: studentAnswer.trim(),
        result: graded,
      };
      const updated = [entry, ...history].slice(0, 15);
      setHistory(updated);
      saveHistory(updated);
      setLastDurationSec(((performance.now() - startTime) / 1000).toFixed(1));
    } catch {
      setErrorMsg('حدث خطأ في الاتصال بالخادم أثناء التصحيح. حاول مرة أخرى.');
      playError();
    } finally {
      window.clearInterval(timer);
      setLoading(false);
    }
  };

  const handleCopyJson = () => {
    if (!result) return;
    navigator.clipboard
      ?.writeText(JSON.stringify(toStrictJsonObject(result), null, 2))
      .catch(() => {});
    playClick();
    setCopiedMode('json');
    window.setTimeout(() => setCopiedMode(null), 1800);
  };

  const handleCopyText = () => {
    if (!result) return;
    const lines = [
      `- الحالة: ${result.statusLabel}`,
      `- نسبة التغطية: ${result.score}%`,
      ...(result.matched_points.length > 0
        ? [`- العناصر الصحيحة: ${result.matched_points.join(' | ')}`]
        : []),
      ...(result.missing_or_wrong_points.length > 0
        ? [`- العناصر الناقصة/الخاطئة: ${result.missing_or_wrong_points.join(' | ')}`]
        : []),
      `- السبب: ${result.feedback_ar}`,
      `- المطلوب (إن وجد): ${result.requiredAction}`,
    ];
    navigator.clipboard?.writeText(lines.join('\n')).catch(() => {});
    playClick();
    setCopiedMode('text');
    window.setTimeout(() => setCopiedMode(null), 1800);
  };

  const handleLoadHistory = (entry: HistoryEntry) => {
    playClick();
    setQuestionType(entry.questionType);
    setQuestion(entry.question);
    setModelAnswer(entry.modelAnswer);
    setStudentAnswer(entry.studentAnswer);
    setResult(entry.result);
    setErrorMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearHistory = () => {
    playClick();
    setHistory([]);
    saveHistory([]);
  };

  const activeTypeMeta = TYPE_META.find((t) => t.id === questionType)!;

  return (
    <div className="pt-5 sm:pt-7 space-y-5 animate-view-enter">
      {/* Header Banner */}
      <section className="surface-panel rounded-3xl p-5 sm:p-6 shadow-lg space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-cyan-400">
              <ClipboardCheck className="w-4 h-4" />
              <span>تصحيح صارم بالعناصر الأساسية · حدود درجات مضبوطة (80% / 40%)</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              المصحح الآلي للامتحانات
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              يقارن إجابة الطالب بكل عنصر أساسي في إجابة النموذج (عربي أو إنجليزي)، ويُرجع العناصر
              الصحيحة والناقصة أو الخاطئة مع نسبة التغطية الدقيقة وحالة التصحيح النهائية ونتيجة JSON
              جاهزة للنسخ.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl surface-muted border text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>مسح الحقول</span>
          </button>
        </div>
      </section>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Form Card */}
        <form
          onSubmit={handleGrade}
          className="lg:col-span-7 surface-panel rounded-3xl p-5 sm:p-6 shadow-lg space-y-4"
        >
          {/* Question Type Selector */}
          <div className="space-y-2">
            <label className="text-xs font-extrabold text-slate-700 dark:text-slate-200 block">
              نوع السؤال
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {TYPE_META.map((t) => {
                const active = questionType === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      playClick();
                      setQuestionType(t.id);
                      setResult(null);
                      setErrorMsg(null);
                    }}
                    className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-500/25'
                        : 'surface-muted text-slate-700 dark:text-slate-200 hover:border-indigo-400'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] font-semibold text-indigo-700 dark:text-cyan-300 bg-indigo-500/10 border border-indigo-500/25 rounded-lg px-3 py-1.5">
              {activeTypeMeta.rule}
            </p>
          </div>

          {/* Optional Preset Loader */}
          <div className="space-y-1.5">
            <label
              htmlFor="grader-preset"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300"
            >
              <BookOpenCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>اختيار سؤال جاهز من البنك أو أسئلة الدكتور (اختياري)</span>
            </label>
            <select
              id="grader-preset"
              value={selectedPreset}
              onChange={(e) => handleSelectPreset(e.target.value)}
              className="w-full h-10 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">— اختر سؤالاً لتعبئته تلقائياً أو اكتب سؤالاً مخصصاً —</option>
              {presetGroups.map(([group, items]) => (
                <optgroup key={group} label={group}>
                  {items.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          {/* Question Input */}
          <div className="space-y-1.5">
            <label
              htmlFor="grader-question"
              className="text-xs font-extrabold text-slate-700 dark:text-slate-200 block"
            >
              السؤال <span className="font-mono-tabular text-[10px] opacity-60">(question)</span>
            </label>
            <textarea
              id="grader-question"
              rows={2}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="اكتب السؤال هنا (عربي أو إنجليزي)..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 p-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
            />
          </div>

          {/* Model Answer Input */}
          <div className="space-y-1.5">
            <label
              htmlFor="grader-model"
              className="text-xs font-extrabold text-slate-700 dark:text-slate-200 block"
            >
              إجابة النموذج{' '}
              <span className="font-mono-tabular text-[10px] opacity-60">(model_answer)</span>
            </label>
            <textarea
              id="grader-model"
              rows={3}
              value={modelAnswer}
              onChange={(e) => setModelAnswer(e.target.value)}
              placeholder={
                questionType === 'tf'
                  ? 'مثال: True أو صح / False أو خطأ'
                  : questionType === 'mcq'
                    ? 'مثال: b) Information أو b'
                    : questionType === 'completion'
                      ? 'مثال: DBMS | نظام إدارة قواعد البيانات'
                      : 'اكتب الإجابة النموذجية المرجعية هنا...'
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 p-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
            />
          </div>

          {/* Student Answer Input */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="grader-student"
                className="text-xs font-extrabold text-slate-700 dark:text-slate-200"
              >
                إجابة الطالب{' '}
                <span className="font-mono-tabular text-[10px] opacity-60">(student_answer)</span>
              </label>

              {questionType === 'tf' && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setStudentAnswer('صح');
                    }}
                    className="px-2.5 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold cursor-pointer hover:bg-emerald-500/25"
                  >
                    صح (True)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setStudentAnswer('خطأ');
                    }}
                    className="px-2.5 py-0.5 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-700 dark:text-rose-300 text-[11px] font-bold cursor-pointer hover:bg-rose-500/25"
                  >
                    خطأ (False)
                  </button>
                </div>
              )}

              {questionType === 'mcq' && (
                <div className="flex items-center gap-1">
                  {(['a', 'b', 'c', 'd'] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => {
                        playClick();
                        setStudentAnswer(k);
                      }}
                      className="w-7 h-6 rounded-md surface-muted border text-[11px] font-extrabold font-mono-tabular uppercase hover:border-indigo-500 cursor-pointer"
                    >
                      {k}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <textarea
              id="grader-student"
              rows={3}
              value={studentAnswer}
              onChange={(e) => setStudentAnswer(e.target.value)}
              placeholder="اكتب إجابة الطالب هنا (عربي أو إنجليزي)..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 p-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl bg-rose-500/10 border border-rose-500/40 px-3.5 py-2.5 text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center gap-2"
            >
              <XCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-extrabold shadow-md shadow-indigo-500/25 flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جارٍ التصحيح السريع... {(elapsedMs / 1000).toFixed(1)} ث</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>صحّح الإجابة</span>
                {lastDurationSec && (
                  <span className="text-[11px] font-mono-tabular opacity-85 mr-1">
                    ({lastDurationSec} ث)
                  </span>
                )}
              </>
            )}
          </button>
        </form>

        {/* Output Result Column */}
        <div className="lg:col-span-5 space-y-5">
          <section
            className={`surface-panel rounded-3xl p-5 sm:p-6 shadow-lg space-y-4 transition-all ${
              shakeResult ? 'animate-wrong-shake' : ''
            } ${
              result?.status === 'correct'
                ? 'border-emerald-500/60 ring-1 ring-emerald-500/20'
                : result?.status === 'partial'
                  ? 'border-amber-500/60 ring-1 ring-amber-500/20'
                  : result?.status === 'incorrect'
                    ? 'border-rose-500/60 ring-1 ring-rose-500/20'
                    : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                نتيجة التصحيح
              </h2>
              {result && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setShowJson((v) => !v);
                    }}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                      showJson
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'surface-muted text-slate-700 dark:text-slate-200 hover:border-indigo-400'
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyJson}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg surface-muted border text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-indigo-400 cursor-pointer"
                  >
                    {copiedMode === 'json' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedMode === 'json' ? 'نُسخ' : 'نسخ JSON'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyText}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg surface-muted border text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-indigo-400 cursor-pointer"
                  >
                    {copiedMode === 'text' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedMode === 'text' ? 'نُسخ' : 'نص'}</span>
                  </button>
                </div>
              )}
            </div>

            {!result ? (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-2 text-slate-500 dark:text-slate-400">
                <ClipboardCheck className="w-8 h-8 mx-auto opacity-45" />
                <p className="text-xs font-semibold">
                  ستظهر هنا نتيجة التصحيح مع العناصر الصحيحة والناقصة أو الخاطئة ونسبة التغطية
                  (score) وصيغة JSON المعتمدة.
                </p>
              </div>
            ) : showJson ? (
              <pre
                dir="ltr"
                className="rounded-2xl bg-slate-950 text-emerald-300 p-4 text-xs font-mono-tabular overflow-x-auto leading-relaxed border border-slate-800"
              >
                {JSON.stringify(toStrictJsonObject(result), null, 2)}
              </pre>
            ) : (
              <div className="space-y-4">
                {/* Status Banner */}
                <div
                  className={`rounded-2xl p-4 flex items-center justify-between gap-3 border ${
                    result.status === 'correct'
                      ? 'bg-emerald-500/12 border-emerald-500/50 text-emerald-800 dark:text-emerald-200'
                      : result.status === 'partial'
                        ? 'bg-amber-500/12 border-amber-500/50 text-amber-800 dark:text-amber-200'
                        : 'bg-rose-500/12 border-rose-500/50 text-rose-800 dark:text-rose-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {result.status === 'correct' ? (
                      <CheckCircle2 className="w-7 h-7 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : result.status === 'partial' ? (
                      <AlertTriangle className="w-7 h-7 shrink-0 text-amber-600 dark:text-amber-400" />
                    ) : (
                      <XCircle className="w-7 h-7 shrink-0 text-rose-600 dark:text-rose-400" />
                    )}
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold opacity-80">الحالة</div>
                      <div className="text-base font-extrabold">{result.statusLabel}</div>
                    </div>
                  </div>
                  <div className="text-left font-mono-tabular shrink-0">
                    <div className="text-[10px] font-bold opacity-75">score</div>
                    <div className="text-2xl font-extrabold">{result.score}%</div>
                  </div>
                </div>

                {/* Coverage Progress Bar with 40% / 80% threshold ticks */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    <span>نسبة التغطية العلمية</span>
                    <span className="font-mono-tabular">غلط &lt;40% · متقاربة 40–79% · صح ≥80%</span>
                  </div>
                  <div className="relative h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        result.status === 'correct'
                          ? 'bg-emerald-500'
                          : result.status === 'partial'
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                      }`}
                      style={{ width: `${result.score}%` }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute top-0 bottom-0 w-px bg-slate-500/60"
                      style={{ left: '40%' }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute top-0 bottom-0 w-px bg-slate-500/60"
                      style={{ left: '80%' }}
                    />
                  </div>
                </div>

                {/* Matched Points */}
                {result.matched_points.length > 0 && (
                  <div className="rounded-xl bg-emerald-500/8 border border-emerald-500/30 p-3 space-y-1.5">
                    <div className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
                      العناصر التي أصبت فيها ({result.matched_points.length})
                    </div>
                    <ul className="space-y-1 text-xs text-slate-800 dark:text-slate-100">
                      {result.matched_points.map((pt, i) => (
                        <li key={i} className="flex items-start gap-1.5 leading-relaxed">
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Missing or Wrong Points */}
                {result.missing_or_wrong_points.length > 0 && (
                  <div className="rounded-xl bg-rose-500/8 border border-rose-500/30 p-3 space-y-1.5">
                    <div className="text-[11px] font-extrabold text-rose-700 dark:text-rose-300">
                      العناصر الناقصة أو الخاطئة ({result.missing_or_wrong_points.length})
                    </div>
                    <ul className="space-y-1 text-xs text-slate-800 dark:text-slate-100">
                      {result.missing_or_wrong_points.map((pt, i) => (
                        <li key={i} className="flex items-start gap-1.5 leading-relaxed">
                          <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Concise Feedback */}
                <div className="rounded-xl surface-muted p-3 space-y-1 text-sm">
                  <div className="text-[11px] font-extrabold text-slate-500 dark:text-slate-400">
                    الشرح المباشر (feedback_ar)
                  </div>
                  <p className="text-slate-800 dark:text-slate-100 leading-relaxed font-medium text-xs sm:text-sm">
                    {result.feedback_ar}
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Recent History */}
          {history.length > 0 && (
            <section className="surface-panel rounded-3xl p-4 sm:p-5 shadow-md space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 dark:text-slate-200">
                  <History className="w-4 h-4 text-indigo-500" />
                  <span>سجل التصحيح الأخير ({history.length})</span>
                </div>
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-rose-500 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>مسح</span>
                </button>
              </div>
              <div className="space-y-1.5 max-h-60 overflow-y-auto pl-1">
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleLoadHistory(item)}
                    className="w-full text-right rounded-xl surface-muted hover:border-indigo-400 border px-3 py-2 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                        {item.question.split('\n')[0]}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {formatTypeLabel(item.questionType)} · {item.result.score}%
                      </div>
                    </div>
                    <span className="shrink-0 text-[11px] font-extrabold">
                      {item.result.status === 'correct'
                        ? '✅'
                        : item.result.status === 'partial'
                          ? '⚠️'
                          : '❌'}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
