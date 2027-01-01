import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CommandPalette } from './components/CommandPalette';
import { ConstellationCanvas } from './components/ConstellationCanvas';
import { calculateDoctorMastery, DoctorsExamView } from './components/DoctorsExamView';
import { Header } from './components/Header';
import { PdfReferenceModal } from './components/PdfReferenceModal';
import { QuestionBankView } from './components/QuestionBankView';
import { ALL_BANK_QUESTIONS } from './data/questionBankData';
import { AppTab, LanguageMode, PersistedState, QualityMode } from './types';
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
  const [activeTab, setActiveTab] = useState<AppTab>('doctor');
  const [selectedLecture, setSelectedLecture] = useState<number | 'all'>('all');
  const [focusQuestionId, setFocusQuestionId] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [pdfOpen, setPdfOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const confettiRef = useRef<HTMLCanvasElement>(null);

  // Sync theme, dir, lang, and audio mute flag
  useEffect(() => {
    const html = document.documentElement;
    if (state.settings.theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
    html.setAttribute('dir', state.settings.lang === 'AR' ? 'rtl' : 'ltr');
    html.setAttribute('lang', state.settings.lang === 'AR' ? 'ar' : 'en');
    setAudioMuted(!state.settings.sound);
  }, [state.settings]);

  // Persist to localStorage whenever state changes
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
      showToast(`3D Graphics: ${next.toUpperCase()}`);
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
      showToast(nextSound ? 'Sound effects enabled' : 'Sound effects muted');
      return { ...prev, settings: { ...prev.settings, sound: nextSound } };
    });
  };

  const handleLangChange = (lang: LanguageMode) => {
    playClick();
    setState((prev) => ({ ...prev, settings: { ...prev.settings, lang } }));
  };

  const handleCycleLang = () => {
    const order: LanguageMode[] = ['BOTH', 'EN', 'AR'];
    handleLangChange(order[(order.indexOf(state.settings.lang) + 1) % order.length]);
  };

  const handleExportJson = () => {
    exportProgressJson(state);
    showToast('Progress exported as JSON');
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
    showToast('All study progress reset');
  };

  // Combined overall mastery for header ring
  const overallMasteryPercent = useMemo(() => {
    const docStats = calculateDoctorMastery(state.doctor);
    const bankDone = state.bank.masteredIds.length;
    const total = docStats.total + ALL_BANK_QUESTIONS.length;
    return Math.round(((docStats.completed + bankDone) / Math.max(1, total)) * 100);
  }, [state.doctor, state.bank.masteredIds.length]);

  return (
    <div className="min-h-screen relative flex flex-col">
      {/* Real WebGL 3D Information Systems Architecture Constellation */}
      <ConstellationCanvas
        quality={state.settings.quality}
        theme={state.settings.theme}
        activeTab={activeTab}
      />

      {/* Confetti Burst Canvas Overlay */}
      <canvas
        ref={confettiRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-50"
      />

      {/* Sticky Spatial Header */}
      <Header
        activeTab={activeTab}
        onTabChange={handleTabChange}
        lang={state.settings.lang}
        onLangChange={handleLangChange}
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
        masteryPercent={overallMasteryPercent}
      />

      {/* Main Content Workspace */}
      <main className="relative z-10 flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 pb-20">
        {activeTab === 'doctor' ? (
          <DoctorsExamView
            lang={state.settings.lang}
            progress={state.doctor}
            onUpdateProgress={(updater) =>
              setState((prev) => ({ ...prev, doctor: updater(prev.doctor) }))
            }
            onJumpToBank={() => handleTabChange('bank')}
            onCelebrate={handleCelebrate}
          />
        ) : (
          <QuestionBankView
            lang={state.settings.lang}
            progress={state.bank}
            selectedLecture={selectedLecture}
            onSelectLecture={setSelectedLecture}
            focusQuestionId={focusQuestionId}
            onClearFocusQuestion={() => setFocusQuestionId(null)}
            onUpdateProgress={(updater) =>
              setState((prev) => ({ ...prev, bank: updater(prev.bank) }))
            }
            onExportJson={handleExportJson}
            onResetAll={handleResetAll}
            onOpenPdf={() => setPdfOpen(true)}
            onCelebrate={handleCelebrate}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 border-t border-slate-200/70 dark:border-slate-800/70 py-6">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>
            Information Systems Exam Command Center · <span className="font-arabic">نظم المعلومات</span>
          </span>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setPdfOpen(true)}
              className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors cursor-pointer"
            >
              Source PDF (29 pages)
            </button>
            <button
              onClick={handleExportJson}
              className="hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors cursor-pointer"
            >
              Export Progress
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

      {/* Global Command Palette */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigateTab={handleTabChange}
        onSelectLecture={setSelectedLecture}
        onJumpToQuestion={(id) => setFocusQuestionId(id)}
        onToggleTheme={handleToggleTheme}
        onCycleQuality={handleCycleQuality}
        onCycleLang={handleCycleLang}
        theme={state.settings.theme}
        quality={state.settings.quality}
        lang={state.settings.lang}
      />

      {/* In-App Reference PDF Modal */}
      <PdfReferenceModal open={pdfOpen} onClose={() => setPdfOpen(false)} />

      {/* Subtle Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
