import { TrendingUp } from 'lucide-react';
import { formatNumber } from '../../utils/formatters';
import { MetricCard } from './MetricCard';

export function PowerCard({ telemetry, history }) {
  const valid = telemetry?.power !== null && telemetry?.power !== undefined;
  const sparkData = (history || [])
    .slice(-24)
    .filter((p) => p.power !== null)
    .map((p) => ({ p: p.power }));

  return (
    <MetricCard
      label="Panel Power"
      value={valid ? formatNumber(telemetry.power, 2) : '—'}
      unit="W"
      icon={TrendingUp}
      accent={valid ? 'green' : 'neutral'}
      status={valid ? 'Calculated (V × I)' : 'Requires valid V & I'}
      statusVariant={valid ? 'green' : 'neutral'}
      sparkData={sparkData}
      sparkKey="p"
    />
  );
}
