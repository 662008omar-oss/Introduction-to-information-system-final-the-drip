import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Eye,
  EyeOff,
  FileText,
  Grid3X3,
  Languages,
  Layers,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  RotateCw,
  Send,
  Shuffle,
  XCircle,
} from 'lucide-react';
import { ALL_BANK_QUESTIONS, LECTURES_META } from '../data/questionBankData';
import {
  BankProgress,
  BankQuestion,
  BankViewMode,
  QuestionType,
} from '../types';
import { playClick, playFlip, playSuccess, triggerWrongFeedback } from '../utils/audio';
import { MasteryRing } from './MasteryRing';
import { TiltCard } from './TiltCard';

interface QuestionBankViewProps {
  progress: BankProgress;
  selectedLecture: number | 'all';
  onSelectLecture: (lec: number | 'all') => void;
  focusQuestionId?: string | null;
  onClearFocusQuestion: () => void;
  onUpdateProgress: (updater: (prev: BankProgress) => BankProgress) => void;
  onExportJson: () => void;
  onOpenPdf: () => void;
  onCelebrate: () => void;
}

const TYPE_OPTIONS: { id: 'all' | QuestionType; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'mcq', label: 'اختيار من متعدد' },
  { id: 'tf', label: 'صح وخطأ' },
  { id: 'short', label: 'قصير' },
  { id: 'essay', label: 'مقالي' },
];

const AR_LETTER: Record<'a' | 'b' | 'c' | 'd', string> = {
  a: 'A',
  b: 'B',
  c: 'C',
  d: 'D',
};

