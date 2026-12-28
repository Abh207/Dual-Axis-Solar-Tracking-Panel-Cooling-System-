import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Thermometer } from 'lucide-react';
import { cToF, formatTimestamp } from '../../utils/formatters';

const RANGES = [
  { id: '1m', label: '1m', ms: 60 * 1000 },
  { id: '5m', label: '5m', ms: 5 * 60 * 1000 },
  { id: '15m', label: '15m', ms: 15 * 60 * 1000 },
];

export function TemperatureChart({
  history = [],
  unit = 'C',
  warningThresholdC = 45,
  criticalThresholdC = 60,
  temp1Label = 'Temperature Sensor 1',
  temp2Label = 'Temperature Sensor 2',
  title = 'Temperature Monitoring',
  height = 260,
}) {
  const [range, setRange] = useState('5m');

  const convert = (val) => {
    if (val === null || val === undefined || !Number.isFinite(val)) return null;
    return Number((unit === 'F' ? cToF(val) : val).toFixed(1));
  };

  const data = useMemo(() => {
    const selected = RANGES.find((r) => r.id === range) || RANGES[1];
    const cutoff = Date.now() - selected.ms;
    return history
      .filter((p) => p.timestamp >= cutoff)
      .map((p) => ({
        time: formatTimestamp(p.timestamp),
        temp1: p.temp1Valid ? convert(p.temp1) : null,
        temp2: p.temp2Valid ? convert(p.temp2) : null,
      }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [history, unit, range]);

  const warnVal = unit === 'F' ? Number(cToF(warningThresholdC).toFixed(1)) : warningThresholdC;
  const critVal = unit === 'F' ? Number(cToF(criticalThresholdC).toFixed(1)) : criticalThresholdC;

  return (
    <section className="overflow-hidden rounded-lg border border-solar-border bg-solar-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-solar-border bg-solar-bgSecondary px-5 py-3">
        <div>
          <h3 className="font-display text-sm font-semibold tracking-tight text-solar-white">
            {title}
          </h3>
          <p className="font-mono text-[10px] uppercase tracking-wider text-solar-muted">
            APP ALERT LINES: {warnVal}°{unit} WARN / {critVal}°{unit} CRIT (NOT FIRMWARE LIMITS)
          </p>
        </div>

        <div
          className="inline-flex overflow-hidden rounded-md border border-solar-border bg-solar-bg"
          role="group"
          aria-label="Temperature chart time range"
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

      <div className="p-4 sm:p-5">
        {data.length === 0 ? (
          <div
            style={{ height }}
            className="flex flex-col items-center justify-center bg-tech-grid bg-grid text-center"
          >
            <Thermometer className="h-6 w-6 text-solar-muted/60" aria-hidden="true" />
            <p className="mt-2.5 text-sm font-medium text-solar-white">Collecting readings</p>
            <p className="mt-1 max-w-xs text-xs text-solar-muted">
              Chart history will appear as data becomes available.
            </p>
          </div>
        ) : (
          <div style={{ height }} className="w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 8, right: 14, left: -4, bottom: 4 }}>
                <CartesianGrid stroke="#29362E" strokeDasharray="2 4" strokeOpacity={0.5} vertical={false} />
                <XAxis
                  dataKey="time"
                  stroke="#9CA8A0"
                  tick={{ fontSize: 10, fill: '#9CA8A0', fontFamily: 'JetBrains Mono, monospace' }}
                  minTickGap={34}
                />
                <YAxis
                  stroke="#9CA8A0"
                  tick={{ fontSize: 10, fill: '#9CA8A0', fontFamily: 'JetBrains Mono, monospace' }}
                  unit={`°${unit}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18221B',
                    borderColor: '#29362E',
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: '#F5F7F5',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
                <ReferenceLine
                  y={warnVal}
                  stroke="#FFB020"
                  strokeDasharray="4 4"
                  label={{ value: 'WARN', fill: '#FFB020', fontSize: 9, position: 'insideTopRight' }}
                />
                <ReferenceLine
                  y={critVal}
                  stroke="#FF4D5D"
                  strokeDasharray="4 4"
                  label={{ value: 'CRIT', fill: '#FF4D5D', fontSize: 9, position: 'insideTopRight' }}
                />
                <Line
                  type="monotone"
                  dataKey="temp1"
                  name={`${temp1Label} (°${unit})`}
                  stroke="#FFB020"
                  strokeWidth={2}
                  dot={false}
                  connectNulls={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="temp2"
                  name={`${temp2Label} (°${unit})`}
                  stroke="#38D9FF"
                  strokeWidth={2}
                  dot={false}
                  connectNulls={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-solar-border/70 px-5 py-2 font-mono text-[10px] text-solar-muted">
        <span>SAMPLES: {data.length}</span>
        <span>BUS: ONEWIRE GPIO 4</span>
      </div>
    </section>
  );
}
