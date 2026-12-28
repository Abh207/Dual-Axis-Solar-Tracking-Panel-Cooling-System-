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
import { EmptyState } from '../common/EmptyState';

const RANGES = [
  { id: '1m', label: '1 min', ms: 60 * 1000 },
  { id: '5m', label: '5 min', ms: 5 * 60 * 1000 },
  { id: '15m', label: '15 min', ms: 15 * 60 * 1000 },
];

export function TemperatureChart({
  history = [],
  unit = 'C',
  warningThresholdC = 45,
  criticalThresholdC = 60,
  temp1Label = 'Temperature Sensor 1',
  temp2Label = 'Temperature Sensor 2',
  title = 'Temperature Monitoring',
  height = 250,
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
    <div className="panel p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-semibold text-solar-white">{title}</h3>
          <p className="mt-0.5 text-xs text-solar-muted">
            App alert lines: {warnVal}°{unit} warn · {critVal}°{unit} critical (not firmware limits)
          </p>
        </div>

        <div
          className="inline-flex rounded-lg border border-solar-border bg-solar-bgSecondary p-0.5"
          role="group"
          aria-label="Temperature chart time range"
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
            icon={Thermometer}
            title="Collecting readings"
            description="Collecting readings. Chart history will appear as data becomes available."
          />
        ) : (
          <div style={{ height }} className="w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 8, right: 14, left: -4, bottom: 4 }}>
                <CartesianGrid stroke="#29362E" strokeDasharray="3 3" strokeOpacity={0.55} />
                <XAxis
                  dataKey="time"
                  stroke="#A1ADA5"
                  tick={{ fontSize: 11, fill: '#A1ADA5' }}
                  minTickGap={32}
                />
                <YAxis
                  stroke="#A1ADA5"
                  tick={{ fontSize: 11, fill: '#A1ADA5' }}
                  unit={`°${unit}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18221B',
                    borderColor: '#29362E',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#F5F7F5',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '6px' }} />
                <ReferenceLine
                  y={warnVal}
                  stroke="#FFB020"
                  strokeDasharray="4 4"
                  label={{ value: 'Warn', fill: '#FFB020', fontSize: 10, position: 'insideTopRight' }}
                />
                <ReferenceLine
                  y={critVal}
                  stroke="#FF4D5D"
                  strokeDasharray="4 4"
                  label={{ value: 'Crit', fill: '#FF4D5D', fontSize: 10, position: 'insideTopRight' }}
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
    </div>
  );
}
