import { Thermometer } from 'lucide-react';
import { formatTempValue } from '../../utils/formatters';
import { MetricCard } from './MetricCard';

export function TemperatureCard({
  label,
  value,
  valid,
  reason,
  warning,
  unit = 'C',
  warningThresholdC = 45,
  criticalThresholdC = 60,
}) {
  let accent = 'cyan';
  let status = 'Sensor active (GPIO 4)';
  let statusVariant = 'cyan';

  if (!valid || value === null || value === undefined) {
    accent = 'neutral';
    status = reason || 'Unavailable';
    statusVariant = reason ? 'red' : 'neutral';
  } else if (value >= criticalThresholdC) {
    accent = 'red';
    status = `Critical (≥ ${criticalThresholdC}°C app threshold)`;
    statusVariant = 'red';
  } else if (value >= warningThresholdC) {
    accent = 'amber';
    status = `High (≥ ${warningThresholdC}°C app threshold)`;
    statusVariant = 'amber';
  } else if (warning) {
    accent = 'amber';
    status = 'Check sensor (85°C reset value)';
    statusVariant = 'amber';
  }

  return (
    <MetricCard
      label={label}
      value={valid ? formatTempValue(value, unit, 1) : '—'}
      unit={`°${unit}`}
      icon={Thermometer}
      accent={accent}
      status={status}
      statusVariant={statusVariant}
    />
  );
}
