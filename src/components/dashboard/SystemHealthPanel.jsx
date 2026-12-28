import { CheckCircle2, Clock, Database, Radio, Server, XCircle } from 'lucide-react';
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
    <aside className="panel space-y-5 p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Server className="h-4 w-4 text-solar-green" aria-hidden="true" />
          <h3 className="font-display text-base font-semibold text-solar-white">System Health</h3>
        </div>
        <ConnectionBadge status={connectionStatus} />
      </div>

      <dl className="space-y-2.5 text-xs">
        <div className="flex items-center justify-between gap-2 rounded-lg border border-solar-border/70 bg-solar-bgSecondary px-3 py-2">
          <dt className="flex items-center gap-1.5 text-solar-muted">
            <Radio className="h-3.5 w-3.5" aria-hidden="true" /> Operating Mode
          </dt>
          <dd className={`font-semibold uppercase ${mode === 'demo' ? 'text-solar-amber' : 'text-solar-green'}`}>
            {mode === 'demo' ? 'DEMO (Simulated)' : 'LIVE Hardware'}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-lg border border-solar-border/70 bg-solar-bgSecondary px-3 py-2">
          <dt className="flex items-center gap-1.5 text-solar-muted">
            <Database className="h-3.5 w-3.5" aria-hidden="true" /> Data Source
          </dt>
          <dd className="max-w-[155px] truncate font-mono text-solar-white" title={mode === 'demo' ? 'Local simulator' : baseUrl || 'Unconfigured'}>
            {mode === 'demo' ? 'Simulator' : baseUrl || 'Not configured'}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-lg border border-solar-border/70 bg-solar-bgSecondary px-3 py-2">
          <dt className="flex items-center gap-1.5 text-solar-muted">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" /> Last Update
          </dt>
          <dd className="text-right font-mono text-solar-white tabular-nums">
            {lastUpdateAt ? `${formatTimestamp(lastUpdateAt)} · ${formatRelativeAge(lastUpdateAt, now)}` : 'Never'}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-2 rounded-lg border border-solar-border/70 bg-solar-bgSecondary px-3 py-2">
          <dt className="text-solar-muted">Session Samples</dt>
          <dd className="font-mono text-solar-white tabular-nums">{sampleCount}</dd>
        </div>
      </dl>

      <div>
        <h4 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-solar-muted">
          Sensor Availability
        </h4>
        <ul className="mt-2.5 space-y-2">
          {sensors.map((sensor) => (
            <li
              key={sensor.name}
              className="flex items-center justify-between text-xs text-solar-white"
            >
              <span className="text-solar-muted">{sensor.name}</span>
              <span
                className={`inline-flex items-center gap-1 font-medium ${
                  sensor.ok ? 'text-solar-green' : 'text-solar-red/90'
                }`}
              >
                {sensor.ok ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Valid
                  </>
                ) : (
                  <>
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" /> Unavailable
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
