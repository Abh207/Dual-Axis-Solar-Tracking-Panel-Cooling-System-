export function SensorPanel({
  name,
  pin,
  value,
  unit,
  state = 'inactive', // 'valid' | 'warn' | 'error' | 'inactive'
  stateLabel,
  updatedAt,
  children,
  className = '',
}) {
  const dotColor = {
    valid: 'bg-solar-green',
    warn: 'bg-solar-amber',
    error: 'bg-solar-red',
    inactive: 'bg-solar-muted/45',
  }[state] || 'bg-solar-muted/45';

  const labelColor = {
    valid: 'text-solar-green',
    warn: 'text-solar-amber',
    error: 'text-solar-red',
    inactive: 'text-solar-muted',
  }[state] || 'text-solar-muted';

  return (
    <div
      className={`rounded-md border border-solar-border bg-solar-bgSecondary p-3.5 transition-colors hover:border-solar-border/90 ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate font-mono text-[10px] uppercase tracking-[0.12em] text-solar-muted">
          {name}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 text-[10px] font-medium">
          <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} aria-hidden="true" />
          <span className={labelColor}>
            {stateLabel || (state === 'valid' ? 'OK' : state === 'error' ? 'Fault' : state === 'warn' ? 'Check' : 'Offline')}
          </span>
        </span>
      </div>

      <div className="mt-2 flex items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-1">
          <span className="font-mono text-xl font-semibold tracking-tight text-solar-white tabular-nums">
            {value ?? '—'}
          </span>
          {unit && value !== null && value !== undefined && value !== '—' && (
            <span className="font-mono text-xs text-solar-muted">{unit}</span>
          )}
        </div>
        {pin && (
          <span className="font-mono text-[10px] text-solar-cyan/90">{pin}</span>
        )}
      </div>

      {children && <div className="mt-2.5">{children}</div>}

      {updatedAt && (
        <p className="mt-2 border-t border-solar-border/60 pt-1.5 font-mono text-[10px] text-solar-muted">
          {updatedAt}
        </p>
      )}
    </div>
  );
}
