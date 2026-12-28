export function StatusStrip({ items = [], actions, className = '' }) {
  return (
    <div
      className={`flex flex-col gap-3 border-y border-solar-border bg-solar-bgSecondary/80 px-4 py-3 sm:px-5 lg:flex-row lg:items-center lg:justify-between ${className}`}
    >
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-2 text-xs">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-solar-muted">
              {item.label}
            </span>
            <span className="text-solar-white">{item.value}</span>
          </div>
        ))}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
