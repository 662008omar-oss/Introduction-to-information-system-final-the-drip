interface MasteryRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}

export function MasteryRing({ percent, size = 38, strokeWidth = 3.5, label }: MasteryRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    clamped >= 80 ? '#10B981' : clamped >= 40 ? '#22D3EE' : '#6366F1';

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      title={label || `Mastery: ${clamped}%`}
      aria-label={label || `Mastery ${clamped}%`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-300 dark:text-slate-700/80"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 550ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      <span className="absolute text-[10px] font-bold font-mono-tabular text-slate-900 dark:text-slate-100 leading-none">
        {clamped}%
      </span>
    </div>
  );
}
