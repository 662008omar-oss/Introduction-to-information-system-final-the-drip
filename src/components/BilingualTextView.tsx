import { BilingualText, LanguageMode } from '../types';

interface BilingualTextViewProps {
  text: BilingualText;
  lang: LanguageMode;
  enClassName?: string;
  arClassName?: string;
  className?: string;
  inline?: boolean;
}

export function BilingualTextView({
  text,
  lang,
  enClassName = '',
  arClassName = '',
  className = '',
  inline = false,
}: BilingualTextViewProps) {
  if (lang === 'EN') {
    return (
      <span dir="ltr" className={enClassName || className}>
        {text.en}
      </span>
    );
  }
  if (lang === 'AR') {
    return (
      <span dir="rtl" className={`font-arabic ${arClassName || className}`}>
        {text.ar}
      </span>
    );
  }

  if (inline) {
    return (
      <span className={className}>
        <span dir="ltr" className={enClassName}>
          {text.en}
        </span>
        <span className="mx-1.5 opacity-40" aria-hidden="true">
          ·
        </span>
        <span dir="rtl" className={`font-arabic ${arClassName}`}>
          {text.ar}
        </span>
      </span>
    );
  }

  return (
    <div className={`space-y-1 ${className}`}>
      <p dir="ltr" className={`leading-relaxed ${enClassName}`}>
        {text.en}
      </p>
      <p
        dir="rtl"
        className={`font-arabic leading-relaxed text-indigo-700/90 dark:text-cyan-300/90 ${arClassName}`}
      >
        {text.ar}
      </p>
    </div>
  );
}
