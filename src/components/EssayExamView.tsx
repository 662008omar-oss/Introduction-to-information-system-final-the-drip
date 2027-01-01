import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  FileText,
  Grid3X3,
  Languages,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Smartphone,
  Vibrate,
  Volume2,
  VolumeX,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  ESSAY_EXAM_MODELS,
  EssayExamModel,
  getEssayModelByLecture,
  pickRandomExamPair,
} from '../data/essayExamData';
import { BankQuestion } from '../types';
import {
  playCheerfulSuccess,
  playClick,
  playError,
  triggerVibration,
} from '../utils/audio';
import { TiltCard } from './TiltCard';

type EssayExamMode = 'practice' | 'exam';

interface EssayExamViewProps {
  onCelebrate: () => void;
  sound: boolean;
  onToggleSound: () => void;
}

interface StoredExamSession {
  pair: [number, number];
  examMode: EssayExamMode;
  vibrationEnabled: boolean;
  mcqAnswers: Record<string, 'a' | 'b' | 'c' | 'd'>;
  tfAnswers: Record<string, boolean>;
  tfCorrections: Record<string, string>;
  essayDrafts: Record<string, string>;
  submitted: boolean;
  showSolved: boolean;
  timerMinutes: number;
  timeLeftSeconds: number;
}

const SESSION_KEY = 'is_essay_exam_session_v1';

const OPTION_AR_LABEL: Record<'a' | 'b' | 'c' | 'd', string> = {
  a: 'أ',
  b: 'ب',
  c: 'ج',
  d: 'د',
};

function createInitialSession(pair?: [number, number]): StoredExamSession {
  const initialPair = pair ?? [1, 2];
  return {
    pair: initialPair,
    examMode: 'practice',
    vibrationEnabled: true,
    mcqAnswers: {},
    tfAnswers: {},
    tfCorrections: {},
    essayDrafts: {},
    submitted: false,
    showSolved: false,
    timerMinutes: 30,
    timeLeftSeconds: 30 * 60,
  };
}

function loadSession(): StoredExamSession {
  if (typeof window === 'undefined') return createInitialSession();
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return createInitialSession();
    const parsed = JSON.parse(raw) as Partial<StoredExamSession>;
    const validPair =
      Array.isArray(parsed.pair) &&
      parsed.pair.length === 2 &&
      parsed.pair[0] !== parsed.pair[1] &&
      parsed.pair.every((n) => n >= 1 && n <= 9)
        ? ([parsed.pair[0], parsed.pair[1]] as [number, number])
        : ([1, 2] as [number, number]);
    const mins =
      typeof parsed.timerMinutes === 'number' && parsed.timerMinutes > 0
        ? parsed.timerMinutes
        : 30;
    return {
      pair: validPair,
      examMode: parsed.examMode === 'exam' ? 'exam' : 'practice',
      vibrationEnabled: parsed.vibrationEnabled !== false,
      mcqAnswers: parsed.mcqAnswers ?? {},
      tfAnswers: parsed.tfAnswers ?? {},
      tfCorrections: parsed.tfCorrections ?? {},
      essayDrafts: parsed.essayDrafts ?? {},
      submitted: Boolean(parsed.submitted),
      showSolved: Boolean(parsed.showSolved),
      timerMinutes: mins,
      timeLeftSeconds:
        typeof parsed.timeLeftSeconds === 'number' && parsed.timeLeftSeconds >= 0
          ? parsed.timeLeftSeconds
          : mins * 60,
    };
  } catch {
    return createInitialSession();
  }
}

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface QuestionScore {
  mcqCorrect: number;
  mcqTotal: number;
  tfCorrect: number;
  tfTotal: number;
  correct: number;
  total: number;
  answered: number;
  percent: number;
}

function computeModelScore(
  model: EssayExamModel,
  mcqAnswers: Record<string, 'a' | 'b' | 'c' | 'd'>,
  tfAnswers: Record<string, boolean>,
): QuestionScore {
  let mcqCorrect = 0;
  let tfCorrect = 0;
  let answered = 0;

  model.mcqs.forEach((q) => {
    const picked = mcqAnswers[q.id];
    if (picked) {
      answered += 1;
      if (picked === q.correctOption) mcqCorrect += 1;
    }
  });

  model.tfs.forEach((q) => {
    const picked = tfAnswers[q.id];
    if (picked !== undefined) {
      answered += 1;
      if (picked === q.correctBoolean) tfCorrect += 1;
    }
  });

  const mcqTotal = model.mcqs.length;
  const tfTotal = model.tfs.length;
  const total = mcqTotal + tfTotal;
  const correct = mcqCorrect + tfCorrect;
  const percent = total > 0 ? Math.round((correct / total) * 100) : 0;

  return { mcqCorrect, mcqTotal, tfCorrect, tfTotal, correct, total, answered, percent };
}

