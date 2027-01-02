import { useCallback, useEffect, useRef, useState } from 'react';
import { AutoGraderView } from './components/AutoGraderView';
import { CommandPalette } from './components/CommandPalette';
import { ConstellationCanvas } from './components/ConstellationCanvas';
import { DoctorsExamView } from './components/DoctorsExamView';
import { DoctorSolvedPdfView } from './components/DoctorSolvedPdfView';
import { EssayExamView } from './components/EssayExamView';
import { Header } from './components/Header';
import { PdfReferenceModal } from './components/PdfReferenceModal';
import { QuestionBankView } from './components/QuestionBankView';
import { SolvedQAView } from './components/SolvedQAView';
import { SummaryView } from './components/SummaryView';
import { AppTab, PersistedState, QualityMode } from './types';
import { playCelebration, playClick, setAudioMuted } from './utils/audio';
import { fireConfetti } from './utils/confetti';
import {
  createInitialDoctorProgress,
  exportProgressJson,
  loadState,
  saveState,
} from './utils/storage';

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [activeTab, setActiveTab] = useState<AppTab>('bank');
  const [selectedLecture, setSelectedLecture] = useState<number | 'all'>('all');
  const [focusQuestionId, setFocusQuestionId] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [pdfOpen, setPdfOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const confettiRef = useRef<HTMLCanvasElement>(null);

  // Sync theme, RTL direction, Arabic language, and audio state
  useEffect(() => {
    const html = document.documentElement;
    if (state.settings.theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
    html.setAttribute('dir', 'rtl');
    html.setAttribute('lang', 'ar');
    setAudioMuted(!state.settings.sound);
  }, [state.settings]);

  // Persist to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Global Ctrl/Cmd + K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        playClick();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
        setPdfOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  const handleCelebrate = useCallback(() => {
    playCelebration();
    fireConfetti(confettiRef.current, 110);
  }, []);

  const handleTabChange = (tab: AppTab) => {
    playClick();
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCycleQuality = () => {
    playClick();
    const order: QualityMode[] = ['ultra', 'lite', 'off'];
    setState((prev) => {
      const next = order[(order.indexOf(prev.settings.quality) + 1) % order.length];
      const label = next === 'ultra' ? '3D كامل' : next === 'lite' ? '3D خفيف' : 'إيقاف 3D';
      showToast(`جودة الخلفية: ${label}`);
      return { ...prev, settings: { ...prev.settings, quality: next } };
    });
  };

  const handleToggleTheme = () => {
    playClick();
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  };

  const handleToggleSound = () => {
    setState((prev) => {
      const nextSound = !prev.settings.sound;
      setAudioMuted(!nextSound);
      if (nextSound) playClick();
      showToast(nextSound ? 'تم تفعيل المؤثرات الصوتية' : 'تم كتم الصوت');
      return { ...prev, settings: { ...prev.settings, sound: nextSound } };
    });
  };

  const handleExportJson = () => {
    exportProgressJson(state);
    showToast('تم تصدير التقدم كملف JSON');
  };

  const handleResetAll = () => {
    setState((prev) => ({
      ...prev,
      doctor: createInitialDoctorProgress(),
      bank: {
        masteredIds: [],
        weakIds: [],
        bookmarkedIds: [],
        mcqAnswers: {},
        tfAnswers: {},
        revealedIds: [],
      },
    }));
    showToast('تمت إعادة تعيين جميع الإجابات والتقدم');
  };

  return (
    <div dir="rtl" className="min-h-screen relative flex flex-col font-arabic">
      {/* Subtle 3D Background Constellation */}
      <ConstellationCanvas
        quality={state.settings.quality}
        theme={state.settings.theme}
        activeTab={activeTab}
      />

      {/* Confetti Burst Overlay */}
      <canvas
        ref={confettiRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-50"
      />

      {/* Sticky RTL Header with 5 Main Tabs */}
      <Header
        activeTab={activeTab}
        onTabChange={handleTabChange}
        quality={state.settings.quality}
        onCycleQuality={handleCycleQuality}
        theme={state.settings.theme}
        onToggleTheme={handleToggleTheme}
        sound={state.settings.sound}
        onToggleSound={handleToggleSound}
        onOpenPalette={() => {
          playClick();
          setPaletteOpen(true);
        }}
        onResetAll={handleResetAll}
      />

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-[1320px] w-full mx-auto px-3 sm:px-6 pb-20">
        {activeTab === 'bank' && (
          <QuestionBankView
            progress={state.bank}
            selectedLecture={selectedLecture}
            onSelectLecture={setSelectedLecture}
            focusQuestionId={focusQuestionId}
            onClearFocusQuestion={() => setFocusQuestionId(null)}
            onUpdateProgress={(updater) =>
              setState((prev) => ({ ...prev, bank: updater(prev.bank) }))
            }
            onExportJson={handleExportJson}
            onOpenPdf={() => setPdfOpen(true)}
            onCelebrate={handleCelebrate}
          />
        )}

        {activeTab === 'doctor' && (
          <DoctorsExamView
            progress={state.doctor}
            onUpdateProgress={(updater) =>
              setState((prev) => ({ ...prev, doctor: updater(prev.doctor) }))
            }
            onJumpToSolved={() => handleTabChange('solved')}
            onCelebrate={handleCelebrate}
          />
        )}

        {activeTab === 'doctor-pdf' && <DoctorSolvedPdfView />}

        {activeTab === 'solved' && <SolvedQAView />}

        {activeTab === 'summary' && <SummaryView />}

        {activeTab === 'exam' && (
          <EssayExamView
            onCelebrate={handleCelebrate}
            sound={state.settings.sound}
            onToggleSound={handleToggleSound}
          />
        )}

        {activeTab === 'grader' && <AutoGraderView />}
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 border-t border-slate-200/70 dark:border-slate-800/70 py-5">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>منصة مراجعة مادة نظم المعلومات (Information Systems) · المحاضرات 1–9</span>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setPdfOpen(true)}
              className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors cursor-pointer"
            >
              ملف PDF الأصلي (29 صفحة)
            </button>
            <button
              onClick={handleExportJson}
              className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors cursor-pointer"
            >
              تصدير التقدم
            </button>
            <button
              onClick={() => setPaletteOpen(true)}
              className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors font-mono-tabular cursor-pointer"
            >
              Ctrl+K
            </button>
          </div>
        </div>
      </footer>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigateTab={handleTabChange}
        onSelectLecture={setSelectedLecture}
        onJumpToQuestion={(id) => setFocusQuestionId(id)}
        onToggleTheme={handleToggleTheme}
        onCycleQuality={handleCycleQuality}
        theme={state.settings.theme}
        quality={state.settings.quality}
      />

      <PdfReferenceModal open={pdfOpen} onClose={() => setPdfOpen(false)} />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-50 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
