import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Box, Moon, Search, Sun, X } from 'lucide-react';
import { DOCTOR_DEFINITIONS } from '../data/doctorExamData';
import { ALL_BANK_QUESTIONS, LECTURES_META } from '../data/questionBankData';
import { AppTab, QualityMode, ThemeMode } from '../types';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigateTab: (tab: AppTab) => void;
  onSelectLecture: (lecture: number | 'all') => void;
  onJumpToQuestion: (id: string) => void;
  onToggleTheme: () => void;
  onCycleQuality: () => void;
  theme: ThemeMode;
  quality: QualityMode;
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
  theme,
  quality,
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
        id: 'nav-bank',
        group: 'التنقل السريع',
        title: 'بنك الأسئلة (المحاضرات 1–9)',
        subtitle: 'قاعة الامتحان، التدريب الفوري، خريطة الأسئلة، وبطاقات 3D',
        action: () => {
          onNavigateTab('bank');
          onSelectLecture('all');
          onClose();
        },
      },
      {
        id: 'nav-doctor',
        group: 'التنقل السريع',
        title: 'أسئلة الدكتور',
        subtitle: 'التعريفات، الاختيار، أكمل، صح/خطأ مع التصحيح، ومسألة المتجر',
        action: () => {
          onNavigateTab('doctor');
          onClose();
        },
      },
      {
        id: 'nav-doctor-pdf',
        group: 'التنقل السريع',
        title: 'PDF الدكتور (مجاب بالأخضر ✓)',
        subtitle: 'نفس ملف PDF المرفق بالكامل (9 محاضرات / 98 سؤالاً) والإجابات محددة بالأخضر',
        action: () => {
          onNavigateTab('doctor-pdf');
          onClose();
        },
      },
      {
        id: 'nav-solved',
        group: 'التنقل السريع',
        title: 'الأسئلة المجابة (سؤال + إجابة جاهزة)',
        subtitle: 'مراجعة مباشرة لكل الأسئلة مع الإجابة النموذجية وزر النسخ',
        action: () => {
          onNavigateTab('solved');
          onClose();
        },
      },
      {
        id: 'nav-summary',
        group: 'التنقل السريع',
        title: 'الملخص وجداول المقارنة',
        subtitle: 'ملخصات مركزة للمحاضرات 1 إلى 9',
        action: () => {
          onNavigateTab('summary');
          onClose();
        },
      },
      {
        id: 'nav-exam',
        group: 'التنقل السريع',
        title: 'الامتحان (نماذج الأسئلة المقالية المجمّعة)',
        subtitle: 'سؤالان رئيسيان في كل جلسة من النماذج الـ 9 (MCQ + صح/خطأ + مقالي)',
        action: () => {
          onNavigateTab('exam');
          onClose();
        },
      },
      {
        id: 'nav-grader',
        group: 'التنقل السريع',
        title: 'المصحح الآلي للامتحانات',
        subtitle: 'تصحيح صارم للموضوعي وتقييم ذكي للمقالي مقارنةً بإجابة النموذج',
        action: () => {
          onNavigateTab('grader');
          onClose();
        },
      },
      {
        id: 'pref-theme',
        group: 'الإعدادات',
        title: theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن',
        subtitle: 'تغيير ألوان الواجهة',
        action: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: 'pref-3d',
        group: 'الإعدادات',
        title: `تغيير جودة الخلفية ثلاثية الأبعاد (الحالي: ${quality === 'ultra' ? 'كامل' : quality === 'lite' ? 'خفيف' : 'إيقاف'})`,
        subtitle: '3D كامل / خفيف / إيقاف',
        action: () => {
          onCycleQuality();
          onClose();
        },
      },
    ];

    LECTURES_META.forEach((l) => {
      list.push({
        id: `lec-${l.number}`,
        group: 'المحاضرات',
        title: `المحاضرة ${l.number}: ${l.title.ar}`,
        subtitle: l.title.en,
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
        group: 'تعريفات الدكتور',
        title: `تعريف: ${d.term.ar}`,
        subtitle: d.term.en,
        action: () => {
          onNavigateTab('doctor');
          onClose();
          window.setTimeout(() => {
            document.getElementById('doc-a')?.scrollIntoView({ behavior: 'smooth' });
          }, 120);
        },
      });
    });

    if (q.length >= 2) {
      ALL_BANK_QUESTIONS.forEach((item) => {
        const hay = `${item.id} ${item.prompt.ar} ${item.prompt.en}`.toLowerCase();
        if (hay.includes(q)) {
          list.push({
            id: `bq-${item.id}`,
            group: 'نتائج بنك الأسئلة',
            title: `س${item.id}: ${item.prompt.ar}`,
            subtitle: `محاضرة ${item.lecture} · ${item.prompt.en}`,
            action: () => {
              onNavigateTab('bank');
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
  }, [query, theme, quality, onNavigateTab, onSelectLecture, onJumpToQuestion, onToggleTheme, onCycleQuality, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-black/60"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="بحث سريع"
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
            placeholder="ابحث عن محاضرة، سؤال، مصطلح، أو قسم..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            onClick={onClose}
            aria-label="إغلاق البحث"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2 space-y-1">
          {items.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">
              لا توجد نتائج مطابقة لـ &ldquo;{query}&rdquo;
            </div>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                onClick={item.action}
                className="w-full text-right px-3 py-2.5 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-500/15 transition-colors flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-[11px] text-slate-400 font-semibold">{item.group}</div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {item.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {item.subtitle}
                  </div>
                </div>
                <ArrowLeft className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              {theme === 'dark' ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
              {theme === 'dark' ? 'داكن' : 'فاتح'}
            </span>
            <span className="inline-flex items-center gap-1">
              <Box className="w-3 h-3" />
              {quality === 'ultra' ? '3D كامل' : quality === 'lite' ? '3D خفيف' : '3D إيقاف'}
            </span>
          </div>
          <span>Esc للإغلاق · Enter للاختيار</span>
        </div>
      </div>
    </div>
  );
}
