import {
  Activity,
  AlertTriangle,
  Compass,
  Cpu,
  Droplets,
  Fan,
  Sun,
  Thermometer,
  ToggleRight,
  Zap,
} from 'lucide-react';
import { StatusPill } from '../common/StatusPill';

const ICON_MAP = {
  Cpu,
  Sun,
  Thermometer,
  Activity,
  Zap,
  Compass,
  ToggleRight,
  Droplets,
  Fan,
};

const STATUS_VARIANT = {
  implemented: 'green',
  partial: 'amber',
  planned: 'cyan',
};

export function DeviceComponentCard({ component }) {
  const Icon = ICON_MAP[component.icon] || Cpu;
  const variant = STATUS_VARIANT[component.status] || 'neutral';

  return (
    <article className="panel flex h-full flex-col justify-between p-5 transition-colors hover:border-solar-green/40">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-solar-green/25 bg-solar-green/10 text-solar-green">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
          <StatusPill variant={variant}>{component.statusLabel}</StatusPill>
        </div>

        <h3 className="mt-4 font-display text-lg font-semibold text-solar-white">
          {component.name}
        </h3>
        <p className="mt-0.5 font-mono text-xs text-solar-cyan">{component.pins}</p>

        <div className="mt-4 space-y-3 text-sm leading-relaxed">
          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-solar-muted">
              Role
            </h4>
            <p className="mt-0.5 text-solar-white/90">{component.role}</p>
          </div>
          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-solar-muted">
              Operating Principle
            </h4>
            <p className="mt-0.5 text-solar-muted">{component.principle}</p>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-solar-amber/25 bg-solar-amber/5 p-3 text-xs leading-relaxed text-solar-muted">
        <span className="flex items-center gap-1.5 font-semibold text-solar-amber">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Safety &amp; Calibration Note
        </span>
        <p className="mt-1">{component.notes}</p>
      </div>
    </article>
  );
}
