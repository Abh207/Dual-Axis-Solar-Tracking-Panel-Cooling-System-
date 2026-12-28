import { AlertTriangle, CheckCircle2, Info, WifiOff, XCircle } from 'lucide-react';

const TONE = {
  info: {
    border: 'border-l-solar-cyan border-solar-border/80 bg-solar-cyan/[0.04]',
    iconColor: 'text-solar-cyan',
    icon: Info,
  },
  warn: {
    border: 'border-l-solar-amber border-solar-border/80 bg-solar-amber/[0.04]',
    iconColor: 'text-solar-amber',
    icon: AlertTriangle,
  },
  error: {
    border: 'border-l-solar-red border-solar-border/80 bg-solar-red/[0.05]',
    iconColor: 'text-solar-red',
    icon: XCircle,
  },
  success: {
    border: 'border-l-solar-green border-solar-border/80 bg-solar-green/[0.04]',
    iconColor: 'text-solar-green',
    icon: CheckCircle2,
  },
  disconnected: {
    border: 'border-l-solar-muted border-solar-border/80 bg-solar-card',
    iconColor: 'text-solar-muted',
    icon: WifiOff,
  },
};

export function InfoPanel({ tone = 'info', title, children, action, className = '' }) {
  const cfg = TONE[tone] || TONE.info;
  const Icon = cfg.icon;

  return (
    <div
      role={tone === 'error' || tone === 'warn' ? 'alert' : 'note'}
      className={`flex flex-col gap-3 rounded-r-md border border-l-[3px] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between ${cfg.border} ${className}`}
    >
      <div className="flex items-start gap-3">
        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${cfg.iconColor}`} aria-hidden="true" />
        <div className="min-w-0 text-xs leading-relaxed text-solar-muted">
          {title && <p className="font-semibold text-solar-white">{title}</p>}
          <div className={title ? 'mt-0.5' : ''}>{children}</div>
        </div>
      </div>
      {action && <div className="shrink-0 flex flex-wrap gap-2">{action}</div>}
    </div>
  );
}
