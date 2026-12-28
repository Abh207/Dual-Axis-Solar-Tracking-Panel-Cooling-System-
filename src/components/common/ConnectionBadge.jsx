import { AlertTriangle, FlaskConical, Loader2, Unplug, Wifi, WifiOff } from 'lucide-react';
import { StatusPill } from './StatusPill';

const STATUS_MAP = {
  connected: { label: 'Connected', variant: 'green', icon: Wifi },
  stale: { label: 'Data Stale', variant: 'amber', icon: AlertTriangle },
  connecting: { label: 'Connecting…', variant: 'cyan', icon: Loader2 },
  disconnected: { label: 'Disconnected', variant: 'red', icon: WifiOff },
  unconfigured: { label: 'Not Configured', variant: 'neutral', icon: Unplug },
  demo: { label: 'Demo (Simulated)', variant: 'amber', icon: FlaskConical },
};

export function ConnectionBadge({ status, className = '' }) {
  const cfg = STATUS_MAP[status] || STATUS_MAP.disconnected;
  return (
    <StatusPill variant={cfg.variant} icon={cfg.icon} className={className}>
      {cfg.label}
    </StatusPill>
  );
}
