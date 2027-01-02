import { useState } from 'react';
import {
  Box,
  Moon,
  RotateCcw,
  Search,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AppTab, QualityMode, ThemeMode } from '../types';

interface HeaderProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  quality: QualityMode;
  onCycleQuality: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  sound: boolean;
  onToggleSound: () => void;
  onOpenPalette: () => void;
  onResetAll: () => void;
}

const TABS: { id: AppTab; label: string }[] = [
  { id: 'bank', label: 'بنك الأسئلة' },
  { id: 'doctor', label: 'أسئلة الدكتور' },
  { id: 'doctor-pdf', label: 'PDF الدكتور' },
  { id: 'solved', label: 'المجابة' },
  { id: 'summary', label: 'الملخص' },
  { id: 'exam', label: 'الامتحان' },
  { id: 'grader', label: 'المصحح' },
];

export function Header({
  activeTab,
  onTabChange,
  quality,
  onCycleQuality,
  theme,
  onToggleTheme,
  sound,
  onToggleSound,
  onOpenPalette,
  onResetAll,
}: HeaderProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const qualityLabel =
    quality === 'ultra' ? '3D كامل' : quality === 'lite' ? '3D خفيف' : '3D إيقاف';

  const isExamTab = activeTab === 'exam';

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-white/95 dark:bg-[#060913]/95 transition-colors ${
        isExamTab
          ? 'border-red-900/45 dark:border-red-800/60 shadow-[0_4px_24px_-12px_rgba(127,29,29,0.55)]'
          : 'border-slate-200/80 dark:border-slate-800/80'
      }`}
    >
      <div className="max-w-[1320px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Title */}
        <button
          onClick={() => onTabChange('bank')}
          className="flex items-center gap-2 shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg cursor-pointer"
        >
          <span
            className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-xs shadow-sm font-mono-tabular transition-colors ${
              isExamTab
                ? 'bg-gradient-to-br from-red-800 to-red-950 shadow-red-950/50'
                : 'bg-gradient-to-br from-indigo-500 to-cyan-500'
            }`}
          >
            IS
          </span>
          <span className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-100 hidden sm:inline">
            نظم المعلومات <span className="opacity-40 mx-1">|</span>
            <span
              className={`font-mono-tabular text-xs font-semibold ${
                isExamTab ? 'text-red-800 dark:text-red-300' : 'text-indigo-600 dark:text-cyan-400'
              }`}
            >
              IS
            </span>
          </span>
        </button>

        {/* 7 Main Tabs */}
        <nav
          aria-label="الأقسام الرئيسية"
          className="hidden md:flex items-center gap-0.5 lg:gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shrink-0"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const activeClass =
              tab.id === 'exam'
                ? 'bg-red-800 text-white shadow-sm shadow-red-950/50 ring-1 ring-red-700/60'
                : 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/25';
            const inactiveClass =
              tab.id === 'exam'
                ? 'text-red-800 dark:text-red-300 hover:text-red-900 dark:hover:text-red-200'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white';
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`px-2 lg:px-3 py-1.5 rounded-lg text-xs lg:text-[13px] font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive ? activeClass : inactiveClass
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Utility Action Buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={onOpenPalette}
            title="بحث سريع (Ctrl+K)"
            aria-label="بحث سريع"
            className="inline-flex items-center gap-1.5 px-2.5 h-9 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span className="hidden xl:inline">بحث</span>
          </button>

          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              title="إعادة تعيين التقدم"
              aria-label="إعادة تعيين التقدم"
              className="inline-flex items-center gap-1.5 px-2.5 h-9 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-rose-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">إعادة</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-2.5 h-9 rounded-lg bg-rose-600 text-white text-xs font-bold whitespace-nowrap shrink-0">
              <span>تأكيد؟</span>
              <button
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                }}
                className="underline cursor-pointer"
              >
                نعم
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="opacity-80 hover:opacity-100 cursor-pointer"
              >
                لا
              </button>
            </div>
          )}

          <button
            onClick={onCycleQuality}
            title="جودة الرسومات ثلاثية الأبعاد (كامل / خفيف / إيقاف)"
            aria-label={`جودة 3D: ${qualityLabel}`}
            className={`inline-flex items-center gap-1 px-2.5 h-9 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              quality === 'off'
                ? 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                : 'text-indigo-700 dark:text-cyan-300 bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/30'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">{qualityLabel}</span>
          </button>

          <button
            onClick={onToggleSound}
            title={sound ? 'كتم الصوت' : 'تفعيل الصوت'}
            aria-label={sound ? 'كتم الصوت' : 'تفعيل الصوت'}
            className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 transition-colors cursor-pointer"
          >
            {sound ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-60" />}
          </button>

          <button
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
            aria-label="تبديل المظهر"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile 7-Tab Bar */}
      <div className="md:hidden border-t border-slate-200/70 dark:border-slate-800/70 px-2 py-1.5 flex items-center gap-1 overflow-x-auto bg-white/95 dark:bg-[#060913]/95">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`shrink-0 px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                isActive
                  ? tab.id === 'exam'
                    ? 'bg-red-800 text-white shadow-sm shadow-red-950/45'
                    : 'bg-indigo-600 text-white'
                  : tab.id === 'exam'
                    ? 'text-red-800 dark:text-red-300'
                    : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
