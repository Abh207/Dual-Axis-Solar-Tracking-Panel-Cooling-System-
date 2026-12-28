import { Compass } from 'lucide-react';
import { formatAngle } from '../../utils/formatters';
import { MetricCard } from './MetricCard';

export function ServoAngleCard({ label, axisLabel, value, valid, reason, gpio }) {
  const pct = valid && value !== null ? Math.min(100, Math.max(0, (value / 180) * 100)) : 0;

  return (
    <MetricCard
      label={label}
      value={valid ? formatAngle(value) : '—'}
      icon={Compass}
      accent={valid ? 'green' : 'neutral'}
      status={valid ? `${axisLabel} • ${gpio}` : reason || 'No valid reading'}
      statusVariant={valid ? 'green' : reason ? 'amber' : 'neutral'}
      footer={
        <div className="mt-1 w-full">
          <div className="flex justify-between text-[10px] text-solar-muted tabular-nums">
            <span>0°</span>
            <span>90°</span>
            <span>180°</span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-solar-bgSecondary">
            <div
              className="h-full rounded-full bg-solar-green transition-all duration-300"
              style={{ width: `${valid ? pct : 0}%` }}
            />
          </div>
        </div>
      }
    />
  );
}
