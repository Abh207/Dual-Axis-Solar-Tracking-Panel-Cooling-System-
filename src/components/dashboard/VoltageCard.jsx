import { Zap } from 'lucide-react';
import { formatNumber } from '../../utils/formatters';
import { MetricCard } from './MetricCard';

export function VoltageCard({ telemetry, history }) {
  const valid = telemetry?.voltage !== null && telemetry?.voltage !== undefined;
  const sparkData = (history || [])
    .slice(-24)
    .filter((p) => p.voltage !== null)
    .map((p) => ({ v: p.voltage }));

  return (
    <MetricCard
      label="Panel Voltage"
      value={valid ? formatNumber(telemetry.voltage, 2) : '—'}
      unit="V"
      icon={Zap}
      accent={valid ? 'green' : 'neutral'}
      status={valid ? 'GPIO 39 • Factor 11' : 'No valid reading'}
      statusVariant={valid ? 'green' : 'neutral'}
      sparkData={sparkData}
      sparkKey="v"
    />
  );
}
