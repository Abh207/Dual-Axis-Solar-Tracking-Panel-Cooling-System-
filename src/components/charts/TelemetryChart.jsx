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
import { EmptyState } from '../common/EmptyState';

const RANGES = [
  { id: '1m', label: '1 min', ms: 60 * 1000 },
  { id: '5m', label: '5 min', ms: 5 * 60 * 1000 },
  { id: '15m', label: '15 min', ms: 15 * 60 * 1000 },
];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-solar-border bg-solar-elevated px-3 py-2.5 text-xs shadow-card">
      <p className="mb-1.5 font-mono text-[11px] text-solar-muted">{label}</p>
      <ul className="space-y-1">
        {payload.map((entry) => (
          <li key={entry.dataKey} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-solar-white">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
                aria-hidden="true"
              />
              {entry.name}
            </span>
            <span className="font-mono font-semibold text-solar-white tabular-nums">
              {entry.value !== null && entry.value !== undefined ? Number(entry.value).toFixed(2) : '—'}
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
  subtitle = 'Power (W), Voltage (V), and Current (A) with separate unit scales',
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
    <div className="panel p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-semibold text-solar-white">{title}</h3>
          <p className="mt-0.5 text-xs text-solar-muted">{subtitle}</p>
        </div>

        <div
          className="inline-flex rounded-lg border border-solar-border bg-solar-bgSecondary p-0.5"
          role="group"
          aria-label="Chart time range"
        >
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRange(r.id)}
              aria-pressed={range === r.id}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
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

      <div className="mt-4">
        {data.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="Collecting readings"
            description="Collecting readings. Chart history will appear as data becomes available."
          />
        ) : (
          <div style={{ height }} className="w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 8, right: showRightAxis ? 8 : 12, left: -4, bottom: 4 }}>
                <CartesianGrid stroke="#29362E" strokeDasharray="3 3" strokeOpacity={0.55} />
                <XAxis
                  dataKey="time"
                  stroke="#A1ADA5"
                  tick={{ fontSize: 11, fill: '#A1ADA5' }}
                  minTickGap={32}
                />
                <YAxis
                  yAxisId="left"
                  stroke="#A1ADA5"
                  tick={{ fontSize: 11, fill: '#A1ADA5' }}
                  label={{
                    value: showPower && !showVoltage ? 'W' : showVoltage && !showPower ? 'V' : 'V / W',
                    angle: -90,
                    position: 'insideLeft',
                    fill: '#A1ADA5',
                    fontSize: 11,
                  }}
                />
                {showRightAxis && (
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    stroke="#38D9FF"
                    tick={{ fontSize: 11, fill: '#38D9FF' }}
                    label={{
                      value: 'A',
                      angle: 90,
                      position: 'insideRight',
                      fill: '#38D9FF',
                      fontSize: 11,
                    }}
                  />
                )}
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '6px' }} />
                {showPower && (
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="power"
                    name="Power (W)"
                    stroke="#39FF88"
                    strokeWidth={2.2}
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
                    strokeWidth={1.85}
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
                    strokeWidth={1.9}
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
    </div>
  );
}
