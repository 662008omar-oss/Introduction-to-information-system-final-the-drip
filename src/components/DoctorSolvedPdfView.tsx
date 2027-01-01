import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Printer,
  XCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ALL_BANK_QUESTIONS,
  LECTURES_META,
  REFERENCE_PDF_URL,
} from '../data/questionBankData';
import { BankQuestion } from '../types';
import { playClick } from '../utils/audio';

const AR_LETTER: Record<'a' | 'b' | 'c' | 'd', string> = {
  a: 'أ',
  b: 'ب',
  c: 'ج',
  d: 'د',
};

const ZOOM_STEPS = [85, 95, 100, 110, 120] as const;

export function DoctorSolvedPdfView() {
  const [showAnswers, setShowAnswers] = useState(true);
  const [zoomIndex, setZoomIndex] = useState(2); // 100%
  const [activeJump, setActiveJump] = useState<string>('cover');

  const zoom = ZOOM_STEPS[zoomIndex];

  const groupedLectures = useMemo(() => {
    return LECTURES_META.map((meta) => {
      const items = ALL_BANK_QUESTIONS.filter((q) => q.lecture === meta.number);
      return {
        meta,
        mcq: items.filter((q) => q.type === 'mcq'),
        tf: items.filter((q) => q.type === 'tf'),
        short: items.filter((q) => q.type === 'short'),
        essay: items.filter((q) => q.type === 'essay'),
      };
    });
  }, []);

  const jumpTo = (id: string) => {
    playClick();
    setActiveJump(id);
    const el = document.getElementById(`pdf-sheet-${id}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handlePrint = () => {
    playClick();
    window.print();
  };

  const totalQuestions = ALL_BANK_QUESTIONS.length;

  return (
    <div className="pt-4 sm:pt-6 pb-10 space-y-5 animate-view-enter">
      {/* Compact Sticky PDF Viewer Toolbar */}
      <div className="no-print sticky top-20 z-30 surface-panel rounded-2xl px-3 sm:px-4 py-3 shadow-lg backdrop-blur-md space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <FileText className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate">
                PDF الدكتور — النسخة الأصلية مجابة بالأخضر
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                9 محاضرات · {totalQuestions} سؤالاً مطابقاً للملف المرفق مع علامة صح (✓) خضراء على الإجابات
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              onClick={() => {
                playClick();
                setShowAnswers((v) => !v);
              }}
              className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                showAnswers
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'surface-muted text-slate-700 dark:text-slate-200 hover:border-emerald-500'
              }`}
            >
              {showAnswers ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{showAnswers ? 'الإجابات الخضراء: مفعّلة' : 'إظهار الإجابات الخضراء'}</span>
            </button>

            <div className="hidden sm:inline-flex items-center rounded-xl surface-muted border overflow-hidden h-9">
              <button
                onClick={() => {
                  playClick();
                  setZoomIndex((i) => Math.max(0, i - 1));
                }}
                disabled={zoomIndex === 0}
                className="px-2 h-full hover:bg-slate-200/70 dark:hover:bg-slate-700/60 disabled:opacity-40 cursor-pointer"
                title="تصغير"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 text-[11px] font-mono-tabular font-bold text-slate-700 dark:text-slate-200">
                {zoom}%
              </span>
              <button
                onClick={() => {
                  playClick();
                  setZoomIndex((i) => Math.min(ZOOM_STEPS.length - 1, i + 1));
                }}
                disabled={zoomIndex === ZOOM_STEPS.length - 1}
                className="px-2 h-full hover:bg-slate-200/70 dark:hover:bg-slate-700/60 disabled:opacity-40 cursor-pointer"
                title="تكبير"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            <a
              href={REFERENCE_PDF_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 h-9 px-2.5 rounded-xl surface-muted border text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition-colors"
              title="فتح ملف PDF الأصلي بدون حل"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden md:inline">الملف الأصلي</span>
            </a>

            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 text-xs font-bold transition-opacity cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>طباعة / PDF</span>
            </button>
          </div>
        </div>

        {/* Quick Page Jump Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 border-t border-slate-200/70 dark:border-slate-800/80 pt-2">
          {[
            { id: 'cover', label: 'الغلاف' },
            { id: 'contents', label: 'المحتويات' },
            ...LECTURES_META.map((m) => ({ id: `lec-${m.number}`, label: `محاضرة ${m.number}` })),
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => jumpTo(item.id)}
              className={`shrink-0 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer ${
                activeJump === item.id
                  ? 'bg-emerald-600/15 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                  : 'surface-muted text-slate-600 dark:text-slate-300 hover:border-emerald-400'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Authentic White PDF Pages Stack */}
      <div
        className="mx-auto space-y-6 transition-all duration-200"
        style={{ maxWidth: `${Math.round(820 * (zoom / 100))}px` }}
      >
        {/* PAGE 1: COVER (Exact replica of attached PDF Page 1) */}
        <article
          id="pdf-sheet-cover"
          dir="ltr"
          className="pdf-sheet pdf-page-break scroll-mt-44 bg-white text-slate-900 rounded-md shadow-2xl border border-slate-300/80 px-8 sm:px-14 py-16 sm:py-24 flex flex-col justify-between min-h-[680px] sm:min-h-[820px]"
        >
          <div className="my-auto text-center space-y-5">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#1e3a5f]">
              Information Systems
            </h1>
            <p dir="rtl" className="font-arabic text-xl sm:text-2xl font-bold text-[#1e3a5f]">
              نظم المعلومات
            </p>

            <div className="pt-8 space-y-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
                Question Bank with Model Answers
              </h2>
              <p dir="rtl" className="font-arabic text-lg sm:text-xl font-bold italic text-[#1e3a5f]">
                بنك الأسئلة مع الإجابات النموذجية
              </p>
            </div>

            <div className="pt-6 space-y-2 text-sm sm:text-base text-slate-700">
              <p>9 lectures - bilingual (English / Arabic) - solved directly in green</p>
              <p dir="rtl" className="font-arabic text-[#1e3a5f] font-semibold">
                9 محاضرات - ثنائي اللغة (إنجليزي / عربي) - مجاب عليه مباشرة بالأخضر
              </p>
            </div>

            {showAnswers && (
              <div className="pt-6 flex justify-center">
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-50 border-2 border-emerald-600 text-emerald-800 text-sm font-extrabold">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span dir="rtl" className="font-arabic">
                    الإجابات الصحيحة محددة باللون الأخضر مع علامة ✓
                  </span>
                </span>
              </div>
            )}
          </div>

          <div className="pt-8 border-t border-slate-200 text-center text-xs text-slate-600">
            Information Systems - Question Bank / <span className="font-arabic">بنك الأسئلة</span> | Page 1
          </div>
        </article>

        {/* PAGE 2: CONTENTS (Exact replica of attached PDF Page 2) */}
        <article
          id="pdf-sheet-contents"
          dir="ltr"
          className="pdf-sheet pdf-page-break scroll-mt-44 bg-white text-slate-900 rounded-md shadow-2xl border border-slate-300/80 px-7 sm:px-14 py-12 sm:py-16 flex flex-col justify-between min-h-[680px] sm:min-h-[820px]"
        >
          <div className="space-y-5">
            <div>
              <h2 className="text-3xl font-extrabold text-[#1e3a5f]">Contents</h2>
              <p dir="rtl" className="font-arabic text-base font-bold text-[#1e3a5f] text-right">
                المحتويات
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {LECTURES_META.map((lec) => (
                <button
                  key={lec.number}
                  onClick={() => jumpTo(`lec-${lec.number}`)}
                  className="w-full text-left group border-b border-slate-200 pb-2.5 hover:bg-emerald-50/60 px-2 py-1 rounded transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm sm:text-[15px] font-medium text-slate-900 group-hover:text-emerald-800">
                      Lecture {lec.number}: {lec.title.en}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 shrink-0">
                      {showAnswers && <Check className="w-3.5 h-3.5" />}
                      Page {lec.number + 2}
                    </span>
                  </div>
                  <div
                    dir="rtl"
                    className="font-arabic text-sm font-semibold text-[#1e3a5f] text-right mt-0.5"
                  >
                    المحاضرة {lec.number}: {lec.title.ar}
                  </div>
                </button>
              ))}
            </div>

            <div className="pt-4 space-y-1 text-xs sm:text-sm text-slate-700">
              <p>Question types per lecture: multiple choice, true/false with correction, short answer, essay/applied.</p>
              <p dir="rtl" className="font-arabic text-[#1e3a5f] text-right">
                أنواع الأسئلة في كل محاضرة: اختيار من متعدد، صح/خطأ مع التصحيح، أسئلة قصيرة، مقالي/تطبيقي.
              </p>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-200 text-center text-xs text-slate-600">
            Information Systems - Question Bank / <span className="font-arabic">بنك الأسئلة</span> | Page 2
          </div>
        </article>

        {/* PAGES 3–11: ALL 9 LECTURES (Exact PDF questions solved directly in green) */}
        {groupedLectures.map(({ meta, mcq, tf, short, essay }, lecIdx) => (
          <article
            key={meta.number}
            id={`pdf-sheet-lec-${meta.number}`}
            dir="ltr"
            className="pdf-sheet pdf-page-break scroll-mt-44 bg-white text-slate-900 rounded-md shadow-2xl border border-slate-300/80 px-6 sm:px-12 py-10 sm:py-12 space-y-6"
          >
            {/* Lecture Title Header */}
            <div className="border-b-2 border-[#1e3a5f] pb-3 space-y-1">
              {meta.number === 1 && (
                <div className="pb-2">
                  <div className="text-2xl font-extrabold tracking-wide text-[#1e3a5f]">
                    PART 1: QUESTIONS &amp; SOLVED ANSWERS
                  </div>
                  <div dir="rtl" className="font-arabic text-sm font-bold text-[#1e3a5f] text-right">
                    الجزء الأول: الأسئلة (مجاب عليها مباشرة باللون الأخضر)
                  </div>
                </div>
              )}
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#1e3a5f]">
                  Lecture {meta.number}: {meta.title.en}
                </h2>
                {showAnswers && (
                  <span className="no-print shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 border border-emerald-600 text-emerald-800 text-[11px] font-bold">
                    <Check className="w-3.5 h-3.5" />
                    مجاب
                  </span>
                )}
              </div>
              <p dir="rtl" className="font-arabic text-base sm:text-lg font-bold text-[#1e3a5f] text-right">
                المحاضرة {meta.number}: {meta.title.ar}
              </p>
            </div>

            {/* A. MULTIPLE CHOICE */}
            <section className="space-y-4">
              <div className="text-sm font-bold text-slate-800 border-b border-slate-200 pb-1 flex flex-wrap items-center justify-between gap-2">
                <span>A. Multiple choice</span>
                <span dir="rtl" className="font-arabic text-[#1e3a5f]">
                  اختر الإجابة الصحيحة
                </span>
              </div>

              <div className="space-y-5">
                {mcq.map((q) => (
                  <PdfMcqBlock key={q.id} q={q} showAnswers={showAnswers} />
                ))}
              </div>
            </section>

            {/* B. TRUE OR FALSE */}
            <section className="space-y-3 pt-2">
              <div className="text-sm font-bold text-slate-800 border-b border-slate-200 pb-1 flex flex-wrap items-center justify-between gap-2">
                <span>B. True or false (correct the false ones)</span>
                <span dir="rtl" className="font-arabic text-[#1e3a5f]">
                  صح أم خطأ (صحح الخطأ)
                </span>
              </div>

              <div className="space-y-3.5">
                {tf.map((q) => (
                  <PdfTfBlock key={q.id} q={q} showAnswers={showAnswers} />
                ))}
              </div>
            </section>

            {/* C. SHORT ANSWER */}
            <section className="space-y-3 pt-2">
              <div className="text-sm font-bold text-slate-800 border-b border-slate-200 pb-1 flex flex-wrap items-center justify-between gap-2">
                <span>C. Short answer</span>
                <span dir="rtl" className="font-arabic text-[#1e3a5f]">
                  أسئلة قصيرة
                </span>
              </div>

              <div className="space-y-4">
                {short.map((q) => (
                  <PdfOpenBlock key={q.id} q={q} showAnswers={showAnswers} label="Short Answer" />
                ))}
              </div>
            </section>

            {/* D. ESSAY / APPLIED */}
            <section className="space-y-3 pt-2">
              <div className="text-sm font-bold text-slate-800 border-b border-slate-200 pb-1 flex flex-wrap items-center justify-between gap-2">
                <span>D. Essay / applied</span>
                <span dir="rtl" className="font-arabic text-[#1e3a5f]">
                  سؤال مقالي / تطبيقي
                </span>
              </div>

              <div className="space-y-4">
                {essay.map((q) => (
                  <PdfOpenBlock key={q.id} q={q} showAnswers={showAnswers} label="Model Answer" />
                ))}
              </div>
            </section>

            {/* Authentic PDF Footer */}
            <div className="pt-5 mt-6 border-t border-slate-200 text-center text-xs text-slate-600">
              Information Systems - Question Bank / <span className="font-arabic">بنك الأسئلة</span> | Lecture {meta.number} · Page {lecIdx + 3}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function PdfMcqBlock({ q, showAnswers }: { q: BankQuestion; showAnswers: boolean }) {
  return (
    <div className="print-avoid-break space-y-2">
      <div className="space-y-0.5">
        <p className="text-sm sm:text-[15px] font-bold text-slate-950 leading-snug">
          <span className="font-mono-tabular mr-1.5">{q.id}</span>
          {q.prompt.en}
        </p>
        <p dir="rtl" className="font-arabic text-sm font-bold text-[#1e3a5f] text-right leading-snug">
          {q.prompt.ar}
        </p>
      </div>

      <div className="pl-5 sm:pl-7 space-y-1.5">
        {q.options?.map((opt) => {
          const isCorrect = opt.key === q.correctOption;
          const highlight = showAnswers && isCorrect;
          return (
            <div
              key={opt.key}
              className={`rounded-md px-2.5 py-1.5 transition-colors ${
                highlight
                  ? 'bg-emerald-100 border-2 border-emerald-600 text-emerald-950 shadow-xs'
                  : 'border border-transparent text-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className={`text-sm ${highlight ? 'font-extrabold text-emerald-900' : 'font-normal'}`}>
                  <span className="mr-1 font-semibold">{opt.key})</span>
                  {opt.en}
                </div>
                {highlight && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-extrabold shrink-0">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    <span dir="rtl" className="font-arabic">صح</span>
                  </span>
                )}
              </div>
              <div
                dir="rtl"
                className={`font-arabic text-xs sm:text-[13px] text-right mt-0.5 ${
                  highlight ? 'font-bold text-emerald-800' : 'text-[#1e3a5f]'
                }`}
              >
                {AR_LETTER[opt.key]}) {opt.ar}
              </div>
            </div>
          );
        })}
      </div>

      {showAnswers && (
        <div className="ml-5 sm:ml-7 rounded-md bg-emerald-50 border-l-4 border-emerald-600 px-3 py-1.5 text-xs text-emerald-950 space-y-0.5">
          <p className="font-semibold flex items-start gap-1.5">
            <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5 stroke-[2.5]" />
            <span>{q.answer.en}</span>
          </p>
          <p dir="rtl" className="font-arabic text-right font-medium text-emerald-900">
            {q.answer.ar}
          </p>
        </div>
      )}
    </div>
  );
}

function PdfTfBlock({ q, showAnswers }: { q: BankQuestion; showAnswers: boolean }) {
  const isTrue = q.correctBoolean === true;
  return (
    <div
      className={`print-avoid-break rounded-md px-3 py-2 space-y-1.5 ${
        showAnswers
          ? isTrue
            ? 'bg-emerald-50/70 border border-emerald-500/70'
            : 'bg-slate-50/80 border border-slate-300'
          : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-0.5 flex-1 min-w-0">
          <p className="text-sm sm:text-[15px] font-bold text-slate-950 leading-snug">
            <span className="font-mono-tabular mr-1.5">{q.id}</span>
            {q.prompt.en}
          </p>
          <p dir="rtl" className="font-arabic text-sm font-bold text-[#1e3a5f] text-right leading-snug">
            {q.prompt.ar}
          </p>
        </div>

        {showAnswers && (
          <span
            className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold ${
              isTrue
                ? 'bg-emerald-600 text-white'
                : 'bg-rose-600 text-white'
            }`}
          >
            {isTrue ? (
              <>
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                <span>True</span>
              </>
            ) : (
              <>
                <XCircle className="w-3.5 h-3.5" />
                <span>False</span>
              </>
            )}
          </span>
        )}
      </div>

      {showAnswers && (
        <div className="rounded bg-emerald-100/80 border-l-4 border-emerald-600 px-3 py-1.5 text-xs text-emerald-950 space-y-0.5">
          <p className="font-semibold flex items-start gap-1.5">
            <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5 stroke-[2.5]" />
            <span>{q.answer.en}</span>
          </p>
          <p dir="rtl" className="font-arabic text-right font-medium text-emerald-900">
            {q.answer.ar}
          </p>
        </div>
      )}
    </div>
  );
}

function PdfOpenBlock({
  q,
  showAnswers,
  label,
}: {
  q: BankQuestion;
  showAnswers: boolean;
  label: string;
}) {
  return (
    <div className="print-avoid-break space-y-2">
      <div className="space-y-0.5">
        <p className="text-sm sm:text-[15px] font-bold text-slate-950 leading-snug">
          <span className="font-mono-tabular mr-1.5">{q.id}</span>
          {q.prompt.en}
        </p>
        <p dir="rtl" className="font-arabic text-sm font-bold text-[#1e3a5f] text-right leading-snug">
          {q.prompt.ar}
        </p>
      </div>

      {showAnswers && (
        <div className="ml-4 sm:ml-6 rounded-md bg-emerald-50 border-2 border-emerald-500/80 px-3.5 py-2.5 space-y-1.5 text-emerald-950">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-700 uppercase tracking-wide">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{label}</span>
          </div>
          <p className="text-xs sm:text-sm font-medium leading-relaxed text-slate-900">
            {q.answer.en}
          </p>
          <p
            dir="rtl"
            className="font-arabic text-xs sm:text-sm font-semibold text-right leading-relaxed text-emerald-950 pt-1.5 border-t border-emerald-500/25"
          >
            {q.answer.ar}
          </p>
        </div>
      )}
    </div>
  );
}
