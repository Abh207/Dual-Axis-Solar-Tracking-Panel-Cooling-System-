import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity } from 'lucide-react';
import { formatTimestamp } from '../../utils/formatters';

const RANGES = [
  { id: '1m', label: '1m', ms: 60 * 1000 },
  { id: '5m', label: '5m', ms: 5 * 60 * 1000 },
  { id: '15m', label: '15m', ms: 15 * 60 * 1000 },
];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-solar-border bg-solar-elevated px-3 py-2 text-xs shadow-card">
      <p className="mb-1 font-mono text-[10px] text-solar-muted">{label}</p>
      <ul className="space-y-1">
        {payload.map((entry) => (
          <li key={entry.dataKey} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-solar-white">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: entry.color }}
                aria-hidden="true"
              />
              {entry.name}
            </span>
            <span className="font-mono font-semibold text-solar-white tabular-nums">
              {entry.value !== null && entry.value !== undefined
                ? Number(entry.value).toFixed(2)
                : '—'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TelemetryChart({
  history = [],
  showVoltage = true,
  showCurrent = true,
  showPower = true,
  title = 'Electrical Performance',
  subtitle = 'Power (W), Voltage (V), and Current (A) — separate unit scales',
  height = 280,
}) {
  const [range, setRange] = useState('5m');

  const data = useMemo(() => {
    const selected = RANGES.find((r) => r.id === range) || RANGES[1];
    const cutoff = Date.now() - selected.ms;
    return history
      .filter((p) => p.timestamp >= cutoff)
      .map((p) => ({
        time: formatTimestamp(p.timestamp),
        voltage: p.voltage,
        current: p.current,
        power: p.power,
      }));
  }, [history, range]);

  const showRightAxis = showCurrent && (showVoltage || showPower);

  return (
    <section className="overflow-hidden rounded-lg border border-solar-border bg-solar-card">
      {/* Instrument header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-solar-border bg-solar-bgSecondary px-5 py-3">
        <div>
          <h3 className="font-display text-sm font-semibold tracking-tight text-solar-white">
            {title}
          </h3>
          <p className="font-mono text-[10px] uppercase tracking-wider text-solar-muted">
            {subtitle}
          </p>
        </div>

        <div
          className="inline-flex overflow-hidden rounded-md border border-solar-border bg-solar-bg"
          role="group"
          aria-label="Chart time range"
        >
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRange(r.id)}
              aria-pressed={range === r.id}
              className={`border-r border-solar-border px-2.5 py-1 font-mono text-[11px] font-medium transition last:border-r-0 ${
                range === r.id
                  ? 'bg-solar-green/15 text-solar-green'
                  : 'text-solar-muted hover:text-solar-white'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main plot area — zero nested boxes */}
      <div className="p-4 sm:p-5">
        {data.length === 0 ? (
          <div
            style={{ height }}
            className="flex flex-col items-center justify-center bg-tech-grid bg-grid text-center"
          >
            <Activity className="h-6 w-6 text-solar-muted/60" aria-hidden="true" />
            <p className="mt-2.5 text-sm font-medium text-solar-white">Collecting readings</p>
            <p className="mt-1 max-w-xs text-xs text-solar-muted">
              Chart history will appear as data becomes available.
            </p>
          </div>
        ) : (
          <div style={{ height }} className="w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 8, right: showRightAxis ? 8 : 12, left: -4, bottom: 4 }}>
                <CartesianGrid stroke="#29362E" strokeDasharray="2 4" strokeOpacity={0.5} vertical={false} />
                <XAxis
                  dataKey="time"
                  stroke="#9CA8A0"
                  tick={{ fontSize: 10, fill: '#9CA8A0', fontFamily: 'JetBrains Mono, monospace' }}
                  minTickGap={34}
                />
                <YAxis
                  yAxisId="left"
                  stroke="#9CA8A0"
                  tick={{ fontSize: 10, fill: '#9CA8A0', fontFamily: 'JetBrains Mono, monospace' }}
                  label={{
                    value: showPower && !showVoltage ? 'W' : showVoltage && !showPower ? 'V' : 'V / W',
                    angle: -90,
                    position: 'insideLeft',
                    fill: '#9CA8A0',
                    fontSize: 10,
                  }}
                />
                {showRightAxis && (
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    stroke="#38D9FF"
                    tick={{ fontSize: 10, fill: '#38D9FF', fontFamily: 'JetBrains Mono, monospace' }}
                    label={{
                      value: 'A',
                      angle: 90,
                      position: 'insideRight',
                      fill: '#38D9FF',
                      fontSize: 10,
                    }}
                  />
                )}
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
                {showPower && (
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="power"
                    name="Power (W)"
                    stroke="#39FF88"
                    strokeWidth={2}
                    dot={false}
                    connectNulls={false}
                    isAnimationActive={false}
                  />
                )}
                {showVoltage && (
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="voltage"
                    name="Voltage (V)"
                    stroke="#00C875"
                    strokeWidth={1.7}
                    strokeDasharray="4 3"
                    dot={false}
                    connectNulls={false}
                    isAnimationActive={false}
                  />
                )}
                {showCurrent && (
                  <Line
                    yAxisId={showRightAxis ? 'right' : 'left'}
                    type="monotone"
                    dataKey="current"
                    name="Current (A)"
                    stroke="#38D9FF"
                    strokeWidth={1.8}
                    dot={false}
                    connectNulls={false}
                    isAnimationActive={false}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-solar-border/70 px-5 py-2 font-mono text-[10px] text-solar-muted">
        <span>SAMPLES: {data.length}</span>
        <span>WINDOW: LAST {range.toUpperCase()}</span>
      </div>
    </section>
  );
}
