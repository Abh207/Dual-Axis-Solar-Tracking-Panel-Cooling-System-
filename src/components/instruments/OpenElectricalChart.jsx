import { useMemo, useState } from 'react';
import {
  CartesianGrid,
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

const METRICS = [
  { id: 'all', label: 'All' },
  { id: 'power', label: 'Power (W)' },
  { id: 'voltage', label: 'Voltage (V)' },
  { id: 'current', label: 'Current (A)' },
];

/**
 * Full-width open-canvas electrical chart with inline metric & time-window switchers.
 * Uses hairline top/bottom dividers — no nested card box.
 */
export function OpenElectricalChart({ history = [], height = 270 }) {
  const [range, setRange] = useState('5m');
  const [activeMetric, setActiveMetric] = useState('all');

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

  const showPower = activeMetric === 'all' || activeMetric === 'power';
  const showVoltage = activeMetric === 'all' || activeMetric === 'voltage';
  const showCurrent = activeMetric === 'all' || activeMetric === 'current';
  const useRightAxis = activeMetric === 'all';

  return (
    <section className="border-y border-solar-border/80 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-solar-cyan">
            Historical Performance
          </p>
          <h3 className="mt-0.5 font-display text-lg font-semibold text-solar-white">
            Electrical Output Trace
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {/* Metric underline switcher */}
          <div className="flex items-center gap-3 text-xs" role="group" aria-label="Select electrical metric">
            {METRICS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveMetric(m.id)}
                aria-pressed={activeMetric === m.id}
                className={`border-b-2 pb-1 font-medium transition ${
                  activeMetric === m.id
                    ? 'border-solar-green text-solar-white'
                    : 'border-transparent text-solar-muted hover:text-solar-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <span className="hidden h-4 w-px bg-solar-border sm:inline-block" aria-hidden="true" />

          {/* Range switcher */}
          <div className="flex items-center gap-1.5 font-mono text-[11px]" role="group" aria-label="Chart time range">
            {RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRange(r.id)}
                aria-pressed={range === r.id}
                className={`px-2 py-1 transition ${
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
      </div>

      {data.length === 0 ? (
        <div
          style={{ height }}
          className="flex flex-col items-center justify-center bg-tech-grid bg-grid text-center"
        >
          <Activity className="h-6 w-6 text-solar-muted/55" aria-hidden="true" />
          <p className="mt-2.5 text-sm font-medium text-solar-white">Collecting readings</p>
          <p className="mt-1 max-w-sm text-xs text-solar-muted">
            Chart history will appear automatically as valid readings arrive.
          </p>
        </div>
      ) : (
        <div style={{ height }} className="w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: useRightAxis ? 8 : 12, left: -8, bottom: 4 }}>
              <CartesianGrid stroke="#29362E" strokeDasharray="2 5" strokeOpacity={0.45} vertical={false} />
              <XAxis
                dataKey="time"
                stroke="#A1ADA5"
                tick={{ fontSize: 10, fill: '#A1ADA5', fontFamily: 'JetBrains Mono, monospace' }}
                minTickGap={34}
              />
              <YAxis
                yAxisId="left"
                stroke="#A1ADA5"
                tick={{ fontSize: 10, fill: '#A1ADA5', fontFamily: 'JetBrains Mono, monospace' }}
              />
              {useRightAxis && (
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#38D9FF"
                  tick={{ fontSize: 10, fill: '#38D9FF', fontFamily: 'JetBrains Mono, monospace' }}
                  unit="A"
                />
              )}
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0D120F',
                  borderColor: '#29362E',
                  borderRadius: '4px',
                  fontSize: '12px',
                  color: '#F5F7F5',
                }}
              />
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
                  strokeWidth={1.6}
                  strokeDasharray="4 3"
                  dot={false}
                  connectNulls={false}
                  isAnimationActive={false}
                />
              )}
              {showCurrent && (
                <Line
                  yAxisId={useRightAxis ? 'right' : 'left'}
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
    </section>
  );
}