export function EssayExamView({
  onCelebrate,
  sound,
  onToggleSound,
}: EssayExamViewProps) {
  const [session, setSession] = useState<StoredExamSession>(() => loadSession());
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [globalTranslation, setGlobalTranslation] = useState(false);
  const [openTranslations, setOpenTranslations] = useState<Record<string, boolean>>({});
  const [openOptionTranslations, setOpenOptionTranslations] = useState<Record<string, boolean>>({});
  const [openEssayAnswers, setOpenEssayAnswers] = useState<Record<string, boolean>>({});
  const [shakingId, setShakingId] = useState<string | null>(null);
  const [forceAnswersShake, setForceAnswersShake] = useState(false);
  const [activeSlotForChip, setActiveSlotForChip] = useState<0 | 1>(0);
  const [showMap, setShowMap] = useState(true);

  const shakeTimerRef = useRef<number | null>(null);
  const answersShakeTimerRef = useRef<number | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const isPractice = session.examMode === 'practice';
  const revealAll = session.submitted || session.showSolved;

  // Persist exam session
  useEffect(() => {
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage failures
    }
  }, [session]);

  // Cleanup shake timers
  useEffect(() => {
    return () => {
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
      if (answersShakeTimerRef.current !== null) {
        window.clearTimeout(answersShakeTimerRef.current);
      }
    };
  }, []);

  // Optional countdown timer
  useEffect(() => {
    if (!timerEnabled || !timerRunning || session.submitted) return;
    const id = window.setInterval(() => {
      setSession((prev) => {
        if (prev.timeLeftSeconds <= 1) {
          setTimerRunning(false);
          return { ...prev, timeLeftSeconds: 0 };
        }
        return { ...prev, timeLeftSeconds: prev.timeLeftSeconds - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerEnabled, timerRunning, session.submitted]);

  const triggerCardShake = useCallback((id: string) => {
    if (shakeTimerRef.current !== null) {
      window.clearTimeout(shakeTimerRef.current);
    }
    setShakingId(null);
    window.requestAnimationFrame(() => {
      setShakingId(id);
      shakeTimerRef.current = window.setTimeout(() => {
        setShakingId((curr) => (curr === id ? null : curr));
      }, 540);
    });
  }, []);

  const triggerAnswersAreaShake = useCallback(() => {
    if (answersShakeTimerRef.current !== null) {
      window.clearTimeout(answersShakeTimerRef.current);
    }
    setForceAnswersShake(false);
    window.requestAnimationFrame(() => {
      setForceAnswersShake(true);
      answersShakeTimerRef.current = window.setTimeout(() => {
        setForceAnswersShake(false);
      }, 540);
    });
  }, []);

  const fireWrongEffects = useCallback(
    (cardId: string | null, forceTest = false) => {
      playError();
      if (session.vibrationEnabled) {
        triggerVibration([70, 40, 90]);
      }
      if (cardId) {
        triggerCardShake(cardId);
      } else if (forceTest) {
        triggerAnswersAreaShake();
      }
    },
    [session.vibrationEnabled, triggerCardShake, triggerAnswersAreaShake],
  );

  const models = useMemo<[EssayExamModel, EssayExamModel]>(
    () => [getEssayModelByLecture(session.pair[0]), getEssayModelByLecture(session.pair[1])],
    [session.pair],
  );

  const scores = useMemo<[QuestionScore, QuestionScore]>(
    () => [
      computeModelScore(models[0], session.mcqAnswers, session.tfAnswers),
      computeModelScore(models[1], session.mcqAnswers, session.tfAnswers),
    ],
    [models, session.mcqAnswers, session.tfAnswers],
  );

  const totalScore = useMemo(() => {
    const correct = scores[0].correct + scores[1].correct;
    const total = scores[0].total + scores[1].total;
    const answered = scores[0].answered + scores[1].answered;
    const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
    return { correct, total, answered, percent };
  }, [scores]);

  const timerProgressPct = useMemo(() => {
    const totalSecs = Math.max(1, session.timerMinutes * 60);
    return Math.min(100, Math.max(0, (session.timeLeftSeconds / totalSecs) * 100));
  }, [session.timerMinutes, session.timeLeftSeconds]);

  const answeredProgressPct = useMemo(() => {
    return totalScore.total > 0 ? Math.round((totalScore.answered / totalScore.total) * 100) : 0;
  }, [totalScore]);

  const isQuestionTransOpen = (id: string) => globalTranslation || Boolean(openTranslations[id]);
  const isOptionTransOpen = (id: string) => globalTranslation || Boolean(openOptionTranslations[id]);
  const isEssayAnswerOpen = (id: string) => revealAll || Boolean(openEssayAnswers[id]);

  const shouldRevealItem = (q: BankQuestion) => {
    if (revealAll) return true;
    if (!isPractice) return false;
    return q.type === 'mcq' ? Boolean(session.mcqAnswers[q.id]) : session.tfAnswers[q.id] !== undefined;
  };

  const handleSetMode = (mode: EssayExamMode) => {
    playClick();
    setSession((prev) => ({
      ...prev,
      examMode: mode,
    }));
  };

  const handleGenerateNewExam = () => {
    playClick();
    const nextPair = pickRandomExamPair(session.pair);
    setSession((prev) => ({
      ...createInitialSession(nextPair),
      examMode: prev.examMode,
      vibrationEnabled: prev.vibrationEnabled,
      timerMinutes: prev.timerMinutes,
      timeLeftSeconds: prev.timerMinutes * 60,
    }));
    setTimerRunning(false);
    setOpenTranslations({});
    setOpenOptionTranslations({});
    setOpenEssayAnswers({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSlotLecture = (slot: 0 | 1, lecture: number) => {
    playClick();
    setSession((prev) => {
      const otherSlot: 0 | 1 = slot === 0 ? 1 : 0;
      const nextPair: [number, number] = [...prev.pair] as [number, number];
      if (nextPair[otherSlot] === lecture) {
        nextPair[otherSlot] = prev.pair[slot];
      }
      nextPair[slot] = lecture;
      return {
        ...prev,
        pair: nextPair,
        submitted: false,
      };
    });
  };

  const handleSelectMcq = (q: BankQuestion, optKey: 'a' | 'b' | 'c' | 'd') => {
    const isCorrect = optKey === q.correctOption;

    if (isPractice) {
      if (isCorrect) {
        playCheerfulSuccess();
      } else {
        fireWrongEffects(q.id, false);
      }
    }
    // In Exam mode: silent while solving until submission (no sound, no vibration, no shake, no instant reveal)

    setSession((prev) => ({
      ...prev,
      mcqAnswers: { ...prev.mcqAnswers, [q.id]: optKey },
    }));
  };

  const handleSelectTf = (q: BankQuestion, val: boolean) => {
    const isCorrect = val === q.correctBoolean;

    if (isPractice) {
      if (isCorrect) {
        playCheerfulSuccess();
      } else {
        fireWrongEffects(q.id, false);
      }
    }
    // In Exam mode: silent while solving until submission

    setSession((prev) => ({
      ...prev,
      tfAnswers: { ...prev.tfAnswers, [q.id]: val },
    }));
  };

  const handleSubmitExam = () => {
    setTimerRunning(false);
    setSession((prev) => ({ ...prev, submitted: true }));
    if (totalScore.percent >= 80) {
      onCelebrate();
    } else if (totalScore.percent < 50 && totalScore.answered > 0) {
      fireWrongEffects(null, false);
    } else {
      playCheerfulSuccess();
    }
    window.setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
  };

  const handleResetAnswers = () => {
    playClick();
    setTimerRunning(false);
    setSession((prev) => ({
      ...prev,
      mcqAnswers: {},
      tfAnswers: {},
      tfCorrections: {},
      essayDrafts: {},
      submitted: false,
      showSolved: false,
      timeLeftSeconds: prev.timerMinutes * 60,
    }));
    setOpenEssayAnswers({});
  };

  const handleToggleSolved = () => {
    playClick();
    setSession((prev) => ({ ...prev, showSolved: !prev.showSolved }));
  };

  const handleSetTimerDuration = (mins: number) => {
    playClick();
    setTimerRunning(false);
    setSession((prev) => ({
      ...prev,
      timerMinutes: mins,
      timeLeftSeconds: mins * 60,
    }));
  };

  const scrollToElement = (elId: string) => {
    playClick();
    document.getElementById(elId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const getObjectiveStatus = (q: BankQuestion): 'empty' | 'answered' | 'correct' | 'wrong' => {
    const reveal = shouldRevealItem(q);
    if (q.type === 'mcq') {
      const picked = session.mcqAnswers[q.id];
      if (!picked) return 'empty';
      if (!reveal) return 'answered';
      return picked === q.correctOption ? 'correct' : 'wrong';
    }
    const picked = session.tfAnswers[q.id];
    if (picked === undefined) return 'empty';
    if (!reveal) return 'answered';
    return picked === q.correctBoolean ? 'correct' : 'wrong';
  };

  const statusChipClass = (status: 'empty' | 'answered' | 'correct' | 'wrong' | 'written') => {
    if (status === 'correct') {
      return 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/50';
    }
    if (status === 'wrong') {
      return 'bg-red-900/25 text-red-900 dark:text-red-200 border-red-800/70';
    }
    if (status === 'answered' || status === 'written') {
      return 'bg-red-900/15 text-red-800 dark:text-red-300 border-red-800/50';
    }
    return 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-red-700';
  };

  return (
    <div className="pt-5 sm:pt-7 space-y-5 animate-view-enter">
      {/* TOP COMMAND DECK — EXCLUSIVE DARK RED THEME */}
      <section className="surface-panel rounded-3xl p-4 sm:p-6 border border-red-800/35 dark:border-red-800/50 shadow-[0_8px_36px_-14px_rgba(127,29,29,0.42)] space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-red-800 dark:text-red-300">
              <FileText className="w-4 h-4" />
              <span>محاكاة امتحان مقالي كامل · 9 نماذج من بنك PDF</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              الامتحان (نماذج الأسئلة المقالية المجمّعة)
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              كل جلسة امتحان تعرض <strong className="text-slate-900 dark:text-white">سؤالين رئيسيين فقط</strong>؛ كل سؤال
              مرتبط بمحاضرة وسؤال مقالي من البنك (<span className="font-mono-tabular">1.10 – 9.11</span>) ويضم
              نقاط اختيار من متعدد، صح أم خطأ مع التصحيح، والفرع المقالي الرئيسي بإجابته النموذجية.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleGenerateNewExam}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-800 hover:bg-red-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-red-950/40 transition-all cursor-pointer"
            >
              <Shuffle className="w-4 h-4" />
              <span>توليد امتحان جديد (سؤالان)</span>
            </button>

            <button
              onClick={handleSubmitExam}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-900 hover:bg-red-800 text-white text-xs sm:text-sm font-bold border border-red-700/50 shadow-md shadow-red-950/45 transition-all cursor-pointer"
            >
              <Award className="w-4 h-4" />
              <span>تسليم وحساب النتيجة</span>
            </button>
          </div>
        </div>

        {/* MODE SWITCHER (وضع التدريب vs وضع الامتحان) + SOUND / VIBRATION / TEST */}
        <div className="rounded-2xl border border-red-800/30 bg-red-950/5 dark:bg-red-950/30 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/90 dark:bg-slate-950/80 border border-red-800/30">
              <button
                onClick={() => handleSetMode('practice')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                  isPractice
                    ? 'bg-red-800 text-white shadow-sm shadow-red-950/40'
                    : 'text-slate-600 dark:text-slate-300 hover:text-red-800 dark:hover:text-red-300'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>وضع التدريب</span>
              </button>
              <button
                onClick={() => handleSetMode('exam')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                  !isPractice
                    ? 'bg-red-900 text-white shadow-sm shadow-red-950/45'
                    : 'text-slate-600 dark:text-slate-300 hover:text-red-800 dark:hover:text-red-300'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>وضع الامتحان</span>
              </button>
            </div>

            <span className="text-[11px] font-bold text-red-900 dark:text-red-300">
              {isPractice
                ? 'تصحيح فوري + صوت + اهتزاز خفيف على الإجابة عند الخطأ'
                : 'صامت بدون تلميحات أو اهتزاز حتى التسليم'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onToggleSound}
              title={sound ? 'كتم الصوت' : 'تفعيل الصوت'}
              className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                sound
                  ? 'bg-red-900/15 border-red-800/45 text-red-900 dark:text-red-200'
                  : 'surface-muted text-slate-500 dark:text-slate-400'
              }`}
            >
              {sound ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{sound ? 'الصوت: مفعّل' : 'الصوت: مكتوم'}</span>
            </button>

            <button
              onClick={() => {
                playClick();
                setSession((prev) => ({
                  ...prev,
                  vibrationEnabled: !prev.vibrationEnabled,
                }));
              }}
              title={session.vibrationEnabled ? 'كتم الاهتزاز' : 'تفعيل الاهتزاز'}
              className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                session.vibrationEnabled
                  ? 'bg-red-900/15 border-red-800/45 text-red-900 dark:text-red-200'
                  : 'surface-muted text-slate-500 dark:text-slate-400'
              }`}
            >
              {session.vibrationEnabled ? (
                <Vibrate className="w-3.5 h-3.5" />
              ) : (
                <Smartphone className="w-3.5 h-3.5 opacity-60" />
              )}
              <span>{session.vibrationEnabled ? 'الاهتزاز: مفعّل' : 'الاهتزاز: متوقف'}</span>
            </button>

            <button
              onClick={() => fireWrongEffects(null, true)}
              title="تجربة اهتزاز الإجابة وصوت الخطأ يدوياً"
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-red-700/60 bg-red-900 hover:bg-red-800 text-white text-xs font-bold shadow-sm shadow-red-950/35 transition-colors cursor-pointer"
            >
              <Vibrate className="w-3.5 h-3.5" />
              <span>تجربة الاهتزاز</span>
            </button>
          </div>
        </div>

        {/* PROGRESS BAR (DARK RED ACCENT) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="text-slate-600 dark:text-slate-300">تقدم الإجابة على الفروع الموضوعية</span>
            <span className="font-mono-tabular text-red-800 dark:text-red-300">
              {totalScore.answered} / {totalScore.total} ({answeredProgressPct}%)
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800/90 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-l from-red-700 to-red-950 shadow-[0_0_12px_rgba(127,29,29,0.55)] transition-all duration-300"
              style={{ width: `${answeredProgressPct}%` }}
            />
          </div>
        </div>

        {/* SLOT SELECTORS + QUICK ACTIONS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-3 border-t border-red-800/20 dark:border-red-800/30">
          {/* Slot 1 Dropdown */}
          <div className="lg:col-span-4 space-y-1">
            <label
              htmlFor="exam-slot-1"
              className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5"
            >
              <span className="w-2 h-2 rounded-full bg-red-800 inline-block" />
              السؤال الأول (مقالي + فروع المحاضرة)
            </label>
            <select
              id="exam-slot-1"
              value={session.pair[0]}
              onChange={(e) => handleSelectSlotLecture(0, Number(e.target.value))}
              className="w-full h-10 px-3 rounded-xl surface-muted text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-red-800 cursor-pointer"
            >
              {ESSAY_EXAM_MODELS.map((m) => (
                <option key={m.essayId} value={m.lecture}>
                  س{m.essayId} — محاضرة {m.lecture}: {m.meta.title.ar}
                </option>
              ))}
            </select>
          </div>

          {/* Slot 2 Dropdown */}
          <div className="lg:col-span-4 space-y-1">
            <label
              htmlFor="exam-slot-2"
              className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5"
            >
              <span className="w-2 h-2 rounded-full bg-red-900 inline-block" />
              السؤال الثاني (مقالي + فروع المحاضرة)
            </label>
            <select
              id="exam-slot-2"
              value={session.pair[1]}
              onChange={(e) => handleSelectSlotLecture(1, Number(e.target.value))}
              className="w-full h-10 px-3 rounded-xl surface-muted text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-red-800 cursor-pointer"
            >
              {ESSAY_EXAM_MODELS.map((m) => (
                <option key={m.essayId} value={m.lecture}>
                  س{m.essayId} — محاضرة {m.lecture}: {m.meta.title.ar}
                </option>
              ))}
            </select>
          </div>

          {/* Utility Toggles */}
          <div className="lg:col-span-4 flex flex-wrap items-end gap-2">
            <button
              onClick={handleToggleSolved}
              className={`inline-flex items-center gap-1.5 h-10 px-3 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                session.showSolved
                  ? 'bg-emerald-500/15 border-emerald-500/60 text-emerald-700 dark:text-emerald-300'
                  : 'surface-muted text-slate-700 dark:text-slate-200 hover:border-red-700'
              }`}
            >
              {session.showSolved ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>{session.showSolved ? 'إخفاء الإجابات المجابة' : 'عرض الإجابات المجابة'}</span>
            </button>

            <button
              onClick={() => {
                playClick();
                setGlobalTranslation((v) => !v);
              }}
              className={`inline-flex items-center gap-1.5 h-10 px-3 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                globalTranslation
                  ? 'bg-red-900/18 border-red-800/55 text-red-900 dark:text-red-200'
                  : 'surface-muted text-slate-700 dark:text-slate-200 hover:border-red-700'
              }`}
            >
              <Languages className="w-4 h-4" />
              <span>{globalTranslation ? 'إخفاء الترجمة' : 'ترجمة الكل'}</span>
            </button>

            <button
              onClick={() => {
                playClick();
                setTimerEnabled((v) => {
                  const next = !v;
                  if (!next) setTimerRunning(false);
                  return next;
                });
              }}
              className={`inline-flex items-center gap-1.5 h-10 px-3 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                timerEnabled
                  ? 'bg-red-900/18 border-red-800/60 text-red-900 dark:text-red-200'
                  : 'surface-muted text-slate-700 dark:text-slate-200 hover:border-red-700'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>المؤقت</span>
            </button>

            <button
              onClick={() => {
                playClick();
                setShowMap((v) => !v);
              }}
              title="إظهار / إخفاء خريطة التنقل"
              className="inline-flex items-center justify-center h-10 px-3 rounded-xl surface-muted text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-red-700 transition-colors cursor-pointer"
            >
              <Grid3X3 className="w-4 h-4" />
            </button>

            <button
              onClick={handleResetAnswers}
              title="مسح إجابات هذه الجلسة"
              className="inline-flex items-center justify-center h-10 w-10 rounded-xl surface-muted text-slate-600 dark:text-slate-300 hover:border-red-800 hover:text-red-700 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* OPTIONAL TIMER BAR (DARK RED ACCENT) */}
        {timerEnabled && (
          <div className="rounded-2xl border border-red-800/45 bg-red-950/10 dark:bg-red-950/40 px-4 py-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Clock className={`w-5 h-5 text-red-800 dark:text-red-400 ${timerRunning ? 'animate-pulse' : ''}`} />
                <span className="text-xl font-extrabold font-mono-tabular text-red-900 dark:text-red-200">
                  {formatTime(session.timeLeftSeconds)}
                </span>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 hidden sm:inline">
                  {session.timeLeftSeconds === 0
                    ? 'انتهى الوقت!'
                    : timerRunning
                      ? 'المؤقت يعمل...'
                      : 'مؤقت اختياري متوقف مؤقتاً'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {[15, 30, 45].map((mins) => (
                  <button
                    key={mins}
                    onClick={() => handleSetTimerDuration(mins)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold font-mono-tabular border cursor-pointer transition-colors ${
                      session.timerMinutes === mins
                        ? 'bg-red-800 text-white border-red-800'
                        : 'bg-white/70 dark:bg-slate-900/60 border-red-800/35 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
                <button
                  onClick={() => {
                    playClick();
                    setTimerRunning((r) => !r);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-800 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                >
                  {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{timerRunning ? 'إيقاف مؤقت' : 'بدء'}</span>
                </button>
                <button
                  onClick={() => handleSetTimerDuration(session.timerMinutes)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-800/35 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>تصفير</span>
                </button>
              </div>
            </div>
            <div className="h-1.5 rounded-full bg-red-900/20 dark:bg-red-950/70 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-l from-red-700 to-red-900 transition-all duration-1000"
                style={{ width: `${timerProgressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* 9 ESSAY MODELS QUICK BAR */}
        <div className="pt-2 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="font-bold text-slate-500 dark:text-slate-400">
              الانتقال السريع بين كل الأسئلة المقالية الـ 9 (اضغط لاختيار النموذج في خانة):
            </span>
            <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <button
                onClick={() => {
                  playClick();
                  setActiveSlotForChip(0);
                }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                  activeSlotForChip === 0
                    ? 'bg-red-800 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                تغيير السؤال 1
              </button>
              <button
                onClick={() => {
                  playClick();
                  setActiveSlotForChip(1);
                }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                  activeSlotForChip === 1
                    ? 'bg-red-900 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                تغيير السؤال 2
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {ESSAY_EXAM_MODELS.map((m) => {
              const isSlot1 = session.pair[0] === m.lecture;
              const isSlot2 = session.pair[1] === m.lecture;
              let chipClass =
                'surface-muted text-slate-700 dark:text-slate-300 hover:border-red-700';
              if (isSlot1) {
                chipClass = 'bg-red-800 text-white border-red-800 shadow-sm shadow-red-950/40';
              } else if (isSlot2) {
                chipClass = 'bg-red-900 text-white border-red-900 shadow-sm shadow-red-950/45';
              }

              return (
                <button
                  key={m.essayId}
                  onClick={() => handleSelectSlotLecture(activeSlotForChip, m.lecture)}
                  title={`محاضرة ${m.lecture}: ${m.meta.title.ar}`}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer ${chipClass}`}
                >
                  <span className="font-mono-tabular">{m.essayId}</span>
                  <span className="hidden sm:inline opacity-90">{m.meta.shortTitle.ar}</span>
                  {isSlot1 && (
                    <span className="text-[10px] px-1 rounded bg-white/20">س1</span>
                  )}
                  {isSlot2 && (
                    <span className="text-[10px] px-1 rounded bg-white/20">س2</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* GRADE SUMMARY PANEL (VISIBLE AFTER SUBMIT) */}
      {session.submitted && (
        <section
          ref={resultsRef}
          className="surface-panel-solid rounded-3xl p-5 sm:p-6 border-2 border-red-800/55 shadow-[0_10px_40px_-14px_rgba(127,29,29,0.45)] space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-red-800 dark:text-red-300">
                <Award className="w-4 h-4" />
                <span>نتيجة الفروع الموضوعية (MCQ + صح أم خطأ)</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                المجموع الكلي: <span className="font-mono-tabular">{totalScore.correct}</span> /{' '}
                <span className="font-mono-tabular">{totalScore.total}</span>{' '}
                <span
                  className={`mr-1 font-mono-tabular ${
                    totalScore.percent >= 80
                      ? 'text-emerald-500'
                      : totalScore.percent >= 50
                        ? 'text-amber-500'
                        : 'text-red-700 dark:text-red-400'
                  }`}
                >
                  ({totalScore.percent}%)
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ملاحظة: الفرع المقالي في كل سؤال يُراجع ذاتياً مقارنة بالإجابة النموذجية الموضحة بالأسفل.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleGenerateNewExam}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-800 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>امتحان جديد</span>
              </button>
              <button
                onClick={handleResetAnswers}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl surface-muted text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>إعادة الحل</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[0, 1].map((idx) => {
              const s = scores[idx];
              const m = models[idx];
              const barColor =
                s.percent >= 80
                  ? 'bg-emerald-500'
                  : s.percent >= 50
                    ? 'bg-amber-500'
                    : 'bg-red-800';
              return (
                <div
                  key={m.essayId}
                  className="rounded-2xl surface-muted p-4 space-y-3 border border-red-800/30"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-red-800 dark:text-red-300">
                        {idx === 0 ? 'السؤال الأول' : 'السؤال الثاني'} · نموذج {m.essayId}
                      </div>
                      <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                        {m.meta.title.ar}
                      </div>
                    </div>
                    <div className="text-lg font-extrabold font-mono-tabular text-slate-900 dark:text-white shrink-0">
                      {s.percent}%
                    </div>
                  </div>

                  <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${s.percent}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 font-mono-tabular">
                    <span>
                      MCQ: {s.mcqCorrect}/{s.mcqTotal}
                    </span>
                    <span>
                      T/F: {s.tfCorrect}/{s.tfTotal}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      المجموع: {s.correct}/{s.total}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* MAIN EXAM SHEET + QUICK NAV SIDEBAR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* TWO MAIN QUESTIONS */}
        <div
          className={`${showMap ? 'lg:col-span-8 xl:col-span-9' : 'lg:col-span-12'} space-y-6 rounded-3xl ${
            forceAnswersShake ? 'animate-wrong-shake-force' : ''
          }`}
        >
          {models.map((model, mainIdx) => {
            const isFirst = mainIdx === 0;
            const slotLabel = isFirst ? 'السؤال الأول' : 'السؤال الثاني';
            const slotEn = isFirst ? 'QUESTION 1' : 'QUESTION 2';
            const accentBadge = isFirst
              ? 'bg-red-800 text-white shadow-sm shadow-red-950/40'
              : 'bg-red-900 text-white shadow-sm shadow-red-950/45';
            const accentBorder = isFirst
              ? 'border-red-800/45'
              : 'border-red-900/50';
            const qScore = scores[mainIdx];
            const essayDraft = session.essayDrafts[model.essay.id] ?? '';
            const essayModelOpen = isEssayAnswerOpen(model.essay.id);

            return (
              <section
                key={`${mainIdx}-${model.essayId}`}
                id={`exam-main-${mainIdx + 1}`}
                className="space-y-4"
              >
                {/* Main Question Header Banner */}
                <div
                  className={`surface-panel-solid rounded-3xl p-5 sm:p-6 border ${accentBorder} shadow-[0_8px_30px_-14px_rgba(127,29,29,0.38)]`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-3 py-1 rounded-lg text-xs font-extrabold ${accentBadge}`}>
                          {slotLabel}
                        </span>
                        <span className="text-xs font-mono-tabular font-bold text-slate-500 dark:text-slate-400">
                          {slotEn} · LECTURE {model.lecture} · ESSAY {model.essayId}
                        </span>
                      </div>
                      <h2
                        dir="ltr"
                        className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white text-left pt-1"
                      >
                        {model.meta.title.en}
                      </h2>
                      <p className="text-sm font-bold text-red-800 dark:text-red-300">
                        المحاضرة {model.lecture}: {model.meta.title.ar}
                      </p>
                    </div>

                    <div className="text-left sm:text-right shrink-0">
                      <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        {revealAll || isPractice ? 'الدرجة الموضوعية' : 'نقاط موضوعية مجابة'}
                      </div>
                      <div className="text-base font-extrabold font-mono-tabular text-slate-900 dark:text-white">
                        {revealAll ? (
                          <span>
                            {qScore.correct}/{qScore.total} ({qScore.percent}%)
                          </span>
                        ) : (
                          <span>
                            {isPractice && qScore.answered > 0
                              ? `${qScore.correct}/${qScore.answered} من ${qScore.total}`
                              : `${qScore.answered}/${qScore.total}`}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* BRANCH A: MULTIPLE CHOICE */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 px-1">
                    <span className="w-6 h-6 rounded-md bg-red-900/18 text-red-800 dark:text-red-300 text-xs font-extrabold flex items-center justify-center">
                      1
                    </span>
                    <h3 className="text-sm sm:text-[15px] font-extrabold text-slate-900 dark:text-white">
                      اختر الإجابة الصحيحة (Multiple Choice)
                    </h3>
                    <span className="text-xs font-mono-tabular text-slate-500">
                      ({model.mcqs.length} نقاط)
                    </span>
                  </div>

                  {model.mcqs.map((q, qIdx) => {
                    const picked = session.mcqAnswers[q.id];
                    const isRight = picked === q.correctOption;
                    const showFeedback = shouldRevealItem(q);
                    const isShaking = shakingId === q.id;
                    const qTransOpen = isQuestionTransOpen(q.id);
                    const optTransOpen = isOptionTransOpen(q.id);

                    return (
                      <div
                        key={q.id}
                        id={`exam-q-${mainIdx + 1}-mcq-${qIdx + 1}`}
                        className={`rounded-2xl ${isShaking ? 'animate-wrong-shake' : ''}`}
                      >
                        <TiltCard
                          maxTilt={1.6}
                          className={`surface-panel-solid rounded-2xl p-4 sm:p-5 space-y-4 transition-colors ${
                            isShaking
                              ? 'border-red-800! dark:border-red-700!'
                              : picked && !showFeedback
                                ? 'border-red-800/55'
                                : 'hover:border-red-800/45'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-2 flex-1 min-w-0">
                              <div className="flex items-center gap-2 text-xs font-mono-tabular font-bold text-slate-500 dark:text-slate-400">
                                <span className="px-2 py-0.5 rounded bg-red-900/15 text-red-900 dark:text-red-200">
                                  ({qIdx + 1}) · Q{q.id}
                                </span>
                                <span>MCQ</span>
                              </div>
                              <p
                                dir="ltr"
                                className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-white leading-relaxed text-left"
                              >
                                {q.prompt.en}
                              </p>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                onClick={() => {
                                  playClick();
                                  setOpenTranslations((prev) => ({ ...prev, [q.id]: !prev[q.id] }));
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg surface-muted text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:border-red-700 cursor-pointer"
                              >
                                <Languages className="w-3.5 h-3.5" />
                                <span>ترجمة السؤال</span>
                              </button>
                              <button
                                onClick={() => {
                                  playClick();
                                  setOpenOptionTranslations((prev) => ({
                                    ...prev,
                                    [q.id]: !prev[q.id],
                                  }));
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg surface-muted text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:border-red-700 cursor-pointer"
                              >
                                <span>ترجمة الاختيارات</span>
                              </button>
                            </div>
                          </div>

                          {qTransOpen && (
                            <div className="rounded-xl bg-red-950/8 dark:bg-red-950/35 border border-red-800/25 px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {q.prompt.ar}
                            </div>
                          )}

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {(q.options ?? []).map((opt) => {
                              const isSelected = picked === opt.key;
                              const isOptionCorrect = opt.key === q.correctOption;

                              let optStyle =
                                'bg-slate-50 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 hover:border-red-700 text-slate-800 dark:text-slate-100';
                              if (showFeedback) {
                                if (isOptionCorrect) {
                                  optStyle =
                                    'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-500 text-emerald-950 dark:text-emerald-100';
                                } else if (isSelected && !isOptionCorrect) {
                                  optStyle =
                                    'bg-red-950/12 dark:bg-red-900/35 border-red-800 text-red-950 dark:text-red-100';
                                }
                              } else if (isSelected) {
                                optStyle =
                                  'bg-red-950/12 dark:bg-red-900/35 border-red-800 text-red-950 dark:text-white shadow-sm shadow-red-950/25';
                              }

                              return (
                                <button
                                  key={opt.key}
                                  onClick={() => handleSelectMcq(q, opt.key)}
                                  dir="ltr"
                                  className={`w-full text-left rounded-xl border px-3.5 py-3 transition-all flex items-start gap-2.5 cursor-pointer ${optStyle}`}
                                >
                                  <span className="w-6 h-6 rounded-md border border-current/25 flex items-center justify-center text-xs font-extrabold font-mono-tabular uppercase shrink-0 mt-0.5">
                                    {opt.key}
                                  </span>
                                  <span className="flex-1 min-w-0 space-y-1">
                                    <span className="block text-sm font-semibold leading-snug">
                                      {opt.en}
                                    </span>
                                    {optTransOpen && (
                                      <span
                                        dir="rtl"
                                        className="block text-xs font-medium opacity-80 text-right"
                                      >
                                        ({OPTION_AR_LABEL[opt.key]}) {opt.ar}
                                      </span>
                                    )}
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          {showFeedback && (
                            <div
                              className={`rounded-xl border p-3.5 space-y-1.5 text-sm ${
                                !picked
                                  ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-500/40 text-amber-950 dark:text-amber-100'
                                  : isRight
                                    ? 'bg-emerald-50 dark:bg-emerald-500/12 border-emerald-500/50 text-emerald-950 dark:text-emerald-100'
                                    : 'bg-red-950/10 dark:bg-red-900/30 border-red-800/60 text-red-950 dark:text-red-100'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 font-extrabold text-xs">
                                {isRight ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                                ) : (
                                  <XCircle className="w-4 h-4 text-red-700 dark:text-red-400 shrink-0" />
                                )}
                                <span>
                                  {!picked
                                    ? `لم يتم الاختيار — الإجابة الصحيحة: ${OPTION_AR_LABEL[q.correctOption ?? 'a']} (${q.correctOption?.toUpperCase()})`
                                    : isRight
                                      ? 'Correct! إجابة صحيحة'
                                      : `إجابة غير صحيحة — الصواب: ${OPTION_AR_LABEL[q.correctOption ?? 'a']} (${q.correctOption?.toUpperCase()})`}
                                </span>
                              </div>
                              <p dir="ltr" className="text-left text-xs sm:text-sm font-bold leading-relaxed">
                                {q.answer.en}
                              </p>
                              <p className="text-xs sm:text-sm font-medium pt-1 border-t border-current/15 leading-relaxed">
                                {q.answer.ar}
                              </p>
                            </div>
                          )}
                        </TiltCard>
                      </div>
                    );
                  })}
                </div>

                {/* BRANCH B: TRUE / FALSE WITH CORRECTION */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center gap-2 px-1">
                    <span className="w-6 h-6 rounded-md bg-red-900/20 text-red-800 dark:text-red-300 text-xs font-extrabold flex items-center justify-center">
                      2
                    </span>
                    <h3 className="text-sm sm:text-[15px] font-extrabold text-slate-900 dark:text-white">
                      صح أم خطأ مع التصحيح (True / False &amp; Correct)
                    </h3>
                    <span className="text-xs font-mono-tabular text-slate-500">
                      ({model.tfs.length} نقاط)
                    </span>
                  </div>

                  {model.tfs.map((q, qIdx) => {
                    const picked = session.tfAnswers[q.id];
                    const hasPicked = picked !== undefined;
                    const isRight = picked === q.correctBoolean;
                    const showFeedback = shouldRevealItem(q);
                    const isShaking = shakingId === q.id;
                    const qTransOpen = isQuestionTransOpen(q.id);
                    const correction = session.tfCorrections[q.id] ?? '';

                    return (
                      <div
                        key={q.id}
                        id={`exam-q-${mainIdx + 1}-tf-${qIdx + 1}`}
                        className={`rounded-2xl ${isShaking ? 'animate-wrong-shake' : ''}`}
                      >
                        <TiltCard
                          maxTilt={1.6}
                          className={`surface-panel-solid rounded-2xl p-4 sm:p-5 space-y-4 transition-colors ${
                            isShaking
                              ? 'border-red-800! dark:border-red-700!'
                              : hasPicked && !showFeedback
                                ? 'border-red-800/55'
                                : 'hover:border-red-800/45'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-2 flex-1 min-w-0">
                              <div className="flex items-center gap-2 text-xs font-mono-tabular font-bold text-slate-500 dark:text-slate-400">
                                <span className="px-2 py-0.5 rounded bg-red-900/15 text-red-900 dark:text-red-200">
                                  ({qIdx + 1}) · Q{q.id}
                                </span>
                                <span>True / False</span>
                              </div>
                              <p
                                dir="ltr"
                                className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-white leading-relaxed text-left"
                              >
                                {q.prompt.en}
                              </p>
                            </div>

                            <button
                              onClick={() => {
                                playClick();
                                setOpenTranslations((prev) => ({ ...prev, [q.id]: !prev[q.id] }));
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg surface-muted text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:border-red-700 cursor-pointer shrink-0"
                            >
                              <Languages className="w-3.5 h-3.5" />
                              <span>ترجمة السؤال</span>
                            </button>
                          </div>

                          {qTransOpen && (
                            <div className="rounded-xl bg-red-950/8 dark:bg-red-950/35 border border-red-800/25 px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {q.prompt.ar}
                            </div>
                          )}

                          <div className="grid grid-cols-2 gap-3">
                            {[true, false].map((val) => {
                              const isSelected = picked === val;
                              const isOptionCorrect = val === q.correctBoolean;
                              let btnStyle =
                                'bg-slate-50 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 hover:border-red-700 text-slate-800 dark:text-slate-100';
                              if (showFeedback) {
                                if (isOptionCorrect) {
                                  btnStyle =
                                    'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-500 text-emerald-950 dark:text-emerald-100';
                                } else if (isSelected && !isOptionCorrect) {
                                  btnStyle =
                                    'bg-red-950/12 dark:bg-red-900/35 border-red-800 text-red-950 dark:text-red-100';
                                }
                              } else if (isSelected) {
                                btnStyle = val
                                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-900 dark:text-emerald-100'
                                  : 'bg-red-950/15 dark:bg-red-900/35 border-red-800 text-red-950 dark:text-red-100';
                              }

                              return (
                                <button
                                  key={String(val)}
                                  onClick={() => handleSelectTf(q, val)}
                                  className={`py-3 px-4 rounded-xl border text-sm font-extrabold transition-all flex items-center justify-center gap-2 cursor-pointer ${btnStyle}`}
                                >
                                  {val ? (
                                    <>
                                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                                      <span>True (صح)</span>
                                    </>
                                  ) : (
                                    <>
                                      <XCircle className="w-4 h-4 shrink-0" />
                                      <span>False (خطأ)</span>
                                    </>
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          {/* Optional correction input when False is selected */}
                          {(picked === false || correction.length > 0) && (
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                                اكتب التصحيح (بالعربي أو الإنجليزي):
                              </label>
                              <input
                                type="text"
                                dir="auto"
                                value={correction}
                                onChange={(e) =>
                                  setSession((prev) => ({
                                    ...prev,
                                    tfCorrections: {
                                      ...prev.tfCorrections,
                                      [q.id]: e.target.value,
                                    },
                                  }))
                                }
                                placeholder="Write the correction here or بالعربي..."
                                className="w-full h-10 px-3.5 rounded-xl surface-muted text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-800"
                              />
                            </div>
                          )}

                          {showFeedback && (
                            <div
                              className={`rounded-xl border p-3.5 space-y-1.5 text-sm ${
                                !hasPicked
                                  ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-500/40 text-amber-950 dark:text-amber-100'
                                  : isRight
                                    ? 'bg-emerald-50 dark:bg-emerald-500/12 border-emerald-500/50 text-emerald-950 dark:text-emerald-100'
                                    : 'bg-red-950/10 dark:bg-red-900/30 border-red-800/60 text-red-950 dark:text-red-100'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 font-extrabold text-xs">
                                {isRight ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                                ) : (
                                  <XCircle className="w-4 h-4 text-red-700 dark:text-red-400 shrink-0" />
                                )}
                                <span>
                                  {!hasPicked
                                    ? `لم يتم الاختيار — الصواب: ${q.correctBoolean ? 'True (صح)' : 'False (خطأ)'}`
                                    : isRight
                                      ? 'Correct! إجابة صحيحة'
                                      : `إجابة غير صحيحة — الصواب: ${q.correctBoolean ? 'True (صح)' : 'False (خطأ)'}`}
                                </span>
                              </div>
                              <p dir="ltr" className="text-left text-xs sm:text-sm font-bold leading-relaxed">
                                {q.answer.en}
                              </p>
                              <p className="text-xs sm:text-sm font-medium pt-1 border-t border-current/15 leading-relaxed">
                                {q.answer.ar}
                              </p>
                            </div>
                          )}
                        </TiltCard>
                      </div>
                    );
                  })}
                </div>

                {/* BRANCH C: MAIN ESSAY QUESTION */}
                <div className="space-y-3 pt-2" id={`exam-q-${mainIdx + 1}-essay`}>
                  <div className="flex items-center gap-2 px-1">
                    <span className="w-6 h-6 rounded-md bg-red-950/20 dark:bg-red-900/35 text-red-800 dark:text-red-300 text-xs font-extrabold flex items-center justify-center">
                      3
                    </span>
                    <h3 className="text-sm sm:text-[15px] font-extrabold text-slate-900 dark:text-white">
                      الفرع المقالي الرئيسي (Main Essay Question)
                    </h3>
                    <span className="text-xs font-mono-tabular text-slate-500">
                      (Q{model.essay.id})
                    </span>
                  </div>

                  <TiltCard
                    maxTilt={1.5}
                    className={`surface-panel-solid rounded-3xl p-5 sm:p-6 border ${accentBorder} shadow-lg space-y-4`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex items-center gap-2 text-xs font-mono-tabular font-bold text-red-800 dark:text-red-300">
                          <BookOpen className="w-4 h-4" />
                          <span>ESSAY · Q{model.essay.id}</span>
                        </div>
                        <p
                          dir="ltr"
                          className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-relaxed text-left"
                        >
                          {model.essay.prompt.en}
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          playClick();
                          setOpenTranslations((prev) => ({
                            ...prev,
                            [model.essay.id]: !prev[model.essay.id],
                          }));
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg surface-muted text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:border-red-700 cursor-pointer shrink-0"
                      >
                        <Languages className="w-3.5 h-3.5" />
                        <span>ترجمة السؤال</span>
                      </button>
                    </div>

                    {isQuestionTransOpen(model.essay.id) && (
                      <div className="rounded-xl bg-red-950/8 dark:bg-red-950/35 border border-red-800/25 px-3.5 py-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {model.essay.prompt.ar}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-600 dark:text-slate-300">
                        اكتب إجابتك المقالية هنا (باللغة العربية أو الإنجليزية):
                      </label>
                      <textarea
                        rows={4}
                        dir="auto"
                        value={essayDraft}
                        onChange={(e) =>
                          setSession((prev) => ({
                            ...prev,
                            essayDrafts: { ...prev.essayDrafts, [model.essay.id]: e.target.value },
                          }))
                        }
                        placeholder="Write your essay answer in English or اكتب إجابتك بالعربي..."
                        className="w-full p-3.5 rounded-2xl surface-muted text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-800 leading-relaxed resize-y"
                      />
                    </div>

                    <button
                      onClick={() => {
                        playClick();
                        setOpenEssayAnswers((prev) => ({
                          ...prev,
                          [model.essay.id]: !prev[model.essay.id],
                        }));
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-900/15 hover:bg-red-900/25 border border-red-800/45 text-red-900 dark:text-red-200 text-xs font-extrabold transition-colors cursor-pointer"
                    >
                      {essayModelOpen ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      <span>
                        {essayModelOpen
                          ? 'إخفاء الإجابة النموذجية (EN / AR)'
                          : 'عرض الإجابة النموذجية (كما هي في البنك)'}
                      </span>
                    </button>

                    {essayModelOpen && (
                      <div className="rounded-2xl border border-emerald-500/50 bg-emerald-50 dark:bg-emerald-500/12 p-4 sm:p-5 space-y-3 text-emerald-950 dark:text-emerald-100">
                        <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>الإجابة النموذجية الرسمية — Q{model.essay.id} (EN + AR)</span>
                        </div>
                        <p dir="ltr" className="text-left text-sm font-bold leading-relaxed">
                          {model.essay.answer.en}
                        </p>
                        <p className="text-sm font-semibold pt-2.5 border-t border-emerald-500/20 leading-relaxed">
                          {model.essay.answer.ar}
                        </p>
                      </div>
                    )}
                  </TiltCard>
                </div>
              </section>
            );
          })}

          {/* Bottom Exam Action Bar */}
          <div className="surface-panel rounded-2xl border border-red-800/35 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300">
              أجبت على{' '}
              <span className="font-mono-tabular text-red-800 dark:text-red-300">
                {totalScore.answered}
              </span>{' '}
              من{' '}
              <span className="font-mono-tabular text-slate-900 dark:text-white">
                {totalScore.total}
              </span>{' '}
              نقطة موضوعية (+ سؤالان مقاليان)
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleToggleSolved}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl surface-muted text-xs font-bold text-slate-800 dark:text-slate-100 hover:border-red-700 cursor-pointer"
              >
                {session.showSolved ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                <span>{session.showSolved ? 'إخفاء الحل' : 'عرض الإجابات المجابة'}</span>
              </button>
              <button
                onClick={handleSubmitExam}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-red-800 hover:bg-red-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-red-950/40 cursor-pointer"
              >
                <Award className="w-4 h-4" />
                <span>تسليم وحساب النتيجة</span>
              </button>
            </div>
          </div>
        </div>

        {/* STICKY QUICK NAVIGATION MAP (DARK RED ACCENT) */}
        {showMap && (
          <aside className="lg:col-span-4 xl:col-span-3 surface-panel rounded-2xl border border-red-800/35 p-4 sm:p-5 space-y-5 lg:sticky lg:top-20">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Grid3X3 className="w-4 h-4 text-red-800 dark:text-red-400" />
                <span>خريطة التنقل السريعة</span>
              </h2>
              <span className="text-xs font-mono-tabular font-bold text-red-800 dark:text-red-300">
                {totalScore.answered}/{totalScore.total}
              </span>
            </div>

            {models.map((model, mainIdx) => {
              const s = scores[mainIdx];
              const isFirst = mainIdx === 0;
              const essayDone = (session.essayDrafts[model.essay.id] ?? '').trim().length > 0;

              return (
                <div
                  key={`map-${mainIdx}-${model.essayId}`}
                  className="rounded-xl surface-muted p-3 space-y-2.5 border border-red-800/25"
                >
                  <button
                    onClick={() => scrollToElement(`exam-main-${mainIdx + 1}`)}
                    className="w-full flex items-center justify-between gap-2 text-right cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-red-800 dark:text-red-300">
                        {isFirst ? 'السؤال الأول' : 'السؤال الثاني'} · {model.essayId}
                      </div>
                      <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300 truncate">
                        م{model.lecture}: {model.meta.shortTitle.ar}
                      </div>
                    </div>
                    <span className="text-[11px] font-mono-tabular font-bold text-slate-500 shrink-0">
                      {revealAll ? `${s.percent}%` : `${s.answered}/${s.total}`}
                    </span>
                  </button>

                  {/* MCQ Map Row */}
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold text-slate-400">MCQ</div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {model.mcqs.map((q, qIdx) => (
                        <button
                          key={q.id}
                          onClick={() => scrollToElement(`exam-q-${mainIdx + 1}-mcq-${qIdx + 1}`)}
                          title={`Q${q.id}`}
                          className={`h-8 rounded-lg border text-xs font-mono-tabular font-bold transition-all cursor-pointer ${statusChipClass(
                            getObjectiveStatus(q),
                          )}`}
                        >
                          {qIdx + 1}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* T/F Map Row */}
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold text-slate-400">True / False</div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {model.tfs.map((q, qIdx) => (
                        <button
                          key={q.id}
                          onClick={() => scrollToElement(`exam-q-${mainIdx + 1}-tf-${qIdx + 1}`)}
                          title={`Q${q.id}`}
                          className={`h-8 rounded-lg border text-xs font-mono-tabular font-bold transition-all cursor-pointer ${statusChipClass(
                            getObjectiveStatus(q),
                          )}`}
                        >
                          {qIdx + 1}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Essay Map Button */}
                  <button
                    onClick={() => scrollToElement(`exam-q-${mainIdx + 1}-essay`)}
                    className={`w-full h-8 rounded-lg border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${statusChipClass(
                      essayDone ? 'written' : 'empty',
                    )}`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>المقالي ({model.essayId})</span>
                  </button>
                </div>
              );
            })}

            {/* Legend */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-800/80 text-[11px] text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-red-900/25 border border-red-800/55 inline-block" />
                <span>مجاب / مكتوب</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-emerald-500/35 border border-emerald-500 inline-block" />
                <span>صحيح</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-red-900/50 border border-red-800 inline-block" />
                <span>خطأ</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-slate-200 dark:bg-slate-800 inline-block" />
                <span>لم يُجب</span>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
