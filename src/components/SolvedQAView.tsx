import { useMemo, useState } from 'react';
import { Award, Check, Copy, Languages, Search } from 'lucide-react';
import {
  APPLIED_PROBLEM_PROMPT,
  DOCTOR_COMPLETIONS,
  DOCTOR_DEFINITIONS,
  DOCTOR_MCQ,
  DOCTOR_TRUE_FALSE,
} from '../data/doctorExamData';
import { ALL_BANK_QUESTIONS, LECTURES_META } from '../data/questionBankData';
import { playClick, playSuccess } from '../utils/audio';

interface SolvedItem {
  id: string;
  source: 'doctor' | 'bank';
  categoryLabel: string;
  lecture?: number;
  questionAr: string;
  questionEn: string;
  answerAr: string;
  answerEn: string;
  copyText: string;
}

export function SolvedQAView() {
  const [filter, setFilter] = useState<'all' | 'doctor' | number>('all');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showArabicTrans, setShowArabicTrans] = useState(true);

  const allItems = useMemo<SolvedItem[]>(() => {
    const list: SolvedItem[] = [];

    // 1. All Doctor's Exam Questions first
    DOCTOR_DEFINITIONS.forEach((d) => {
      list.push({
        id: d.id,
        source: 'doctor',
        categoryLabel: 'أسئلة الدكتور · (أ) تعريف',
        questionAr: `عرّف: ${d.term.ar}`,
        questionEn: `Define: ${d.term.en}`,
        answerAr: `${d.definition.ar} — مثال: ${d.example.ar}`,
        answerEn: `${d.definition.en} — Example: ${d.example.en}`,
        copyText: `${d.term.ar} (${d.term.en}):\n${d.definition.ar}\n${d.definition.en}`,
      });
    });

    DOCTOR_MCQ.forEach((q) => {
      const correctOpt = q.options.find((o) => o.key === q.correctKey);
      list.push({
        id: q.id,
        source: 'doctor',
        categoryLabel: 'أسئلة الدكتور · (ب) اختيار من متعدد',
        questionAr: q.question.ar,
        questionEn: q.question.en,
        answerAr: `الإجابة (${q.correctKey.toUpperCase()}): ${correctOpt?.ar} — ${q.rationale.ar}`,
        answerEn: `Answer (${q.correctKey.toUpperCase()}): ${correctOpt?.en} — ${q.rationale.en}`,
        copyText: `${q.question.ar}\nالإجابة الصحيحة: ${correctOpt?.ar} (${correctOpt?.en})\nالشرح: ${q.rationale.ar}`,
      });
    });

    DOCTOR_COMPLETIONS.forEach((c) => {
      list.push({
        id: c.id,
        source: 'doctor',
        categoryLabel: 'أسئلة الدكتور · (ج) أكمل',
        questionAr: `${c.before.ar} ...... ${c.after.ar}`,
        questionEn: `${c.before.en} ______ ${c.after.en}`,
        answerAr: `الإجابة: ${c.canonicalAnswer.ar} — ${c.explanation.ar}`,
        answerEn: `Answer: ${c.canonicalAnswer.en} — ${c.explanation.en}`,
        copyText: `${c.before.ar} ${c.canonicalAnswer.ar}${c.after.ar}\n${c.explanation.ar}`,
      });
    });

    DOCTOR_TRUE_FALSE.forEach((t) => {
      list.push({
        id: t.id,
        source: 'doctor',
        categoryLabel: 'أسئلة الدكتور · (د) صح/خطأ وتصحيح',
        questionAr: t.statement.ar,
        questionEn: t.statement.en,
        answerAr: `خطأ (False) — التصحيح: ${t.correctedStatement.ar}`,
        answerEn: `False — Correction: ${t.correctedStatement.en}`,
        copyText: `${t.statement.ar}\nالإجابة: خطأ — التصحيح: ${t.correctedStatement.ar}`,
      });
    });

    list.push({
      id: 'doc-applied',
      source: 'doctor',
      categoryLabel: 'أسئلة الدكتور · (هـ) مسألة تطبيقية',
      questionAr: APPLIED_PROBLEM_PROMPT.scenario.ar,
      questionEn: APPLIED_PROBLEM_PROMPT.scenario.en,
      answerAr:
        '(1) 5,000 × 2 KB = 10,000 KB ÷ 1,024 ≈ 9.77 MB.\n(2) 500,000 × 2 KB = 1,000,000 KB ÷ 1,024 ÷ 1,024 ≈ 0.95 GB.\n(3) المفتاح الأساسي الأنسب: Customer_ID لأنه فريد (UNIQUE) وغير فارغ (NOT NULL) ولا يتكرر بين العملاء.',
      answerEn:
        '(i) 10,000 / 1,024 ≈ 9.77 MB. (ii) 1,000,000 / 1,024 / 1,024 ≈ 0.95 GB. (iii) Customer_ID (unique & NOT NULL primary key).',
      copyText:
        'مسألة المتجر:\n(1) 5,000 × 2 = 10,000 KB ÷ 1,024 ≈ 9.77 MB\n(2) 500,000 × 2 = 1,000,000 KB ÷ 1,024 ÷ 1,024 ≈ 0.95 GB\n(3) المفتاح الأساسي: Customer_ID (فريد وغير فارغ)',
    });

    // 2. All 98 Question Bank items
    ALL_BANK_QUESTIONS.forEach((q) => {
      const typeAr =
        q.type === 'mcq'
          ? 'اختيار من متعدد'
          : q.type === 'tf'
            ? 'صح وخطأ'
            : q.type === 'short'
              ? 'قصير'
              : 'مقالي';
      list.push({
        id: `bank-${q.id}`,
        source: 'bank',
        lecture: q.lecture,
        categoryLabel: `المحاضرة ${q.lecture} · س${q.id} · ${typeAr}`,
        questionAr: q.prompt.ar,
        questionEn: q.prompt.en,
        answerAr: q.answer.ar,
        answerEn: q.answer.en,
        copyText: `س${q.id}: ${q.prompt.ar}\n${q.answer.ar}`,
      });
    });

    return list;
  }, []);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allItems.filter((item) => {
      if (filter === 'doctor' && item.source !== 'doctor') return false;
      if (typeof filter === 'number' && item.lecture !== filter) return false;
      if (q) {
        const hay = `${item.questionAr} ${item.questionEn} ${item.answerAr} ${item.answerEn} ${item.categoryLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allItems, filter, search]);

  const handleCopy = async (item: SolvedItem) => {
    try {
      await navigator.clipboard.writeText(item.copyText);
      playSuccess();
      setCopiedId(item.id);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === item.id ? null : curr));
      }, 1800);
    } catch {
      playClick();
    }
  };

  return (
    <div className="space-y-6 animate-view-enter pt-5">
      {/* Header & Filter Bar */}
      <section className="surface-panel rounded-3xl p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              الأسئلة المجابة (سؤال + إجابة جاهزة)
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              مراجعة سريعة ومباشرة تضم جميع أسئلة الدكتور + كل أسئلة بنك المحاضرات (1–9) مع إجابتها النموذجية المظللة وزر النسخ الفوري.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                playClick();
                setShowArabicTrans((v) => !v);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                showArabicTrans
                  ? 'bg-cyan-600 border-cyan-600 text-white'
                  : 'surface-muted text-slate-700 dark:text-slate-200 hover:border-cyan-400'
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{showArabicTrans ? 'إخفاء ترجمة الأسئلة' : 'إظهار ترجمة الأسئلة بالعربي'}</span>
            </button>
            <div className="text-sm font-mono-tabular font-bold text-indigo-600 dark:text-cyan-400">
              {filteredItems.length} سؤال مجاب
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between pt-3 border-t border-slate-200/80 dark:border-slate-800/80">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => {
                playClick();
                setFilter('all');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                filter === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
              }`}
            >
              الكل ({allItems.length})
            </button>
            <button
              onClick={() => {
                playClick();
                setFilter('doctor');
              }}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                filter === 'doctor'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>أسئلة الدكتور فقط (16)</span>
            </button>

            <select
              aria-label="تصفية حسب المحاضرة"
              value={typeof filter === 'number' ? String(filter) : ''}
              onChange={(e) => {
                playClick();
                setFilter(e.target.value ? Number(e.target.value) : 'all');
              }}
              className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
            >
              <option value="">تصفية حسب المحاضرة...</option>
              {LECTURES_META.map((l) => (
                <option key={l.number} value={l.number}>
                  المحاضرة {l.number}: {l.title.ar}
                </option>
              ))}
            </select>
          </div>

          <div className="relative sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث داخل الأسئلة أو الإجابات..."
              className="w-full pr-9 pl-3 py-1.5 rounded-lg text-xs bg-white dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>
      </section>

      {/* Solved Q&A Feed */}
      <section className="space-y-3.5">
        {filteredItems.map((item) => {
          const isCopied = copiedId === item.id;
          return (
            <article key={item.id} className="surface-panel rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`text-xs font-bold ${
                    item.source === 'doctor'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-indigo-600 dark:text-cyan-400'
                  }`}
                >
                  {item.categoryLabel}
                </span>

                <button
                  onClick={() => handleCopy(item)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    isCopied
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'surface-muted text-slate-700 dark:text-slate-200 hover:border-indigo-400'
                  }`}
                >
                  {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{isCopied ? 'تم النسخ!' : 'نسخ الإجابة'}</span>
                </button>
              </div>

              <div className="space-y-2">
                <h2 dir="ltr" className="text-base sm:text-[17px] font-extrabold text-slate-900 dark:text-white leading-relaxed text-left">
                  {item.questionEn}
                </h2>
                {showArabicTrans && (
                  <div className="rounded-lg bg-cyan-50/90 dark:bg-cyan-500/10 border border-cyan-500/30 px-3 py-2 text-xs sm:text-sm font-bold text-cyan-950 dark:text-cyan-200">
                    <span className="text-[11px] opacity-75 ml-1.5">ترجمة السؤال:</span>
                    {item.questionAr}
                  </div>
                )}
              </div>

              {/* Highlighted Exact Bank Model Answer Box */}
              <div className="rounded-xl bg-emerald-50/90 dark:bg-emerald-500/12 border border-emerald-500/45 p-4 space-y-2">
                <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                  الإجابة النموذجية (كما هي في البنك — يمكنك الإجابة عربي أو إنجليزي):
                </div>
                <p dir="ltr" className="text-sm sm:text-[15px] font-bold text-emerald-950 dark:text-emerald-100 leading-relaxed text-left whitespace-pre-line">
                  {item.answerEn}
                </p>
                <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200 leading-relaxed pt-2 border-t border-emerald-500/20 whitespace-pre-line">
                  {item.answerAr}
                </p>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
