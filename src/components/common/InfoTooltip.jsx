import { useState } from 'react';
import { HelpCircle } from 'lucide-react';

export function InfoTooltip({ text, label = 'More information' }) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        aria-label={label}
        className="inline-flex h-4 w-4 items-center justify-center rounded-full text-solar-muted/80 transition hover:text-solar-green focus-visible:text-solar-green"
      >
        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 z-30 mb-2 w-56 -translate-x-1/2 rounded-lg border border-solar-border bg-solar-elevated px-3 py-2 text-[11px] font-normal normal-case leading-relaxed tracking-normal text-solar-white shadow-card"
        >
          {text}
        </span>
      )}
    </span>
  );
}
