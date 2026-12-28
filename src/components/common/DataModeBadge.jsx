import { FlaskConical, Radio } from 'lucide-react';

export function DataModeBadge({ mode, onToggle, compact = false }) {
  const isDemo = mode === 'demo';
  if (!onToggle) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold uppercase tracking-wider ${
          isDemo
            ? 'border-solar-amber/40 bg-solar-amber/15 text-solar-amber'
            : 'border-solar-green/35 bg-solar-green/10 text-solar-green'
        }`}
      >
        {isDemo ? <FlaskConical className="h-3.5 w-3.5" /> : <Radio className="h-3.5 w-3.5" />}
        {isDemo ? 'DEMO' : 'LIVE'}
      </span>
    );
  }

  return (
    <div
      className="inline-flex items-center rounded-xl border border-solar-border bg-solar-bgSecondary p-0.5"
      role="group"
      aria-label="Data source mode"
    >
      <button
        type="button"
        onClick={() => onToggle('live')}
        aria-pressed={!isDemo}
        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
          !isDemo
            ? 'bg-solar-green/15 text-solar-green shadow-inner'
            : 'text-solar-muted hover:text-solar-white'
        }`}
      >
        <Radio className="h-3.5 w-3.5" aria-hidden="true" />
        {!compact && <span>LIVE</span>}
      </button>
      <button
        type="button"
        onClick={() => onToggle('demo')}
        aria-pressed={isDemo}
        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
          isDemo
            ? 'bg-solar-amber/15 text-solar-amber shadow-inner'
            : 'text-solar-muted hover:text-solar-white'
        }`}
      >
        <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
        {!compact && <span>DEMO</span>}
      </button>
    </div>
  );
}
