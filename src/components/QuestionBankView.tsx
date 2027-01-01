import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Eye,
  EyeOff,
  FileText,
  Layers,
  Play,
  RotateCcw,
  RotateCw,
  Search,
  Shuffle,
  Target,
  Trash2,
  XCircle,
} from 'lucide-react';
import { ALL_BANK_QUESTIONS, LECTURES_META } from '../data/questionBankData';
import {
  BankProgress,
  BankQuestion,
  BankViewMode,
  LanguageMode,
  QuestionType,
} from '../types';
import { playClick, playError, playFlip, playSuccess } from '../utils/audio';
import { BilingualTextView } from './BilingualTextView';
import { MasteryRing } from './MasteryRing';

interface QuestionBankViewProps {
  lang: LanguageMode;
  progress: BankProgress;
  selectedLecture: number | 'all';
  onSelectLecture: (lec: number | 'all') => void;
  focusQuestionId?: string | null;
  onClearFocusQuestion: () => void;
  onUpdateProgress: (updater: (prev: BankProgress) => BankProgress) => void;
  onExportJson: () => void;
  onResetAll: () => void;
  onOpenPdf: () => void;
  onCelebrate: () => void;
}

type StatusFilter = 'all' | 'bookmarked' | 'weak_unseen';

const TYPE_LABELS: Record<'all' | QuestionType, { en: string; ar: string }> = {
  all: { en: 'All Types', ar: 'الكل' },
  mcq: { en: 'MCQ', ar: 'اختيار من متعدد' },
  tf: { en: 'True/False', ar: 'صح/خطأ' },
  short: { en: 'Short Answer', ar: 'أسئلة قصيرة' },
  essay: { en: 'Essay/Applied', ar: 'مقالي/تطبيقي' },
};

