import { Line, LineChart, ResponsiveContainer } from 'recharts';
import { InfoTooltip } from '../common/InfoTooltip';

export function MetricCard({
  label,
  value,
  unit,
  icon: Icon,
  accent = 'green',
  status,
  statusVariant = 'neutral',
  subtext,
  tooltip,
  motif,
  sparkData,
  sparkKey,
  footer,
  prominent = false,
  className = '',
}) {
  const accentRule = {
    green: 'bg-solar-green',
    deepGreen: 'bg-solar-greenDark',
    cyan: 'bg-solar-cyan',
    amber: 'bg-solar-amber',
    red: 'bg-solar-red',
    neutral: 'bg-solar-border',
  }[accent] || 'bg-solar-border';

  const iconColor = {
    green: 'text-solar-green',
    deepGreen: 'text-solar-greenDark',
    cyan: 'text-solar-cyan',
    amber: 'text-solar-amber',
    red: 'text-solar-red',
    neutral: 'text-solar-muted',
  }[accent] || 'text-solar-muted';

  const strokeColor = {
    green: '#39FF88',
    deepGreen: '#00C875',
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
      className={`group relative flex flex-col justify-between overflow-hidden rounded-lg border transition-colors duration-200 ${
        prominent
          ? 'border-solar-green/35 bg-solar-elevated/90'
          : 'border-solar-border bg-solar-card hover:border-solar-border/90'
      } p-4 sm:p-5 ${className}`}
    >
      {/* Top 2px precision accent rule */}
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-[2px] ${accentRule}`}
      />

      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            {Icon && (
              <Icon className={`h-3.5 w-3.5 shrink-0 ${iconColor}`} aria-hidden="true" />
            )}
            <p className="truncate font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-solar-muted">
              {label}
            </p>
            {tooltip && <InfoTooltip text={tooltip} label={`About ${label}`} />}
          </div>
          {status && (
            <span className={`shrink-0 text-[10px] font-medium ${statusClasses}`}>
              {status}
            </span>
          )}
        </div>

        <div className="mt-3 flex items-baseline gap-1.5">
          <span
            className={`font-display font-semibold tracking-tight text-solar-white tabular-nums ${
              prominent ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'
            }`}
          >
            {value ?? '—'}
          </span>
          {unit && value !== null && value !== undefined && value !== '—' && (
            <span className="font-mono text-xs font-medium text-solar-muted">{unit}</span>
          )}
        </div>
      </div>

      {/* Domain motif OR real sparkline (never fabricated) */}
      {(sparkData && sparkData.length > 1 && sparkKey) ? (
        <div className="mt-3 h-9 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sparkData}>
              <Line
                type="monotone"
                dataKey={sparkKey}
                stroke={strokeColor}
                strokeWidth={1.6}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : motif ? (
        <div className="mt-3.5">{motif}</div>
      ) : null}

      {(subtext || footer) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-solar-border/65 pt-2.5 text-[11px]">
          {subtext && <p className="min-w-0 text-solar-muted">{subtext}</p>}
          {footer}
        </div>
      )}
    </div>
  );
}