function formatClock(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function QuestionBankView({
  progress,
  selectedLecture,
  onSelectLecture,
  focusQuestionId,
  onClearFocusQuestion,
  onUpdateProgress,
  onExportJson,
  onOpenPdf,
  onCelebrate,
}: QuestionBankViewProps) {
  const [mode, setMode] = useState<BankViewMode>('practice');
  const [typeFilter, setTypeFilter] = useState<'all' | QuestionType>('all');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [examHallMode, setExamHallMode] = useState(false);
  const [showMap, setShowMap] = useState(true);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [draftTexts, setDraftTexts] = useState<Record<string, string>>({});
  const [submittedResult, setSubmittedResult] = useState<boolean>(false);

  // Translation toggles: English-first real exam mode!
  const [showAllQTrans, setShowAllQTrans] = useState(false);
  const [showAllOptTrans, setShowAllOptTrans] = useState(false);
  const [cardQTransMap, setCardQTransMap] = useState<Record<string, boolean>>({});
  const [cardOptTransMap, setCardOptTransMap] = useState<Record<string, boolean>>({});

  // Exam timer state
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(45 * 60);
  const [examMinutes, setExamMinutes] = useState(45);

  // Flashcard state
  const [cardFlipped, setCardFlipped] = useState(false);
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);

  // Wrong answer shake + red border flash state
  const [shakingCardId, setShakingCardId] = useState<string | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  const triggerCardShake = (id: string) => {
    if (shakeTimerRef.current) {
      window.clearTimeout(shakeTimerRef.current);
    }
    setShakingCardId(null);
    window.requestAnimationFrame(() => {
      setShakingCardId(id);
      shakeTimerRef.current = window.setTimeout(() => {
        setShakingCardId((curr) => (curr === id ? null : curr));
      }, 560);
    });
  };

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const bookmarkSet = useMemo(() => new Set(progress.bookmarkedIds), [progress.bookmarkedIds]);
  const masteredSet = useMemo(() => new Set(progress.masteredIds), [progress.masteredIds]);
  const revealedSet = useMemo(() => new Set(progress.revealedIds), [progress.revealedIds]);

  const filteredQuestions = useMemo(() => {
    const base = ALL_BANK_QUESTIONS.filter((item) => {
      if (selectedLecture !== 'all' && item.lecture !== selectedLecture) return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (bookmarkedOnly && !bookmarkSet.has(item.id)) return false;
      return true;
    });
    if (!shuffledOrder || mode !== 'flashcard') return base;
    const map = new Map(base.map((q) => [q.id, q]));
    return shuffledOrder.map((id) => map.get(id)).filter((q): q is BankQuestion => !!q);
  }, [selectedLecture, typeFilter, bookmarkedOnly, bookmarkSet, shuffledOrder, mode]);

  // Reset index when filter changes
  useEffect(() => {
    setCurrentIndex(0);
    setCardFlipped(false);
    setShuffledOrder(null);
  }, [selectedLecture, typeFilter, bookmarkedOnly]);

  // Jump to focused question from search
  useEffect(() => {
    if (!focusQuestionId) return;
    setMode('practice');
    setTypeFilter('all');
    setBookmarkedOnly(false);
    onSelectLecture('all');
    const idx = ALL_BANK_QUESTIONS.findIndex((q) => q.id === focusQuestionId);
    if (idx >= 0) {
      setCurrentIndex(idx);
    }
    onClearFocusQuestion();
  }, [focusQuestionId, onClearFocusQuestion, onSelectLecture]);

  // Countdown timer for exam mode
  useEffect(() => {
    if (mode !== 'exam' || !timerRunning || submittedResult) return;
    if (secondsLeft <= 0) {
      setTimerRunning(false);
      setSubmittedResult(true);
      onCelebrate();
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, timerRunning, secondsLeft, submittedResult, onCelebrate]);

  const safeIndex = filteredQuestions.length > 0 ? Math.min(currentIndex, filteredQuestions.length - 1) : 0;
  const currentQ = filteredQuestions[safeIndex];

  // Keyboard shortcuts
  useEffect(() => {
    if (filteredQuestions.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (mode === 'flashcard' && e.key === ' ') {
        e.preventDefault();
        playFlip();
        setCardFlipped((f) => !f);
      } else if (e.key === 'ArrowLeft') {
        // In RTL, ArrowLeft moves to next
        playClick();
        setCardFlipped(false);
        setCurrentIndex((i) => Math.min(filteredQuestions.length - 1, i + 1));
      } else if (e.key === 'ArrowRight') {
        playClick();
        setCardFlipped(false);
        setCurrentIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [filteredQuestions.length, mode]);

  const getQuestionStatus = (q: BankQuestion): 'correct' | 'wrong' | 'answered' | 'unseen' => {
    if (q.type === 'mcq') {
      const picked = progress.mcqAnswers[q.id];
      if (!picked) return 'unseen';
      if (mode === 'exam' && !submittedResult) return 'answered';
      return picked === q.correctOption ? 'correct' : 'wrong';
    }
    if (q.type === 'tf') {
      const picked = progress.tfAnswers[q.id];
      if (picked === undefined) return 'unseen';
      if (mode === 'exam' && !submittedResult) return 'answered';
      return picked === q.correctBoolean ? 'correct' : 'wrong';
    }
    if (masteredSet.has(q.id)) return 'correct';
    if (revealedSet.has(q.id) || (draftTexts[q.id] || '').trim().length > 0) return 'answered';
    return 'unseen';
  };

  // Answered count & score stats over current filtered questions
  const summaryStats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    let wrong = 0;
    const byLecture: Record<number, { total: number; answered: number; correct: number }> = {};

    filteredQuestions.forEach((q) => {
      if (!byLecture[q.lecture]) byLecture[q.lecture] = { total: 0, answered: 0, correct: 0 };
      byLecture[q.lecture].total += 1;

      const isMcqAns = q.type === 'mcq' && !!progress.mcqAnswers[q.id];
      const isTfAns = q.type === 'tf' && progress.tfAnswers[q.id] !== undefined;
      const isWrittenAns =
        (q.type === 'short' || q.type === 'essay') &&
        (masteredSet.has(q.id) || revealedSet.has(q.id) || (draftTexts[q.id] || '').trim().length > 0);

      if (isMcqAns || isTfAns || isWrittenAns) {
        answered += 1;
        byLecture[q.lecture].answered += 1;
      }

      if (
        (q.type === 'mcq' && progress.mcqAnswers[q.id] === q.correctOption) ||
        (q.type === 'tf' && progress.tfAnswers[q.id] === q.correctBoolean) ||
        ((q.type === 'short' || q.type === 'essay') && masteredSet.has(q.id))
      ) {
        correct += 1;
        byLecture[q.lecture].correct += 1;
      } else if (isMcqAns || isTfAns) {
        wrong += 1;
      }
    });

    const total = filteredQuestions.length;
    return {
      answered,
      correct,
      wrong,
      total,
      percent: total > 0 ? Math.round((correct / total) * 100) : 0,
      byLecture,
    };
  }, [filteredQuestions, progress.mcqAnswers, progress.tfAnswers, masteredSet, revealedSet, draftTexts]);

  const handleSelectMcq = (q: BankQuestion, key: 'a' | 'b' | 'c' | 'd') => {
    const isCorrect = key === q.correctOption;
    if (mode === 'practice') {
      if (isCorrect) {
        playSuccess();
      } else {
        triggerWrongFeedback();
        triggerCardShake(q.id);
      }
    } else {
      playClick();
    }
    onUpdateProgress((prev) => ({
      ...prev,
      mcqAnswers: { ...prev.mcqAnswers, [q.id]: key },
      masteredIds: isCorrect
        ? Array.from(new Set([...prev.masteredIds, q.id]))
        : prev.masteredIds.filter((x) => x !== q.id),
      weakIds: isCorrect
        ? prev.weakIds.filter((x) => x !== q.id)
        : Array.from(new Set([...prev.weakIds, q.id])),
      revealedIds:
        mode === 'practice'
          ? Array.from(new Set([...prev.revealedIds, q.id]))
          : prev.revealedIds,
    }));
  };

  const handleSelectTf = (q: BankQuestion, val: boolean) => {
    const isCorrect = val === q.correctBoolean;
    if (mode === 'practice') {
      if (isCorrect) {
        playSuccess();
      } else {
        triggerWrongFeedback();
        triggerCardShake(q.id);
      }
    } else {
      playClick();
    }
    onUpdateProgress((prev) => ({
      ...prev,
      tfAnswers: { ...prev.tfAnswers, [q.id]: val },
      masteredIds: isCorrect
        ? Array.from(new Set([...prev.masteredIds, q.id]))
        : prev.masteredIds.filter((x) => x !== q.id),
      weakIds: isCorrect
        ? prev.weakIds.filter((x) => x !== q.id)
        : Array.from(new Set([...prev.weakIds, q.id])),
      revealedIds:
        mode === 'practice'
          ? Array.from(new Set([...prev.revealedIds, q.id]))
          : prev.revealedIds,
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

  const toggleMastered = (id: string) => {
    const nowMastered = !masteredSet.has(id);
    if (nowMastered) playSuccess();
    else playClick();
    onUpdateProgress((prev) => ({
      ...prev,
      masteredIds: nowMastered
        ? Array.from(new Set([...prev.masteredIds, id]))
        : prev.masteredIds.filter((x) => x !== id),
      weakIds: nowMastered ? prev.weakIds.filter((x) => x !== id) : prev.weakIds,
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

  const handleSubmitExam = () => {
    setSubmittedResult(true);
    setTimerRunning(false);
    onCelebrate();
  };

  const handleModeSwitch = (nextMode: BankViewMode) => {
    playClick();
    setMode(nextMode);
    setSubmittedResult(false);
    setCardFlipped(false);
    if (nextMode === 'exam') {
      // Simulate real English-only exam paper by default
      setShowAllQTrans(false);
      setShowAllOptTrans(false);
      setCardQTransMap({});
      setCardOptTransMap({});
      setSecondsLeft(examMinutes * 60);
      setTimerRunning(true);
    } else {
      setTimerRunning(false);
    }
  };

  const isCurrentQTransOpen = currentQ ? (showAllQTrans || !!cardQTransMap[currentQ.id]) : false;
  const isCurrentOptTransOpen = currentQ ? (showAllOptTrans || !!cardOptTransMap[currentQ.id]) : false;

  const toggleCurrentQTrans = () => {
    if (!currentQ) return;
    playClick();
    setCardQTransMap((prev) => ({ ...prev, [currentQ.id]: !isCurrentQTransOpen }));
  };

  const toggleCurrentOptTrans = () => {
    if (!currentQ) return;
    playClick();
    setCardOptTransMap((prev) => ({ ...prev, [currentQ.id]: !isCurrentOptTransOpen }));
  };

  const lectureObj = currentQ
    ? LECTURES_META.find((l) => l.number === currentQ.lecture)
    : undefined;

  return (
    <div className={`space-y-5 animate-view-enter pt-5 ${examHallMode ? 'max-w-5xl mx-auto' : ''}`}>
      {/* ==================== TOP STATUS & SUBMIT BAR ==================== */}
      <section className="surface-panel rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              بنك الأسئلة <span className="text-sm font-medium text-slate-500 dark:text-slate-400">· المحاضرات 1–9</span>
            </h1>
            <span className="text-xs sm:text-sm font-bold font-mono-tabular px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-indigo-600 dark:text-cyan-400">
              {summaryStats.answered} / {summaryStats.total} مجاب
            </span>
            {mode === 'exam' && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs sm:text-sm font-bold font-mono-tabular">
                <Clock className="w-4 h-4" />
                <span>{formatClock(secondsLeft)}</span>
                <button
                  onClick={() => {
                    playClick();
                    setTimerRunning((r) => !r);
                  }}
                  className="mr-1 underline text-[11px] cursor-pointer"
                >
                  {timerRunning ? 'إيقاف' : 'تشغيل'}
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleSubmitExam}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-600/20 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Send className="w-4 h-4" />
              <span>تسليم وحساب النتيجة</span>
            </button>

            <button
              onClick={() => {
                playClick();
                setExamHallMode((v) => !v);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                examHallMode
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'surface-muted text-slate-700 dark:text-slate-200 hover:border-indigo-400'
              }`}
            >
              {examHallMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              <span>قاعة الامتحان</span>
            </button>
          </div>
        </div>

        {/* Filters Row */}
        {!examHallMode && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200/80 dark:border-slate-800/80">
            {/* Type Filter Buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              {TYPE_OPTIONS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    playClick();
                    setTypeFilter(t.id);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    typeFilter === t.id
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Lecture Dropdown + Bookmarked + Mode Switch */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="كل المواضيع"
                value={selectedLecture}
                onChange={(e) => {
                  playClick();
                  const val = e.target.value;
                  onSelectLecture(val === 'all' ? 'all' : Number(val));
                }}
                className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="all">كل المواضيع (98 سؤال)</option>
                {LECTURES_META.map((lec) => (
                  <option key={lec.number} value={lec.number}>
                    المحاضرة {lec.number}: {lec.title.ar}
                  </option>
                ))}
              </select>

              <button
                onClick={() => {
                  playClick();
                  setBookmarkedOnly((b) => !b);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap cursor-pointer ${
                  bookmarkedOnly
                    ? 'bg-amber-500 border-amber-500 text-white'
                    : 'surface-muted text-slate-700 dark:text-slate-200 hover:border-amber-400'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${bookmarkedOnly ? 'fill-current' : ''}`} />
                <span>المعلّمة ({progress.bookmarkedIds.length})</span>
              </button>

              {/* Practice / Exam / Flashcard Switch */}
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <button
                  onClick={() => handleModeSwitch('practice')}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    mode === 'practice'
                      ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-cyan-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  تدريب فوري
                </button>
                <button
                  onClick={() => handleModeSwitch('exam')}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    mode === 'exam'
                      ? 'bg-white dark:bg-slate-800 text-amber-600 dark:text-amber-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  وضع الامتحان
                </button>
                <button
                  onClick={() => handleModeSwitch('flashcard')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    mode === 'flashcard'
                      ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Layers className="w-3 h-3" />
                  <span>بطاقات 3D</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Secondary Quiet Bar + Global Arabic Translation Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/60 dark:border-slate-800/60">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 font-bold text-indigo-600 dark:text-cyan-400">
              <Languages className="w-3.5 h-3.5" />
              <span>محاكاة الامتحان الإنجليزي:</span>
            </span>

            <button
              onClick={() => {
                playClick();
                setShowAllQTrans((v) => !v);
                setCardQTransMap({});
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-bold transition-colors cursor-pointer ${
                showAllQTrans
                  ? 'bg-cyan-600 border-cyan-600 text-white'
                  : 'surface-muted text-slate-700 dark:text-slate-200 hover:border-cyan-400'
              }`}
            >
              <span>{showAllQTrans ? 'إخفاء ترجمة السؤال' : 'ترجمة السؤال بالعربي'}</span>
            </button>

            <button
              onClick={() => {
                playClick();
                setShowAllOptTrans((v) => !v);
                setCardOptTransMap({});
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-bold transition-colors cursor-pointer ${
                showAllOptTrans
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'surface-muted text-slate-700 dark:text-slate-200 hover:border-indigo-400'
              }`}
            >
              <span>{showAllOptTrans ? 'إخفاء ترجمة الاختيارات' : 'ترجمة الاختيارات'}</span>
            </button>
          </div>

          {!examHallMode && (
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => {
                  playClick();
                  setShowMap((s) => !s);
                }}
                className="inline-flex items-center gap-1 font-semibold hover:text-indigo-500 cursor-pointer"
              >
                <Grid3X3 className="w-3.5 h-3.5" />
                <span>{showMap ? 'إخفاء الخريطة' : 'إظهار الخريطة'}</span>
              </button>
              <button
                onClick={() => {
                  playClick();
                  onOpenPdf();
                }}
                className="inline-flex items-center gap-1 font-semibold hover:text-indigo-500 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>ملف PDF الأصلي</span>
              </button>
              <button
                onClick={() => {
                  playClick();
                  onExportJson();
                }}
                className="inline-flex items-center gap-1 font-semibold hover:text-indigo-500 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تصدير JSON</span>
              </button>
            </div>
          )}

          {mode === 'exam' && (
            <div className="flex items-center gap-1.5">
              <span>مدة المؤقت:</span>
              {[15, 30, 45, 60].map((m) => (
                <button
                  key={m}
                  onClick={() => {
                    playClick();
                    setExamMinutes(m);
                    setSecondsLeft(m * 60);
                  }}
                  className={`px-2 py-0.5 rounded font-mono-tabular font-bold cursor-pointer ${
                    examMinutes === m
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800'
                  }`}
                >
                  {m}د
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ==================== RESULTS DIAGNOSTIC PANEL ==================== */}
      {submittedResult && (
        <section className="surface-panel rounded-2xl p-5 sm:p-6 border-emerald-500/40 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                نتيجة التقييم التفصيلية
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                أجبت بشكل صحيح على{' '}
                <strong className="font-mono-tabular text-emerald-600 dark:text-emerald-400">
                  {summaryStats.correct} من {summaryStats.total}
                </strong>{' '}
                ({summaryStats.percent}%) — وتم إظهار جميع الشروحات والإجابات النموذجية للمراجعة.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <MasteryRing percent={summaryStats.percent} size={74} strokeWidth={6} />
              <button
                onClick={() => {
                  playClick();
                  setSubmittedResult(false);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl surface-muted text-xs font-bold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>إخفاء النتيجة</span>
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.entries(summaryStats.byLecture)
              .sort(([a], [b]) => Number(a) - Number(b))
              .map(([lecNum, st]) => {
                const meta = LECTURES_META.find((l) => l.number === Number(lecNum));
                const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
                return (
                  <div
                    key={lecNum}
                    className="rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-900 dark:text-white truncate">
                        محاضرة {lecNum}: {meta?.shortTitle.ar}
                      </span>
                      <span
                        className={`font-mono-tabular shrink-0 ${
                          pct >= 70
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {st.correct}/{st.total} ({pct}%)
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
        </section>
      )}

      {/* ==================== MAIN EXAM WORKSPACE: QUESTION CARD + MAP ==================== */}
      {filteredQuestions.length === 0 ? (
        <div className="surface-panel rounded-2xl p-12 text-center space-y-2">
          <p className="text-base font-bold text-slate-900 dark:text-white">
            لا توجد أسئلة مطابقة للتصفية الحالية
          </p>
          <button
            onClick={() => {
              onSelectLecture('all');
              setTypeFilter('all');
              setBookmarkedOnly(false);
            }}
            className="text-sm font-bold text-indigo-600 dark:text-cyan-400 hover:underline cursor-pointer"
          >
            عرض جميع الأسئلة (98)
          </button>
        </div>
      ) : (
        <div className={`grid gap-5 items-start ${showMap && !examHallMode ? 'lg:grid-cols-12' : 'grid-cols-1'}`}>
          {/* MAIN QUESTION COLUMN */}
          <div className={showMap && !examHallMode ? 'lg:col-span-8 xl:col-span-9 space-y-4' : 'space-y-4'}>
            {mode === 'flashcard' && currentQ ? (
              /* 3D FLASHCARD FLIP MODE */
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-bold font-mono-tabular">
                    بطاقة {safeIndex + 1} من {filteredQuestions.length} · سؤال {currentQ.id}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        playClick();
                        setShuffledOrder(
                          filteredQuestions.map((q) => q.id).sort(() => Math.random() - 0.5),
                        );
                        setCurrentIndex(0);
                        setCardFlipped(false);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg surface-muted font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                      <span>خلط</span>
                    </button>
                    <button
                      onClick={() => toggleBookmark(currentQ.id)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border font-bold cursor-pointer ${
                        bookmarkSet.has(currentQ.id)
                          ? 'bg-amber-500 border-amber-500 text-white'
                          : 'surface-muted text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>علّم للمراجعة</span>
                    </button>
                  </div>
                </div>

                <div className="perspective-1200 h-[360px]">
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
                    {/* Front (English First) */}
                    <div className="flip-card-face absolute inset-0 surface-panel-solid rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-xl">
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-bold text-indigo-600 dark:text-cyan-400">
                          Lecture {currentQ.lecture}: {lectureObj?.title.en}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <RotateCw className="w-3.5 h-3.5" /> اضغط أو Space للقلب
                        </span>
                      </div>
                      <div className="my-auto space-y-3 overflow-y-auto">
                        <h2 dir="ltr" className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-relaxed text-left">
                          {currentQ.prompt.en}
                        </h2>
                        {isCurrentQTransOpen && (
                          <div className="rounded-xl bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-500/30 px-3.5 py-2 text-sm font-bold text-cyan-900 dark:text-cyan-200">
                            <span className="text-[11px] opacity-75 ml-1.5">ترجمة السؤال:</span>
                            {currentQ.prompt.ar}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>استخدم الأسهم للتنقل · Space للقلب</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCurrentQTrans();
                          }}
                          className="text-cyan-600 dark:text-cyan-400 font-bold hover:underline cursor-pointer"
                        >
                          {isCurrentQTransOpen ? 'إخفاء الترجمة' : 'ترجمة السؤال بالعربي'}
                        </button>
                      </div>
                    </div>

                    {/* Back (Exact PDF Bank Answer EN + AR) */}
                    <div className="flip-card-face flip-card-back absolute inset-0 rounded-3xl bg-emerald-50 dark:bg-emerald-950/90 border border-emerald-400/50 p-6 sm:p-8 flex flex-col justify-between shadow-xl overflow-y-auto">
                      <div className="flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        <span>الإجابة النموذجية (مطابقة للبنك)</span>
                        <span className="inline-flex items-center gap-1">
                          <RotateCw className="w-3.5 h-3.5" /> العودة للسؤال
                        </span>
                      </div>
                      <div className="my-auto space-y-3 py-2">
                        <p dir="ltr" className="text-sm sm:text-base font-bold text-emerald-950 dark:text-emerald-100 text-left leading-relaxed">
                          {currentQ.answer.en}
                        </p>
                        <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-200 leading-relaxed pt-2 border-t border-emerald-500/20">
                          {currentQ.answer.ar}
                        </p>
                      </div>
                      <div className="text-xs font-mono-tabular text-emerald-700 dark:text-emerald-300">
                        Q{currentQ.id}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : currentQ ? (
              /* ENGLISH-FIRST EXAM QUESTION CARD WITH ARABIC TRANSLATION BOXES */
              <div className={`rounded-3xl ${shakingCardId === currentQ.id ? 'animate-wrong-shake' : ''}`}>
              <TiltCard
                maxTilt={2.2}
                className={`surface-panel-solid rounded-3xl p-5 sm:p-8 shadow-xl space-y-6 transition-colors ${
                  shakingCardId === currentQ.id ? 'border-rose-500! dark:border-rose-500!' : ''
                }`}
              >
                {/* Question Card Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800/80 pb-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-cyan-300 font-mono-tabular">
                      Q{currentQ.id}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      المحاضرة {currentQ.lecture}: {lectureObj?.title.ar}
                    </span>
                    <span className="opacity-40">·</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {TYPE_OPTIONS.find((t) => t.id === currentQ.type)?.label}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      onClick={toggleCurrentQTrans}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                        isCurrentQTransOpen
                          ? 'bg-cyan-600 border-cyan-600 text-white'
                          : 'surface-muted text-slate-700 dark:text-slate-200 hover:border-cyan-400'
                      }`}
                    >
                      <Languages className="w-3.5 h-3.5" />
                      <span>{isCurrentQTransOpen ? 'إخفاء ترجمة السؤال' : 'ترجمة السؤال'}</span>
                    </button>

                    {currentQ.type === 'mcq' && (
                      <button
                        onClick={toggleCurrentOptTrans}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                          isCurrentOptTransOpen
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'surface-muted text-slate-700 dark:text-slate-200 hover:border-indigo-400'
                        }`}
                      >
                        <span>{isCurrentOptTransOpen ? 'إخفاء ترجمة الاختيارات' : 'ترجمة الاختيارات'}</span>
                      </button>
                    )}

                    <button
                      onClick={() => toggleBookmark(currentQ.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                        bookmarkSet.has(currentQ.id)
                          ? 'bg-amber-500 border-amber-500 text-white'
                          : 'surface-muted text-slate-700 dark:text-slate-200 hover:border-amber-400'
                      }`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${bookmarkSet.has(currentQ.id) ? 'fill-current' : ''}`} />
                      <span>{bookmarkSet.has(currentQ.id) ? 'معلّم' : 'علّم للمراجعة'}</span>
                    </button>
                  </div>
                </div>

                {/* Primary ENGLISH Question + Dedicated Toggleable Arabic Translation Box */}
                <div className="space-y-3">
                  <div className="space-y-1">
                    <div className="text-[11px] font-bold text-indigo-600 dark:text-cyan-400 font-mono-tabular text-left" dir="ltr">
                      EXAM QUESTION (ENGLISH)
                    </div>
                    <h2 dir="ltr" className="text-lg sm:text-[1.4rem] font-extrabold text-slate-900 dark:text-white leading-relaxed text-left">
                      {currentQ.prompt.en}
                    </h2>
                  </div>

                  {isCurrentQTransOpen && (
                    <div className="rounded-2xl bg-cyan-50/90 dark:bg-cyan-500/10 border border-cyan-500/35 px-4 py-3 space-y-1">
                      <div className="text-[11px] font-extrabold text-cyan-700 dark:text-cyan-300">
                        ترجمة السؤال بالعربي
                      </div>
                      <p className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-100 leading-relaxed">
                        {currentQ.prompt.ar}
                      </p>
                    </div>
                  )}
                </div>

                {/* Options: MCQ (English Primary + Optional Toggleable Arabic Translation) */}
                {currentQ.type === 'mcq' && currentQ.options && (
                  <div className="space-y-2.5">
                    {currentQ.options.map((opt) => {
                      const picked = progress.mcqAnswers[currentQ.id];
                      const isSelected = picked === opt.key;
                      const showFeedback = mode === 'practice' ? !!picked || submittedResult : submittedResult;
                      const isRightOption = opt.key === currentQ.correctOption;

                      let btnStyle =
                        'bg-slate-50 dark:bg-slate-900/75 border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/70 text-slate-900 dark:text-slate-100';

                      if (!showFeedback && isSelected) {
                        btnStyle =
                          'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-500/20';
                      } else if (showFeedback && isRightOption) {
                        btnStyle =
                          'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-500 text-emerald-950 dark:text-emerald-100';
                      } else if (showFeedback && isSelected && !isRightOption) {
                        btnStyle =
                          'bg-rose-50 dark:bg-rose-500/15 border-rose-500 text-rose-950 dark:text-rose-100';
                      }

                      return (
                        <button
                          key={opt.key}
                          onClick={() => handleSelectMcq(currentQ, opt.key)}
                          className={`w-full rounded-2xl border px-4 py-3.5 transition-all flex items-center justify-between gap-3 cursor-pointer ${btnStyle}`}
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <span
                              className={`w-8 h-8 rounded-lg font-mono-tabular font-extrabold text-sm flex items-center justify-center shrink-0 border ${
                                !showFeedback && isSelected
                                  ? 'bg-white/20 border-white/30 text-white'
                                  : showFeedback && isRightOption
                                    ? 'bg-emerald-600 border-emerald-600 text-white'
                                    : showFeedback && isSelected && !isRightOption
                                      ? 'bg-rose-600 border-rose-600 text-white'
                                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                              }`}
                            >
                              {AR_LETTER[opt.key]}
                            </span>
                            <div className="space-y-1 min-w-0 flex-1 text-left">
                              <div dir="ltr" className="text-sm sm:text-[15px] font-bold text-left leading-snug">
                                {opt.en}
                              </div>
                              {isCurrentOptTransOpen && (
                                <div dir="rtl" className="text-xs sm:text-[13px] font-semibold opacity-85 text-right border-t border-current/15 pt-1">
                                  ترجمة الاختيار: {opt.ar}
                                </div>
                              )}
                            </div>
                          </div>

                          {showFeedback && isRightOption && (
                            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                          )}
                          {showFeedback && isSelected && !isRightOption && (
                            <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Options: True / False */}
                {currentQ.type === 'tf' && (
                  <div className="grid sm:grid-cols-2 gap-3">
                    {[
                      { val: true, label: 'True', ar: 'صح', code: 'T' },
                      { val: false, label: 'False', ar: 'خطأ', code: 'F' },
                    ].map((choice) => {
                      const picked = progress.tfAnswers[currentQ.id];
                      const isSelected = picked === choice.val;
                      const showFeedback =
                        mode === 'practice' ? picked !== undefined || submittedResult : submittedResult;
                      const isRight = choice.val === currentQ.correctBoolean;

                      let cls =
                        'bg-slate-50 dark:bg-slate-900/75 border-slate-200 dark:border-slate-800 hover:border-indigo-400 text-slate-900 dark:text-slate-100';
                      if (!showFeedback && isSelected) {
                        cls = 'bg-indigo-600 border-indigo-600 text-white';
                      } else if (showFeedback && isRight) {
                        cls = 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-500 text-emerald-950 dark:text-emerald-100';
                      } else if (showFeedback && isSelected && !isRight) {
                        cls = 'bg-rose-50 dark:bg-rose-500/15 border-rose-500 text-rose-950 dark:text-rose-100';
                      }

                      return (
                        <button
                          key={choice.code}
                          onClick={() => handleSelectTf(currentQ, choice.val)}
                          className={`rounded-2xl border px-5 py-4 text-sm font-bold flex items-center justify-between transition-all cursor-pointer ${cls}`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-lg font-mono-tabular font-extrabold flex items-center justify-center bg-white/10 border border-current/20">
                              {choice.code}
                            </span>
                            <span dir="ltr" className="font-extrabold">{choice.label}</span>
                            {isCurrentOptTransOpen && (
                              <span className="text-xs opacity-80">({choice.ar})</span>
                            )}
                          </div>
                          {showFeedback && isRight && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                          {showFeedback && isSelected && !isRight && <XCircle className="w-5 h-5 text-rose-500" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Short Answer / Essay Area (Answer in Arabic or English, Exact Bank Model Answer) */}
                {(currentQ.type === 'short' || currentQ.type === 'essay') && (
                  <div className="space-y-3">
                    <div className="text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-xl px-3.5 py-2">
                      ملاحظة: السؤال في الامتحان يأتي بالإنجليزي — يمكنك كتابة إجابتك <strong>بالعربي أو بالإنجليزي</strong> بحرية.
                    </div>
                    <textarea
                      rows={currentQ.type === 'essay' ? 4 : 2}
                      value={draftTexts[currentQ.id] || ''}
                      onChange={(e) =>
                        setDraftTexts((prev) => ({ ...prev, [currentQ.id]: e.target.value }))
                      }
                      placeholder="اكتب إجابتك بالعربي أو الإنجليزي ثم قارنها بنص الإجابة النموذجية في البنك..."
                      className="w-full rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 resize-none"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => toggleReveal(currentQ.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold cursor-pointer"
                      >
                        {revealedSet.has(currentQ.id) ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                        <span>
                          {revealedSet.has(currentQ.id) ? 'إخفاء الإجابة النموذجية' : 'إظهار الإجابة كما هي في البنك'}
                        </span>
                      </button>
                      <button
                        onClick={() => toggleMastered(currentQ.id)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                          masteredSet.has(currentQ.id)
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'surface-muted text-slate-700 dark:text-slate-200 hover:border-emerald-500'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{masteredSet.has(currentQ.id) ? 'تم الإتقان' : 'علّم كمُتقن'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* INSTANT GREEN / RED EXPLANATION BOX (EXACT BANK TEXT EN + AR) */}
                {(() => {
                  const isObj = currentQ.type === 'mcq' || currentQ.type === 'tf';
                  const pickedMcq = progress.mcqAnswers[currentQ.id];
                  const pickedTf = progress.tfAnswers[currentQ.id];
                  const hasPicked = currentQ.type === 'mcq' ? !!pickedMcq : pickedTf !== undefined;
                  const isRight =
                    currentQ.type === 'mcq'
                      ? pickedMcq === currentQ.correctOption
                      : pickedTf === currentQ.correctBoolean;

                  const shouldShow =
                    submittedResult ||
                    (mode === 'practice' && (isObj ? hasPicked : revealedSet.has(currentQ.id))) ||
                    (!isObj && revealedSet.has(currentQ.id));

                  if (!shouldShow) return null;

                  const boxTone =
                    !isObj || isRight
                      ? 'bg-emerald-50 dark:bg-emerald-500/12 border-emerald-500/60 text-emerald-950 dark:text-emerald-100'
                      : 'bg-rose-50 dark:bg-rose-500/12 border-rose-500/60 text-rose-950 dark:text-rose-100';

                  return (
                    <div className={`rounded-2xl border p-4 sm:p-5 space-y-2.5 ${boxTone}`}>
                      <div className="flex items-center gap-2 text-sm font-extrabold">
                        {!isObj ? (
                          <>
                            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                            <span>الإجابة النموذجية (كما هي في البنك):</span>
                          </>
                        ) : isRight ? (
                          <>
                            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                            <span>Correct! إجابة صحيحة</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                            <span>
                              إجابة غير صحيحة — الإجابة الصحيحة:{' '}
                              {currentQ.type === 'mcq'
                                ? AR_LETTER[currentQ.correctOption || 'a']
                                : currentQ.correctBoolean
                                  ? 'True (صح)'
                                  : 'False (خطأ)'}
                            </span>
                          </>
                        )}
                      </div>
                      <p dir="ltr" className="text-sm sm:text-[15px] leading-relaxed font-bold text-left">
                        {currentQ.answer.en}
                      </p>
                      <p className="text-sm leading-relaxed font-medium pt-2 border-t border-current/15">
                        {currentQ.answer.ar}
                      </p>
                    </div>
                  );
                })()}
              </TiltCard>
              </div>
            ) : null}

            {/* BOTTOM NAVIGATION: السابق / العداد / التالي */}
            <div className="surface-panel rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
              <button
                disabled={safeIndex <= 0}
                onClick={() => {
                  playClick();
                  setCardFlipped(false);
                  setCurrentIndex((i) => Math.max(0, i - 1));
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl surface-muted text-sm font-bold text-slate-800 dark:text-slate-100 disabled:opacity-40 hover:border-indigo-400 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
                <span>السابق</span>
              </button>

              <div className="text-sm font-extrabold font-mono-tabular text-slate-900 dark:text-white">
                {safeIndex + 1} <span className="opacity-40">/</span> {filteredQuestions.length}
              </div>

              <button
                disabled={safeIndex >= filteredQuestions.length - 1}
                onClick={() => {
                  playClick();
                  setCardFlipped(false);
                  setCurrentIndex((i) => Math.min(filteredQuestions.length - 1, i + 1));
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <span>التالي</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* QUESTION MAP SIDEBAR (خريطة الأسئلة) */}
          {showMap && !examHallMode && (
            <aside className="lg:col-span-4 xl:col-span-3 surface-panel rounded-2xl p-4 sm:p-5 space-y-4 lg:sticky lg:top-20">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Grid3X3 className="w-4 h-4 text-indigo-500" />
                  <span>خريطة الأسئلة</span>
                </h2>
                <span className="text-xs font-mono-tabular font-bold text-slate-500 dark:text-slate-400">
                  {summaryStats.answered}/{summaryStats.total}
                </span>
              </div>

              <div className="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-5 gap-1.5 max-h-[380px] overflow-y-auto p-0.5">
                {filteredQuestions.map((q, idx) => {
                  const status = getQuestionStatus(q);
                  const isCurrent = idx === safeIndex;
                  const isFlagged = bookmarkSet.has(q.id);

                  let cellStyle =
                    'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400';
                  if (status === 'correct') {
                    cellStyle = 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/50';
                  } else if (status === 'wrong') {
                    cellStyle = 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500/50';
                  } else if (status === 'answered') {
                    cellStyle = 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border-indigo-500/50';
                  }

                  if (isFlagged) {
                    cellStyle += ' ring-1 ring-amber-400';
                  }
                  if (isCurrent) {
                    cellStyle = 'bg-indigo-600 text-white border-indigo-500 shadow-sm scale-105';
                  }

                  return (
                    <button
                      key={q.id}
                      onClick={() => {
                        playClick();
                        setCardFlipped(false);
                        setCurrentIndex(idx);
                      }}
                      title={`سؤال ${q.id} — محاضرة ${q.lecture}`}
                      className={`h-9 rounded-lg border text-xs font-mono-tabular font-bold transition-all cursor-pointer flex items-center justify-center ${cellStyle}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-200/80 dark:border-slate-800/80 text-[11px] text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-indigo-600 inline-block" />
                  <span>الحالي</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-emerald-500/40 border border-emerald-500 inline-block" />
                  <span>صحيح / متقن</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-rose-500/40 border border-rose-500 inline-block" />
                  <span>يحتاج مراجعة</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-slate-200 dark:bg-slate-800 ring-1 ring-amber-400 inline-block" />
                  <span>معلّم للمراجعة</span>
                </div>
              </div>
            </aside>
          )}
        </div>
      )}

      {/* Quiet Quick Exam CTA */}
      {mode === 'exam' && !timerRunning && !submittedResult && (
        <div className="text-center">
          <button
            onClick={() => {
              playClick();
              setTimerRunning(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>استئناف مؤقت الامتحان</span>
          </button>
        </div>
      )}
    </div>
  );
}
