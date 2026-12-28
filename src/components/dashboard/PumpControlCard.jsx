import { Link } from 'react-router-dom';
import { ArrowRight, Droplets } from 'lucide-react';
import { MetricCard } from './MetricCard';

export function PumpControlCard({ telemetry, mode, showLink = true }) {
  const valid = telemetry?.pumpValid;
  const isOn = telemetry?.pump === 1;

  return (
    <MetricCard
      label="Cooling Pump"
      value={valid ? (isOn ? 'ON' : 'OFF') : '—'}
      icon={Droplets}
      accent={valid ? (isOn ? 'green' : 'neutral') : 'neutral'}
      status={
        valid
          ? mode === 'demo'
            ? 'Simulated state (GPIO 13)'
            : 'GPIO 13 • Manual control'
          : 'State unknown'
      }
      statusVariant={valid ? (isOn ? 'green' : 'neutral') : 'amber'}
      footer={
        showLink ? (
          <Link
            to="/cooling"
            className="inline-flex items-center gap-1 font-medium text-solar-green hover:underline"
          >
            Control <ArrowRight className="h-3 w-3" />
          </Link>
        ) : null
      }
    />
  );
}
