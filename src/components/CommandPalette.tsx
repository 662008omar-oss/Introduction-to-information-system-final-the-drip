import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Box,
  Languages,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { DOCTOR_DEFINITIONS } from '../data/doctorExamData';
import { ALL_BANK_QUESTIONS, LECTURES_META } from '../data/questionBankData';
import { AppTab, LanguageMode, QualityMode, ThemeMode } from '../types';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigateTab: (tab: AppTab) => void;
  onSelectLecture: (lecture: number | 'all') => void;
  onJumpToQuestion: (id: string) => void;
  onToggleTheme: () => void;
  onCycleQuality: () => void;
  onCycleLang: () => void;
  theme: ThemeMode;
  quality: QualityMode;
  lang: LanguageMode;
}

interface PaletteItem {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  action: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onNavigateTab,
  onSelectLecture,
  onJumpToQuestion,
  onToggleTheme,
  onCycleQuality,
  onCycleLang,
  theme,
  quality,
  lang,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();
    const list: PaletteItem[] = [
      {
        id: 'act-doctor',
        group: 'Quick Navigation',
        title: "Doctor's Exam Questions — أسئلة الدكتور",
        subtitle: 'Priority exam set (sections a–e)',
        action: () => {
          onNavigateTab('doctor');
          onClose();
        },
      },
      {
        id: 'act-bank',
        group: 'Quick Navigation',
        title: 'Question Bank (Lectures 1–9) — بنك الأسئلة',
        subtitle: 'Browse all 98 questions & model answers',
        action: () => {
          onNavigateTab('bank');
          onSelectLecture('all');
          onClose();
        },
      },
      {
        id: 'act-theme',
        group: 'Preferences',
        title: theme === 'dark' ? 'Switch to Daylight Mode' : 'Switch to Dark Mode',
        subtitle: 'Toggle visual theme',
        action: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: 'act-quality',
        group: 'Preferences',
        title: `Cycle 3D Graphics Quality (Current: ${quality})`,
        subtitle: 'Ultra / Lite / Off',
        action: () => {
          onCycleQuality();
          onClose();
        },
      },
      {
        id: 'act-lang',
        group: 'Preferences',
        title: `Switch Language Mode (Current: ${lang})`,
        subtitle: 'EN+AR / EN / AR',
        action: () => {
          onCycleLang();
          onClose();
        },
      },
    ];

    LECTURES_META.forEach((l) => {
      list.push({
        id: `lec-${l.number}`,
        group: 'Lectures',
        title: `Lecture ${l.number}: ${l.title.en}`,
        subtitle: l.title.ar,
        action: () => {
          onNavigateTab('bank');
          onSelectLecture(l.number);
          onClose();
        },
      });
    });

    DOCTOR_DEFINITIONS.forEach((d) => {
      list.push({
        id: `def-${d.id}`,
        group: "Doctor's Definitions",
        title: `Define: ${d.term.en}`,
        subtitle: d.term.ar,
        action: () => {
          onNavigateTab('doctor');
          onClose();
          window.setTimeout(() => {
            document.getElementById('sec-a')?.scrollIntoView({ behavior: 'smooth' });
          }, 120);
        },
      });
    });

    if (q.length >= 2) {
      ALL_BANK_QUESTIONS.forEach((item) => {
        const hay = `${item.id} ${item.prompt.en} ${item.prompt.ar}`.toLowerCase();
        if (hay.includes(q)) {
          list.push({
            id: `bq-${item.id}`,
            group: 'Question Bank Matches',
            title: `Q${item.id}: ${item.prompt.en}`,
            subtitle: `Lecture ${item.lecture} · ${item.prompt.ar}`,
            action: () => {
              onNavigateTab('bank');
              onSelectLecture('all');
              onJumpToQuestion(item.id);
              onClose();
            },
          });
        }
      });
    }

    if (!q) return list.slice(0, 14);
    return list
      .filter((it) => `${it.title} ${it.subtitle} ${it.group}`.toLowerCase().includes(q))
      .slice(0, 18);
  }, [query, theme, quality, lang, onNavigateTab, onSelectLecture, onJumpToQuestion, onToggleTheme, onCycleQuality, onCycleLang, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-black/60"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl surface-panel-solid shadow-2xl overflow-hidden border border-slate-300 dark:border-slate-700"
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'Enter' && items[0]) items[0].action();
            }}
            placeholder="Search lectures, questions, terms, or actions..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            onClick={onClose}
            aria-label="Close search"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2 space-y-1">
          {items.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">
              No matches found for &ldquo;{query}&rdquo;
            </div>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                onClick={item.action}
                className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-500/15 transition-colors flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-xs text-slate-400 font-medium">{item.group}</div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {item.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate font-arabic">
                    {item.subtitle}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              {theme === 'dark' ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
              {theme}
            </span>
            <span className="inline-flex items-center gap-1">
              <Box className="w-3 h-3" /> {quality}
            </span>
            <span className="inline-flex items-center gap-1">
              <Languages className="w-3 h-3" /> {lang}
            </span>
          </div>
          <span>Esc to close · Enter to select</span>
        </div>
      </div>
    </div>
  );
}
