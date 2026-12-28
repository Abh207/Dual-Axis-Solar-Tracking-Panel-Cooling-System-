import { Line, LineChart, ResponsiveContainer } from 'recharts';

export function MetricCard({
  label,
  value,
  unit,
  icon: Icon,
  accent = 'green',
  status,
  statusVariant = 'neutral',
  subtext,
  sparkData,
  sparkKey,
  footer,
  className = '',
}) {
  const accentColor = {
    green: 'text-solar-green bg-solar-green/10 border-solar-green/25',
    cyan: 'text-solar-cyan bg-solar-cyan/10 border-solar-cyan/25',
    amber: 'text-solar-amber bg-solar-amber/10 border-solar-amber/25',
    red: 'text-solar-red bg-solar-red/10 border-solar-red/25',
    neutral: 'text-solar-muted bg-solar-elevated border-solar-border',
  }[accent] || 'text-solar-green bg-solar-green/10 border-solar-green/25';

  const strokeColor = {
    green: '#39FF88',
    cyan: '#38D9FF',
    amber: '#FFB020',
    red: '#FF4D5D',
    neutral: '#9CA8A0',
  }[accent] || '#39FF88';

  const statusClasses = {
    green: 'text-solar-green',
    cyan: 'text-solar-cyan',
    amber: 'text-solar-amber',
    red: 'text-solar-red',
    neutral: 'text-solar-muted',
  }[statusVariant] || 'text-solar-muted';

  return (
    <div
      className={`panel group flex flex-col justify-between p-4 transition-colors duration-200 hover:border-solar-green/35 sm:p-5 ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-solar-muted">
            {label}
          </p>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-display text-2xl font-bold tracking-tight text-solar-white tabular-nums sm:text-3xl">
              {value ?? '—'}
            </span>
            {unit && value !== null && value !== undefined && value !== '—' && (
              <span className="text-sm font-medium text-solar-muted">{unit}</span>
            )}
          </div>
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${accentColor}`}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        )}
      </div>

      {sparkData && sparkData.length > 1 && sparkKey && (
        <div className="mt-3 h-10 w-full opacity-85">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sparkData}>
              <Line
                type="monotone"
                dataKey={sparkKey}
                stroke={strokeColor}
                strokeWidth={1.75}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {(status || subtext || footer) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-solar-border/60 pt-2.5 text-xs">
          <div className="min-w-0">
            {status && <span className={`font-medium ${statusClasses}`}>{status}</span>}
            {subtext && <p className="mt-0.5 text-solar-muted">{subtext}</p>}
          </div>
          {footer}
        </div>
      )}
    </div>
  );
}