function formatClock(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function QuestionBankView({
  lang,
  progress,
  selectedLecture,
  onSelectLecture,
  focusQuestionId,
  onClearFocusQuestion,
  onUpdateProgress,
  onExportJson,
  onResetAll,
  onOpenPdf,
  onCelebrate,
}: QuestionBankViewProps) {
  const [mode, setMode] = useState<BankViewMode>('study');
  const [typeFilter, setTypeFilter] = useState<'all' | QuestionType>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  // Flashcard state
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [shuffledIds, setShuffledIds] = useState<string[] | null>(null);

  // Timed Exam state
  const [examConfigCount, setExamConfigCount] = useState<number>(15);
  const [examConfigMinutes, setExamConfigMinutes] = useState<number>(15);
  const [examScope, setExamScope] = useState<'filtered' | 'all'>('filtered');
  const [examActive, setExamActive] = useState(false);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examQuestions, setExamQuestions] = useState<BankQuestion[]>([]);
  const [examAnswers, setExamAnswers] = useState<Record<string, string | boolean>>({});
  const [examSelfGrade, setExamSelfGrade] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);

  // Scroll to focused question from Command Palette
  useEffect(() => {
    if (!focusQuestionId) return;
    setMode('study');
    setTypeFilter('all');
    setStatusFilter('all');
    setSearchQuery('');
    const timer = window.setTimeout(() => {
      const el = document.getElementById(`bank-q-${focusQuestionId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      onClearFocusQuestion();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [focusQuestionId, onClearFocusQuestion]);

  // Countdown timer for Timed Exam
  useEffect(() => {
    if (!examActive || examSubmitted) return;
    if (secondsLeft <= 0) {
      setExamSubmitted(true);
      onCelebrate();
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [examActive, examSubmitted, secondsLeft, onCelebrate]);

  const masteredSet = useMemo(() => new Set(progress.masteredIds), [progress.masteredIds]);
  const weakSet = useMemo(() => new Set(progress.weakIds), [progress.weakIds]);
  const bookmarkSet = useMemo(() => new Set(progress.bookmarkedIds), [progress.bookmarkedIds]);
  const revealedSet = useMemo(() => new Set(progress.revealedIds), [progress.revealedIds]);

  const totalMastered = progress.masteredIds.length;
  const overallPercent = Math.round((totalMastered / ALL_BANK_QUESTIONS.length) * 100);

  const filteredQuestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_BANK_QUESTIONS.filter((item) => {
      if (selectedLecture !== 'all' && item.lecture !== selectedLecture) return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (statusFilter === 'bookmarked' && !bookmarkSet.has(item.id)) return false;
      if (statusFilter === 'weak_unseen' && masteredSet.has(item.id) && !weakSet.has(item.id)) {
        return false;
      }
      if (q) {
        const hay =
          `${item.id} ${item.prompt.en} ${item.prompt.ar} ${item.answer.en} ${item.answer.ar}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedLecture, typeFilter, statusFilter, searchQuery, bookmarkSet, masteredSet, weakSet]);

  // Deck ordering for Flashcard mode
  const deckQuestions = useMemo(() => {
    if (!shuffledIds) return filteredQuestions;
    const map = new Map(filteredQuestions.map((q) => [q.id, q]));
    return shuffledIds.map((id) => map.get(id)).filter((q): q is BankQuestion => !!q);
  }, [filteredQuestions, shuffledIds]);

  useEffect(() => {
    setCardIndex(0);
    setCardFlipped(false);
    setShuffledIds(null);
  }, [selectedLecture, typeFilter, statusFilter, searchQuery]);

  // Keyboard shortcuts for Flashcard mode
  useEffect(() => {
    if (mode !== 'flashcard' || deckQuestions.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.key === ' ') {
        e.preventDefault();
        playFlip();
        setCardFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        playClick();
        setCardFlipped(false);
        setCardIndex((i) => (i + 1) % deckQuestions.length);
      } else if (e.key === 'ArrowLeft') {
        playClick();
        setCardFlipped(false);
        setCardIndex((i) => (i - 1 + deckQuestions.length) % deckQuestions.length);
      } else if (e.key.toLowerCase() === 'm') {
        const q = deckQuestions[cardIndex];
        if (q) toggleMastered(q.id);
      } else if (e.key.toLowerCase() === 'b') {
        const q = deckQuestions[cardIndex];
        if (q) toggleBookmark(q.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, deckQuestions, cardIndex]);

  const toggleMastered = (id: string) => {
    const isNowMastered = !masteredSet.has(id);
    if (isNowMastered) playSuccess();
    else playClick();
    onUpdateProgress((prev) => {
      const nextMastered = isNowMastered
        ? Array.from(new Set([...prev.masteredIds, id]))
        : prev.masteredIds.filter((x) => x !== id);
      const nextWeak = isNowMastered ? prev.weakIds.filter((x) => x !== id) : prev.weakIds;
      return { ...prev, masteredIds: nextMastered, weakIds: nextWeak };
    });
  };

  const toggleWeak = (id: string) => {
    const isNowWeak = !weakSet.has(id);
    playClick();
    onUpdateProgress((prev) => ({
      ...prev,
      weakIds: isNowWeak
        ? Array.from(new Set([...prev.weakIds, id]))
        : prev.weakIds.filter((x) => x !== id),
      masteredIds: isNowWeak ? prev.masteredIds.filter((x) => x !== id) : prev.masteredIds,
    }));
  };

  const toggleBookmark = (id: string) => {
    playClick();
    onUpdateProgress((prev) => ({
      ...prev,
      bookmarkedIds: prev.bookmarkedIds.includes(id)
        ? prev.bookmarkedIds.filter((x) => x !== id)
        : [...prev.bookmarkedIds, id],
    }));
  };

  const toggleReveal = (id: string) => {
    playFlip();
    onUpdateProgress((prev) => ({
      ...prev,
      revealedIds: prev.revealedIds.includes(id)
        ? prev.revealedIds.filter((x) => x !== id)
        : [...prev.revealedIds, id],
    }));
  };

  const handleStudyMcq = (q: BankQuestion, key: 'a' | 'b' | 'c' | 'd') => {
    const correct = key === q.correctOption;
    if (correct) playSuccess();
    else playError();
    onUpdateProgress((prev) => ({
      ...prev,
      mcqAnswers: { ...prev.mcqAnswers, [q.id]: key },
      masteredIds: correct
        ? Array.from(new Set([...prev.masteredIds, q.id]))
        : prev.masteredIds,
      weakIds: correct
        ? prev.weakIds.filter((x) => x !== q.id)
        : Array.from(new Set([...prev.weakIds, q.id])),
      revealedIds: Array.from(new Set([...prev.revealedIds, q.id])),
    }));
  };

  const handleStudyTf = (q: BankQuestion, val: boolean) => {
    const correct = val === q.correctBoolean;
    if (correct) playSuccess();
    else playError();
    onUpdateProgress((prev) => ({
      ...prev,
      tfAnswers: { ...prev.tfAnswers, [q.id]: val },
      masteredIds: correct
        ? Array.from(new Set([...prev.masteredIds, q.id]))
        : prev.masteredIds,
      weakIds: correct
        ? prev.weakIds.filter((x) => x !== q.id)
        : Array.from(new Set([...prev.weakIds, q.id])),
      revealedIds: Array.from(new Set([...prev.revealedIds, q.id])),
    }));
  };

  const startTimedExam = () => {
    playClick();
    const pool = examScope === 'all' ? ALL_BANK_QUESTIONS : filteredQuestions;
    const usable = pool.length > 0 ? pool : ALL_BANK_QUESTIONS;
    const shuffled = [...usable].sort(() => Math.random() - 0.5);
    const chosen = shuffled.slice(0, Math.min(examConfigCount, shuffled.length));
    setExamQuestions(chosen);
    setExamAnswers({});
    setExamSelfGrade({});
    setExamSubmitted(false);
    setSecondsLeft(examConfigMinutes * 60);
    setExamActive(true);
  };

  const submitTimedExam = () => {
    setExamSubmitted(true);
    onCelebrate();
    // Persist earned mastery for objective questions
    onUpdateProgress((prev) => {
      const nextMastered = new Set(prev.masteredIds);
      const nextWeak = new Set(prev.weakIds);
      examQuestions.forEach((q) => {
        const ans = examAnswers[q.id];
        let isCorrect = false;
        if (q.type === 'mcq') isCorrect = ans === q.correctOption;
        else if (q.type === 'tf') isCorrect = ans === q.correctBoolean;
        else isCorrect = !!examSelfGrade[q.id];
        if (isCorrect) {
          nextMastered.add(q.id);
          nextWeak.delete(q.id);
        } else if (ans !== undefined || q.type === 'short' || q.type === 'essay') {
          nextWeak.add(q.id);
        }
      });
      return {
        ...prev,
        masteredIds: Array.from(nextMastered),
        weakIds: Array.from(nextWeak),
      };
    });
  };

  const examDiagnostic = useMemo(() => {
    let correct = 0;
    const byLecture: Record<number, { total: number; correct: number }> = {};
    examQuestions.forEach((q) => {
      if (!byLecture[q.lecture]) byLecture[q.lecture] = { total: 0, correct: 0 };
      byLecture[q.lecture].total += 1;
      const ans = examAnswers[q.id];
      const ok =
        q.type === 'mcq'
          ? ans === q.correctOption
          : q.type === 'tf'
            ? ans === q.correctBoolean
            : !!examSelfGrade[q.id];
      if (ok) {
        correct += 1;
        byLecture[q.lecture].correct += 1;
      }
    });
    return {
      correct,
      total: examQuestions.length,
      percent: examQuestions.length > 0 ? Math.round((correct / examQuestions.length) * 100) : 0,
      byLecture,
    };
  }, [examQuestions, examAnswers, examSelfGrade]);

  const currentCard = deckQuestions[cardIndex];

  return (
    <div className="space-y-8 animate-view-enter">
      {/* ==================== HEADER & SUMMARY ==================== */}
      <section className="pt-4 sm:pt-8 surface-panel rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-semibold text-indigo-600 dark:text-cyan-400">
              Complete 9-Lecture Curriculum · 98 Bilingual Questions &amp; Part 2 Model Answers
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white text-balance">
              <span className="font-arabic">بنك الأسئلة</span> — Question Bank (Lectures 1–9)
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {lang === 'AR'
                ? 'جميع أسئلة المحاضرات التسع وإجاباتها النموذجية الكاملة من المرجع، مع أوضاع الدراسة والامتحان الموقّت وبطاقات المراجعة.'
                : 'Every MCQ, True/False, Short Answer, and Essay/Applied question extracted from the bilingual reference PDF with full EN/AR model answers.'}
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <MasteryRing percent={overallPercent} size={74} strokeWidth={6} label={`Bank Mastery: ${overallPercent}%`} />
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Bank Mastery</div>
              <div className="text-2xl font-extrabold font-mono-tabular text-slate-900 dark:text-white">
                {totalMastered} / {ALL_BANK_QUESTIONS.length}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                {progress.bookmarkedIds.length} bookmarked · {progress.weakIds.length} review
              </div>
            </div>
          </div>
        </div>

        {/* Mode Switcher + Data Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <button
              onClick={() => {
                playClick();
                setMode('study');
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'study'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Study</span>
            </button>
            <button
              onClick={() => {
                playClick();
                setMode('exam');
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'exam'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Timed Exam</span>
            </button>
            <button
              onClick={() => {
                playClick();
                setMode('flashcard');
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'flashcard'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Flashcard Deck</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                playClick();
                onOpenPdf();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold surface-muted text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Reference PDF</span>
            </button>
            <button
              onClick={() => {
                playClick();
                onExportJson();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold surface-muted text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON</span>
            </button>
            {!confirmReset ? (
              <button
                onClick={() => {
                  playClick();
                  setConfirmReset(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/25 hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold">
                <span>Clear all progress?</span>
                <button
                  onClick={() => {
                    playClick();
                    onResetAll();
                    setConfirmReset(false);
                  }}
                  className="underline cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="opacity-80 hover:opacity-100 ml-1 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ==================== LECTURE SELECTOR WITH 3D PROGRESS BARS ==================== */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Select Lecture (1–9)
          </h2>
          <button
            onClick={() => {
              playClick();
              onSelectLecture('all');
            }}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
              selectedLecture === 'all'
                ? 'bg-indigo-600 border-indigo-600 text-white'
                : 'surface-muted text-slate-600 dark:text-slate-300 hover:border-indigo-400'
            }`}
          >
            All 9 Lectures ({ALL_BANK_QUESTIONS.length})
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {LECTURES_META.map((lec) => {
            const qs = ALL_BANK_QUESTIONS.filter((q) => q.lecture === lec.number);
            const done = qs.filter((q) => masteredSet.has(q.id)).length;
            const pct = Math.round((done / qs.length) * 100);
            const active = selectedLecture === lec.number;

            return (
              <button
                key={lec.number}
                onClick={() => {
                  playClick();
                  onSelectLecture(active ? 'all' : lec.number);
                }}
                className={`text-left rounded-2xl p-4 border transition-all cursor-pointer space-y-2.5 ${
                  active
                    ? 'bg-indigo-50/90 dark:bg-indigo-500/15 border-indigo-500 shadow-md shadow-indigo-500/10'
                    : 'surface-panel hover:border-indigo-400 dark:hover:border-indigo-500/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-xs font-bold font-mono-tabular"
                    style={{ color: lec.accentColor }}
                  >
                    Lecture {lec.number}
                  </span>
                  <span className="text-xs font-mono-tabular font-semibold text-slate-600 dark:text-slate-300">
                    {done}/{qs.length} ({pct}%)
                  </span>
                </div>

                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {lang === 'AR' ? lec.title.ar : lec.title.en}
                  </div>
                  {lang === 'BOTH' && (
                    <div
                      dir="rtl"
                      className="text-xs font-arabic text-slate-500 dark:text-slate-400 mt-0.5 truncate"
                    >
                      {lec.title.ar}
                    </div>
                  )}
                </div>

                {/* 3D Layered Progress Track */}
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden shadow-inner">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${pct}%`,
                      background: `linear-gradient(90deg, ${lec.accentColor}, #22d3ee)`,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ==================== FILTERS BAR ==================== */}
      {mode !== 'exam' && (
        <section className="surface-panel rounded-2xl p-4 space-y-3">
          <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', 'mcq', 'tf', 'short', 'essay'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    playClick();
                    setTypeFilter(t);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    typeFilter === t
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {lang === 'AR' ? TYPE_LABELS[t].ar : TYPE_LABELS[t].en}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  playClick();
                  setStatusFilter((s) => (s === 'bookmarked' ? 'all' : 'bookmarked'));
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  statusFilter === 'bookmarked'
                    ? 'bg-amber-500 border-amber-500 text-white'
                    : 'surface-muted text-slate-600 dark:text-slate-300 hover:border-amber-400'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>Bookmarked ({progress.bookmarkedIds.length})</span>
              </button>

              <button
                onClick={() => {
                  playClick();
                  setStatusFilter((s) => (s === 'weak_unseen' ? 'all' : 'weak_unseen'));
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  statusFilter === 'weak_unseen'
                    ? 'bg-rose-600 border-rose-600 text-white'
                    : 'surface-muted text-slate-600 dark:text-slate-300 hover:border-rose-400'
                }`}
              >
                <Target className="w-3.5 h-3.5" />
                <span>Weak / Unseen</span>
              </button>

              <div className="relative flex-1 sm:flex-none sm:w-56">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by keyword or ID..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs bg-white dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
            <span className="font-mono-tabular">
              Showing <strong className="text-slate-900 dark:text-white">{filteredQuestions.length}</strong> of {ALL_BANK_QUESTIONS.length} questions
            </span>
            {(selectedLecture !== 'all' || typeFilter !== 'all' || statusFilter !== 'all' || searchQuery) && (
              <button
                onClick={() => {
                  playClick();
                  onSelectLecture('all');
                  setTypeFilter('all');
                  setStatusFilter('all');
                  setSearchQuery('');
                }}
                className="text-indigo-600 dark:text-cyan-400 font-semibold hover:underline cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>
        </section>
      )}

      {/* ==================== MODE 1: STUDY ==================== */}
      {mode === 'study' && (
        <section className="space-y-4">
          {filteredQuestions.length === 0 ? (
            <div className="surface-panel rounded-2xl p-10 text-center space-y-2">
              <p className="text-base font-semibold text-slate-900 dark:text-white">
                No questions match these filters.
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Try clearing your keyword search or switching to All Lectures.
              </p>
            </div>
          ) : (
            filteredQuestions.map((q) => {
              const isMastered = masteredSet.has(q.id);
              const isWeak = weakSet.has(q.id);
              const isBookmarked = bookmarkSet.has(q.id);
              const isRevealed = revealedSet.has(q.id);
              const pickedMcq = progress.mcqAnswers[q.id];
              const pickedTf = progress.tfAnswers[q.id];

              return (
                <article
                  id={`bank-q-${q.id}`}
                  key={q.id}
                  className={`surface-panel rounded-2xl p-5 sm:p-6 space-y-4 transition-colors ${
                    isMastered ? 'border-emerald-500/40' : ''
                  }`}
                >
                  {/* Top Metadata Row (clean unboxed text) */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                      <span className="font-bold text-indigo-600 dark:text-cyan-400">Q{q.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>Lecture {q.lecture}</span>
                      <span aria-hidden="true">·</span>
                      <span>{TYPE_LABELS[q.type].en}</span>
                      {isMastered && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                            Mastered
                          </span>
                        </>
                      )}
                      {isWeak && !isMastered && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-rose-600 dark:text-rose-400 font-semibold">
                            Needs Review
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => toggleBookmark(q.id)}
                        aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          isBookmarked
                            ? 'text-amber-500 bg-amber-500/10'
                            : 'text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                      </button>

                      <button
                        onClick={() => toggleWeak(q.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          isWeak
                            ? 'bg-rose-600 text-white'
                            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        Review
                      </button>

                      <button
                        onClick={() => toggleMastered(q.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          isMastered
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-emerald-600 hover:text-white'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isMastered ? 'Mastered' : 'Master'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Prompt */}
                  <BilingualTextView
                    text={q.prompt}
                    lang={lang}
                    enClassName="text-[15px] sm:text-base font-semibold text-slate-900 dark:text-white"
                    arClassName="text-sm sm:text-[15px] font-medium text-indigo-700 dark:text-cyan-300"
                  />

                  {/* Interactive MCQ Options */}
                  {q.type === 'mcq' && q.options && (
                    <div className="grid sm:grid-cols-2 gap-2">
                      {q.options.map((opt) => {
                        const selected = pickedMcq === opt.key;
                        const showCorrect = (pickedMcq || isRevealed) && opt.key === q.correctOption;
                        const showWrong = selected && opt.key !== q.correctOption;

                        let style =
                          'bg-slate-50 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 hover:border-indigo-400 text-slate-800 dark:text-slate-200';
                        if (showCorrect) {
                          style =
                            'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-500 text-emerald-900 dark:text-emerald-200';
                        } else if (showWrong) {
                          style =
                            'bg-rose-50 dark:bg-rose-500/15 border-rose-500 text-rose-900 dark:text-rose-200';
                        }

                        return (
                          <button
                            key={opt.key}
                            onClick={() => handleStudyMcq(q, opt.key)}
                            className={`text-left rounded-xl border px-3.5 py-2.5 text-sm transition-all flex items-start justify-between gap-2 cursor-pointer ${style}`}
                          >
                            <span className="flex items-start gap-2">
                              <span className="font-mono-tabular font-bold uppercase opacity-75 shrink-0">
                                {opt.key})
                              </span>
                              <BilingualTextView text={{ en: opt.en, ar: opt.ar }} lang={lang} inline />
                            </span>
                            {showCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />}
                            {showWrong && <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Interactive True / False Buttons */}
                  {q.type === 'tf' && (
                    <div className="flex flex-wrap gap-2">
                      {[true, false].map((val) => {
                        const selected = pickedTf === val;
                        const showCorrect = (pickedTf !== undefined || isRevealed) && val === q.correctBoolean;
                        const showWrong = selected && val !== q.correctBoolean;

                        let style = 'surface-muted text-slate-700 dark:text-slate-200 hover:border-indigo-400';
                        if (showCorrect) {
                          style = 'bg-emerald-600 border-emerald-600 text-white';
                        } else if (showWrong) {
                          style = 'bg-rose-600 border-rose-600 text-white';
                        }

                        return (
                          <button
                            key={String(val)}
                            onClick={() => handleStudyTf(q, val)}
                            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${style}`}
                          >
                            <span>{val ? 'True · صح' : 'False · خطأ'}</span>
                            {showCorrect && <CheckCircle2 className="w-4 h-4" />}
                            {showWrong && <XCircle className="w-4 h-4" />}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Model Answer Reveal */}
                  <div className="pt-1">
                    <button
                      onClick={() => toggleReveal(q.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-cyan-400 hover:underline cursor-pointer"
                    >
                      {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{isRevealed ? 'Hide Model Answer' : 'Show Bilingual Model Answer'}</span>
                    </button>

                    {isRevealed && (
                      <div className="mt-3 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/80 p-4 text-sm">
                        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                          Part 2 Official Model Answer · الإجابة النموذجية
                        </div>
                        <BilingualTextView
                          text={q.answer}
                          lang={lang}
                          enClassName="text-slate-800 dark:text-slate-100"
                          arClassName="text-indigo-800 dark:text-cyan-200"
                        />
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </section>
      )}

      {/* ==================== MODE 2: TIMED EXAM ==================== */}
      {mode === 'exam' && (
        <section className="space-y-6">
          {!examActive ? (
            <div className="surface-panel rounded-2xl p-6 sm:p-8 max-w-2xl mx-auto space-y-6">
              <div className="space-y-1.5 text-center">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Timed Exam Simulation
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Test yourself under countdown pressure and receive a lecture-by-lecture diagnostic breakdown.
                </p>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Question Pool
                  </label>
                  <select
                    value={examScope}
                    onChange={(e) => setExamScope(e.target.value as 'filtered' | 'all')}
                    className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-white"
                  >
                    <option value="all">All Lectures (98)</option>
                    <option value="filtered">
                      Current Selection ({selectedLecture === 'all' ? 'All' : `L${selectedLecture}`})
                    </option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Question Count
                  </label>
                  <select
                    value={examConfigCount}
                    onChange={(e) => setExamConfigCount(Number(e.target.value))}
                    className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm font-mono-tabular text-slate-900 dark:text-white"
                  >
                    <option value={10}>10 questions</option>
                    <option value={15}>15 questions</option>
                    <option value={25}>25 questions</option>
                    <option value={40}>40 questions</option>
                    <option value={98}>All (up to 98)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Time Limit
                  </label>
                  <select
                    value={examConfigMinutes}
                    onChange={(e) => setExamConfigMinutes(Number(e.target.value))}
                    className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm font-mono-tabular text-slate-900 dark:text-white"
                  >
                    <option value={5}>5 minutes</option>
                    <option value={10}>10 minutes</option>
                    <option value={15}>15 minutes</option>
                    <option value={30}>30 minutes</option>
                    <option value={60}>60 minutes</option>
                  </select>
                </div>
              </div>

              <button
                onClick={startTimedExam}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-500/25 transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>Start Timed Exam</span>
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Exam Top Status Bar */}
              <div className="sticky top-[68px] z-30 surface-panel-solid rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-md">
                <div className="flex items-center gap-3">
                  <Clock
                    className={`w-5 h-5 ${secondsLeft < 60 && !examSubmitted ? 'text-rose-500' : 'text-indigo-500'}`}
                  />
                  <span
                    className={`text-lg font-extrabold font-mono-tabular ${
                      secondsLeft < 60 && !examSubmitted
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {examSubmitted ? 'Submitted' : formatClock(secondsLeft)}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                    {examQuestions.length} questions
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {!examSubmitted ? (
                    <button
                      onClick={submitTimedExam}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                    >
                      Submit &amp; Grade Exam
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        playClick();
                        setExamActive(false);
                        setExamSubmitted(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>New Exam</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Diagnostic Breakdown After Submit */}
              {examSubmitted && (
                <div className="surface-panel rounded-2xl p-6 space-y-5 border-emerald-500/40">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                        Diagnostic Breakdown by Lecture
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300">
                        You scored{' '}
                        <strong className="font-mono-tabular text-emerald-600 dark:text-emerald-400">
                          {examDiagnostic.correct} / {examDiagnostic.total} ({examDiagnostic.percent}%)
                        </strong>
                        . Progress has been saved automatically.
                      </p>
                    </div>
                    <MasteryRing percent={examDiagnostic.percent} size={72} strokeWidth={6} />
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {Object.entries(examDiagnostic.byLecture)
                      .sort(([a], [b]) => Number(a) - Number(b))
                      .map(([lecNum, stats]) => {
                        const meta = LECTURES_META.find((l) => l.number === Number(lecNum));
                        const pct = Math.round((stats.correct / stats.total) * 100);
                        return (
                          <div
                            key={lecNum}
                            className="rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-3.5 space-y-2"
                          >
                            <div className="flex justify-between text-xs font-mono-tabular">
                              <span className="font-bold text-slate-900 dark:text-white">
                                L{lecNum}: {meta?.shortTitle.en}
                              </span>
                              <span className={pct >= 70 ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-amber-600 dark:text-amber-400 font-bold'}>
                                {stats.correct}/{stats.total} ({pct}%)
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${pct >= 70 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* Exam Questions List */}
              <div className="space-y-4">
                {examQuestions.map((q, idx) => {
                  const ans = examAnswers[q.id];
                  const isObjective = q.type === 'mcq' || q.type === 'tf';
                  const objCorrect =
                    q.type === 'mcq' ? ans === q.correctOption : ans === q.correctBoolean;

                  return (
                    <div key={q.id} className="surface-panel rounded-2xl p-5 space-y-3.5">
                      <div className="flex items-center justify-between text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                        <span>
                          #{idx + 1} · Q{q.id} · Lecture {q.lecture} · {TYPE_LABELS[q.type].en}
                        </span>
                        {examSubmitted && isObjective && (
                          <span
                            className={`font-bold ${
                              objCorrect
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {objCorrect ? '✓ Correct' : '✗ Incorrect'}
                          </span>
                        )}
                      </div>

                      <BilingualTextView
                        text={q.prompt}
                        lang={lang}
                        enClassName="text-[15px] font-semibold text-slate-900 dark:text-white"
                        arClassName="text-sm font-medium text-indigo-700 dark:text-cyan-300"
                      />

                      {q.type === 'mcq' && q.options && (
                        <div className="grid sm:grid-cols-2 gap-2">
                          {q.options.map((opt) => {
                            const selected = ans === opt.key;
                            const showCorrect = examSubmitted && opt.key === q.correctOption;
                            const showWrong = examSubmitted && selected && opt.key !== q.correctOption;
                            let cls =
                              'bg-slate-50 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200';
                            if (selected && !examSubmitted) {
                              cls = 'bg-indigo-600 border-indigo-600 text-white';
                            } else if (showCorrect) {
                              cls = 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-500 text-emerald-900 dark:text-emerald-200';
                            } else if (showWrong) {
                              cls = 'bg-rose-50 dark:bg-rose-500/15 border-rose-500 text-rose-900 dark:text-rose-200';
                            }
                            return (
                              <button
                                key={opt.key}
                                disabled={examSubmitted}
                                onClick={() => {
                                  playClick();
                                  setExamAnswers((prev) => ({ ...prev, [q.id]: opt.key }));
                                }}
                                className={`text-left rounded-xl border px-3.5 py-2.5 text-sm transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                              >
                                <span className="font-mono-tabular font-bold uppercase mr-2">
                                  {opt.key})
                                </span>
                                <BilingualTextView text={{ en: opt.en, ar: opt.ar }} lang={lang} inline />
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {q.type === 'tf' && (
                        <div className="flex gap-2">
                          {[true, false].map((val) => {
                            const selected = ans === val;
                            const showCorrect = examSubmitted && val === q.correctBoolean;
                            const showWrong = examSubmitted && selected && val !== q.correctBoolean;
                            let cls = 'surface-muted text-slate-700 dark:text-slate-200';
                            if (selected && !examSubmitted) cls = 'bg-indigo-600 border-indigo-600 text-white';
                            else if (showCorrect) cls = 'bg-emerald-600 border-emerald-600 text-white';
                            else if (showWrong) cls = 'bg-rose-600 border-rose-600 text-white';
                            return (
                              <button
                                key={String(val)}
                                disabled={examSubmitted}
                                onClick={() => {
                                  playClick();
                                  setExamAnswers((prev) => ({ ...prev, [q.id]: val }));
                                }}
                                className={`px-4 py-2 rounded-xl border text-sm font-semibold cursor-pointer disabled:cursor-default ${cls}`}
                              >
                                {val ? 'True · صح' : 'False · خطأ'}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {!isObjective && (
                        <div className="space-y-2">
                          <textarea
                            rows={2}
                            disabled={examSubmitted}
                            value={typeof ans === 'string' ? ans : ''}
                            onChange={(e) =>
                              setExamAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                            }
                            placeholder="Draft your answer here..."
                            className="w-full rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 resize-none"
                          />
                          {!examSubmitted && (
                            <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={!!examSelfGrade[q.id]}
                                onChange={(e) =>
                                  setExamSelfGrade((prev) => ({
                                    ...prev,
                                    [q.id]: e.target.checked,
                                  }))
                                }
                              />
                              <span>I feel confident about my answer (count toward diagnostic)</span>
                            </label>
                          )}
                        </div>
                      )}

                      {examSubmitted && (
                        <div className="rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 p-3.5 text-xs">
                          <BilingualTextView text={q.answer} lang={lang} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ==================== MODE 3: FLASHCARD DECK ==================== */}
      {mode === 'flashcard' && (
        <section className="max-w-2xl mx-auto space-y-5">
          {!currentCard ? (
            <div className="surface-panel rounded-2xl p-10 text-center">
              No flashcards match your current filter.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="font-mono-tabular font-semibold text-slate-600 dark:text-slate-300">
                  Card {cardIndex + 1} of {deckQuestions.length} · Lecture {currentCard.lecture} · Q{currentCard.id}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      playClick();
                      const ids = deckQuestions.map((q) => q.id).sort(() => Math.random() - 0.5);
                      setShuffledIds(ids);
                      setCardIndex(0);
                      setCardFlipped(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg surface-muted font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-400 cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>Shuffle</span>
                  </button>
                  <button
                    onClick={() => toggleBookmark(currentCard.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
                      bookmarkSet.has(currentCard.id)
                        ? 'bg-amber-500 border-amber-500 text-white'
                        : 'surface-muted text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{bookmarkSet.has(currentCard.id) ? 'Saved' : 'Save'}</span>
                  </button>
                </div>
              </div>

              <div className="perspective-1200 h-[340px] sm:h-[360px]">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    playFlip();
                    setCardFlipped((f) => !f);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      playFlip();
                      setCardFlipped((f) => !f);
                    }
                  }}
                  className={`flip-card-inner cursor-pointer ${cardFlipped ? 'is-flipped' : ''}`}
                >
                  {/* Front */}
                  <div className="flip-card-face absolute inset-0 surface-panel-solid rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-xl">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                      <span>{TYPE_LABELS[currentCard.type].en}</span>
                      <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-cyan-400 font-sans font-semibold">
                        <RotateCw className="w-3.5 h-3.5" /> Click or Space to Flip
                      </span>
                    </div>

                    <div className="my-auto space-y-4 overflow-y-auto max-h-[220px]">
                      <BilingualTextView
                        text={currentCard.prompt}
                        lang={lang}
                        enClassName="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug"
                        arClassName="text-base sm:text-lg font-semibold text-indigo-700 dark:text-cyan-300 leading-snug"
                      />
                      {currentCard.options && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-600 dark:text-slate-300 pt-1">
                          {currentCard.options.map((o) => (
                            <div key={o.key} className="truncate">
                              <strong className="uppercase font-mono-tabular mr-1">{o.key})</strong>
                              {lang === 'AR' ? o.ar : o.en}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="text-[11px] text-slate-400 dark:text-slate-500 flex justify-between">
                      <span>Shortcuts: ← → Navigate · Space Flip</span>
                      <span>M Master · B Bookmark</span>
                    </div>
                  </div>

                  {/* Back */}
                  <div className="flip-card-face flip-card-back absolute inset-0 rounded-3xl bg-indigo-50/95 dark:bg-indigo-950/95 border border-indigo-300 dark:border-indigo-500/40 p-6 sm:p-8 flex flex-col justify-between shadow-xl overflow-y-auto">
                    <div className="flex items-center justify-between text-xs text-indigo-700 dark:text-indigo-300 font-semibold">
                      <span>Model Answer · الإجابة النموذجية</span>
                      <span className="inline-flex items-center gap-1">
                        <RotateCw className="w-3.5 h-3.5" /> Flip Back
                      </span>
                    </div>

                    <div className="my-auto py-2">
                      <BilingualTextView
                        text={currentCard.answer}
                        lang={lang}
                        enClassName="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed"
                        arClassName="text-sm sm:text-base font-medium text-indigo-900 dark:text-cyan-200 leading-relaxed"
                      />
                    </div>

                    <div className="text-xs text-indigo-700/80 dark:text-indigo-300/80 font-mono-tabular">
                      Lecture {currentCard.lecture} · Question {currentCard.id}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => {
                    playClick();
                    setCardFlipped(false);
                    setCardIndex((i) => (i - 1 + deckQuestions.length) % deckQuestions.length);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl surface-panel text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-indigo-400 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleWeak(currentCard.id)}
                    className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                      weakSet.has(currentCard.id)
                        ? 'bg-rose-600 border-rose-600 text-white'
                        : 'surface-muted text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    Needs Review
                  </button>
                  <button
                    onClick={() => toggleMastered(currentCard.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer ${
                      masteredSet.has(currentCard.id)
                        ? 'bg-emerald-600 text-white'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{masteredSet.has(currentCard.id) ? 'Mastered' : 'Mark Mastered'}</span>
                  </button>
                </div>

                <button
                  onClick={() => {
                    playClick();
                    setCardFlipped(false);
                    setCardIndex((i) => (i + 1) % deckQuestions.length);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl surface-panel text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-indigo-400 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
