import {
  Box,
  Moon,
  Search,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AppTab, LanguageMode, QualityMode, ThemeMode } from '../types';
import { MasteryRing } from './MasteryRing';

interface HeaderProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  lang: LanguageMode;
  onLangChange: (lang: LanguageMode) => void;
  quality: QualityMode;
  onCycleQuality: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  sound: boolean;
  onToggleSound: () => void;
  onOpenPalette: () => void;
  masteryPercent: number;
}

export function Header({
  activeTab,
  onTabChange,
  lang,
  onLangChange,
  quality,
  onCycleQuality,
  theme,
  onToggleTheme,
  sound,
  onToggleSound,
  onOpenPalette,
  masteryPercent,
}: HeaderProps) {
  const cycleLang = () => {
    const order: LanguageMode[] = ['BOTH', 'EN', 'AR'];
    onLangChange(order[(order.indexOf(lang) + 1) % order.length]);
  };

  const langLabel = lang === 'BOTH' ? 'EN+AR' : lang;
  const qualityLabel = quality === 'ultra' ? '3D Ultra' : quality === 'lite' ? '3D Lite' : '3D Off';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/95 dark:bg-[#060913]/95 transition-colors">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand Wordmark */}
        <button
          onClick={() => onTabChange('doctor')}
          className="flex items-center gap-2.5 shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
        >
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white font-bold text-sm shadow-sm">
            IS
          </span>
          <span className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-slate-100 hidden sm:inline">
            {lang === 'AR' ? 'نظم المعلومات' : 'Information Systems'}
          </span>
        </button>

        {/* Primary Mode Switcher (Strictly Ordered: Doctor's Exam first, Question Bank second) */}
        <nav
          aria-label="Primary Workspace"
          className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shrink-0"
        >
          <button
            onClick={() => onTabChange('doctor')}
            className={`px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'doctor'
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="font-arabic">أسئلة الدكتور</span>
            <span className="hidden md:inline opacity-80">|</span>
            <span className="hidden md:inline">Doctor&apos;s Exam</span>
          </button>

          <button
            onClick={() => onTabChange('bank')}
            className={`px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'bank'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="font-arabic">بنك الأسئلة</span>
            <span className="hidden md:inline opacity-70">|</span>
            <span className="hidden md:inline">Question Bank</span>
          </button>
        </nav>

        {/* Compact Utility Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={onOpenPalette}
            title="Command Palette (Ctrl+K)"
            aria-label="Open Command Palette"
            className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="font-mono-tabular text-[11px] opacity-80">Ctrl+K</span>
          </button>

          <button
            onClick={onOpenPalette}
            aria-label="Search"
            className="inline-flex lg:hidden items-center justify-center w-9 h-9 rounded-lg text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            onClick={cycleLang}
            title="Switch Language Display (EN+AR / EN / AR)"
            aria-label={`Language mode: ${langLabel}`}
            className="px-2.5 py-1.5 h-9 rounded-lg text-xs font-bold font-mono-tabular text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {langLabel}
          </button>

          <button
            onClick={onCycleQuality}
            title="Toggle 3D Graphics Quality (Ultra / Lite / Off)"
            aria-label={`3D Quality: ${qualityLabel}`}
            className={`hidden sm:inline-flex items-center gap-1 px-2.5 h-9 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              quality === 'off'
                ? 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                : 'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/30'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">{qualityLabel}</span>
          </button>

          <button
            onClick={onToggleSound}
            title={sound ? 'Mute Sound Effects' : 'Enable Sound Effects'}
            aria-label={sound ? 'Mute sound' : 'Unmute sound'}
            className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 transition-colors cursor-pointer"
          >
            {sound ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-60" />}
          </button>

          <button
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to Daylight Mode' : 'Switch to Dark Mode'}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
          </button>

          <div className="hidden md:flex items-center pl-1">
            <MasteryRing percent={masteryPercent} size={36} label={`Overall Mastery: ${masteryPercent}%`} />
          </div>
        </div>
      </div>
    </header>
  );
}
