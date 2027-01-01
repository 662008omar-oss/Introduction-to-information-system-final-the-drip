import { useState } from 'react';
import { BookOpen, Lightbulb } from 'lucide-react';
import { LECTURE_SUMMARIES } from '../data/summaryData';
import { playClick } from '../utils/audio';

export function SummaryView() {
  const [selectedLecture, setSelectedLecture] = useState<number | 'all'>('all');

  const visible =
    selectedLecture === 'all'
      ? LECTURE_SUMMARIES
      : LECTURE_SUMMARIES.filter((s) => s.lecture === selectedLecture);

  return (
    <div className="space-y-6 animate-view-enter pt-5">
      {/* Header & Quick Jump */}
      <section className="surface-panel rounded-3xl p-5 sm:p-7 space-y-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <BookOpen className="w-7 h-7 text-indigo-500" />
            <span>ملخصات وجداول المقارنة — المحاضرات 1 إلى 9</span>
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            مراجعة ليلة الامتحان المركزة: أهم التعريفات، الفروقات، الجداول المقارنة، وتنبيهات الأسئلة المتكررة لكل محاضرة.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-200/80 dark:border-slate-800/80">
          <button
            onClick={() => {
              playClick();
              setSelectedLecture('all');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              selectedLecture === 'all'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            كل المحاضرات (9)
          </button>
          {LECTURE_SUMMARIES.map((s) => (
            <button
              key={s.lecture}
              onClick={() => {
                playClick();
                setSelectedLecture(s.lecture);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                selectedLecture === s.lecture
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              م{s.lecture}: {s.titleAr}
            </button>
          ))}
        </div>
      </section>

      {/* Summary Sections */}
      <div className="space-y-5">
        {visible.map((sec) => (
          <article key={sec.lecture} className="surface-panel rounded-2xl p-5 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 dark:border-slate-800/80 pb-3">
              <div>
                <div className="text-xs font-bold font-mono-tabular" style={{ color: sec.accent }}>
                  المحاضرة {sec.lecture}
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {sec.titleAr}
                </h2>
              </div>
              <span dir="ltr" className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {sec.titleEn}
              </span>
            </div>

            {/* Key Points */}
            <ul className="space-y-2 text-sm sm:text-[15px] text-slate-800 dark:text-slate-200 leading-relaxed list-disc pr-5">
              {sec.keyPoints.map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>

            {/* Comparison Table */}
            {sec.table && (
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-right text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-white">
                      {sec.table.headers.map((h) => (
                        <th key={h} className="px-4 py-3 font-extrabold border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sec.table.rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className="border-b last:border-b-0 border-slate-200/70 dark:border-slate-800/70 bg-white/70 dark:bg-slate-950/40 hover:bg-indigo-50/50 dark:hover:bg-indigo-500/5 transition-colors"
                      >
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-4 py-3 align-top leading-relaxed ${
                              cIdx === 0
                                ? 'font-bold text-indigo-700 dark:text-cyan-300 whitespace-nowrap'
                                : 'text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Exam Tips */}
            {sec.examTips.length > 0 && (
              <div className="rounded-xl bg-amber-50/80 dark:bg-amber-500/10 border border-amber-300/60 dark:border-amber-500/30 p-4 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-800 dark:text-amber-300">
                  <Lightbulb className="w-4 h-4" />
                  <span>تنبيهات مهمة للامتحان:</span>
                </div>
                <ul className="space-y-1 text-xs sm:text-sm text-amber-950 dark:text-amber-100 list-disc pr-5">
                  {sec.examTips.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
