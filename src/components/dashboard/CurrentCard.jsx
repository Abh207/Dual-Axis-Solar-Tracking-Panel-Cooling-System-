import { Activity } from 'lucide-react';
import { formatNumber } from '../../utils/formatters';
import { MetricCard } from './MetricCard';

export function CurrentCard({ telemetry, history }) {
  const valid = telemetry?.current !== null && telemetry?.current !== undefined;
  const sparkData = (history || [])
    .slice(-24)
    .filter((p) => p.current !== null)
    .map((p) => ({ i: p.current }));

  return (
    <MetricCard
      label="Panel Current"
      value={valid ? formatNumber(telemetry.current, 2) : '—'}
      unit="A"
      icon={Activity}
      accent={valid ? 'cyan' : 'neutral'}
      status={valid ? 'GPIO 36 • ACS712-20A' : 'No valid reading'}
      statusVariant={valid ? 'cyan' : 'neutral'}
      sparkData={sparkData}
      sparkKey="i"
    />
  );
}
