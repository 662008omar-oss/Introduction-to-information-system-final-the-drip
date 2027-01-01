import { ExternalLink, X } from 'lucide-react';
import { REFERENCE_PDF_URL } from '../data/questionBankData';

interface PdfReferenceModalProps {
  open: boolean;
  onClose: () => void;
}

export function PdfReferenceModal({ open, onClose }: PdfReferenceModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Reference PDF Viewer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl h-[86vh] rounded-2xl surface-panel-solid shadow-2xl border border-slate-300 dark:border-slate-700 flex flex-col overflow-hidden"
      >
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Information Systems Question Bank — Reference PDF
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              29 pages · Bilingual (EN / AR) · Part 1 Questions &amp; Part 2 Model Answers
            </p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={REFERENCE_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold surface-muted text-slate-700 dark:text-slate-200 hover:border-indigo-400"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open Raw</span>
            </a>
            <button
              onClick={onClose}
              aria-label="Close PDF viewer"
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="flex-1 bg-slate-100 dark:bg-slate-950">
          <iframe
            src={REFERENCE_PDF_URL}
            title="Information Systems Question Bank PDF"
            className="w-full h-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
