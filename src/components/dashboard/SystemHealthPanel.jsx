import { CheckCircle2, Server, XCircle } from 'lucide-react';
import { formatRelativeAge, formatTimestamp } from '../../utils/formatters';
import { ConnectionBadge } from '../common/ConnectionBadge';

export function SystemHealthPanel({
  connectionStatus,
  mode,
  telemetry,
  lastUpdateAt,
  now,
  baseUrl,
  sampleCount,
}) {
  const sensors = [
    { name: 'Voltage (GPIO 39)', ok: telemetry?.voltage !== null && telemetry?.voltage !== undefined },
    { name: 'Current (GPIO 36)', ok: telemetry?.current !== null && telemetry?.current !== undefined },
    { name: 'Temp 1 (DS18B20)', ok: Boolean(telemetry?.temp1Valid) },
    { name: 'Temp 2 (DS18B20)', ok: Boolean(telemetry?.temp2Valid) },
    { name: 'Servo X (GPIO 18)', ok: Boolean(telemetry?.servoXValid) },
    { name: 'Servo Y (GPIO 19)', ok: Boolean(telemetry?.servoYValid) },
    { name: 'Pump State (GPIO 13)', ok: Boolean(telemetry?.pumpValid) },
  ];

  return (
    <aside className="overflow-hidden rounded-lg border border-solar-border bg-solar-card">
      <div className="flex items-center justify-between gap-2 border-b border-solar-border bg-solar-bgSecondary px-4 py-3">
        <div className="flex items-center gap-2">
          <Server className="h-4 w-4 text-solar-green" aria-hidden="true" />
          <h3 className="font-display text-sm font-semibold text-solar-white">System Health</h3>
        </div>
        <ConnectionBadge status={connectionStatus} />
      </div>

      {/* Hairline key-value rows */}
      <dl className="divide-y divide-solar-border/70 text-xs">
        <div className="flex items-center justify-between gap-2 px-4 py-2.5">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-solar-muted">Mode</dt>
          <dd className={`font-semibold uppercase ${mode === 'demo' ? 'text-solar-amber' : 'text-solar-green'}`}>
            {mode === 'demo' ? 'DEMO (Simulated)' : 'LIVE Hardware'}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2 px-4 py-2.5">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-solar-muted">Source</dt>
          <dd className="max-w-[165px] truncate font-mono text-solar-white" title={mode === 'demo' ? 'Local simulator' : baseUrl || 'Unconfigured'}>
            {mode === 'demo' ? 'Local Simulator' : baseUrl || 'Not configured'}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2 px-4 py-2.5">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-solar-muted">Updated</dt>
          <dd className="font-mono text-solar-white tabular-nums">
            {lastUpdateAt ? `${formatTimestamp(lastUpdateAt)} (${formatRelativeAge(lastUpdateAt, now)})` : 'Never'}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2 px-4 py-2.5">
          <dt className="font-mono text-[10px] uppercase tracking-wider text-solar-muted">Samples</dt>
          <dd className="font-mono text-solar-white tabular-nums">{sampleCount}</dd>
        </div>
      </dl>

      <div className="border-t border-solar-border bg-solar-bgSecondary/60 px-4 py-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-solar-muted">
          Channel Availability
        </span>
      </div>
      <ul className="divide-y divide-solar-border/50 px-4 py-1 text-xs">
        {sensors.map((sensor) => (
          <li key={sensor.name} className="flex items-center justify-between py-2">
            <span className="text-solar-muted">{sensor.name}</span>
            <span
              className={`inline-flex items-center gap-1 font-mono text-[11px] ${
                sensor.ok ? 'text-solar-green' : 'text-solar-muted/75'
              }`}
            >
              {sensor.ok ? (
                <>
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> OK
                </>
              ) : (
                <>
                  <XCircle className="h-3 w-3" aria-hidden="true" /> N/A
                </>
              )}
            </span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
