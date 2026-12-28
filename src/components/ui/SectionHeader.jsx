export function SectionHeader({ index, eyebrow, title, subtitle, action, className = '' }) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-4 border-b border-solar-border pb-4 ${className}`}>
      <div className="min-w-0 max-w-2xl">
        {(index || eyebrow) && (
          <div className="mb-1.5 flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em]">
            {index && <span className="text-solar-green">{index}</span>}
            {index && eyebrow && <span className="h-px w-5 bg-solar-border" aria-hidden="true" />}
            {eyebrow && <span className="text-solar-muted">{eyebrow}</span>}
          </div>
        )}
        <h2 className="font-display text-xl font-semibold tracking-tight text-solar-white sm:text-2xl">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1 text-sm leading-relaxed text-solar-muted">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
