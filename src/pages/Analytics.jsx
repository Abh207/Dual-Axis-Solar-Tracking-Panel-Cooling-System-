import { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, Database, Download, RefreshCw } from 'lucide-react';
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
import { useAuth } from '../context/AuthContext';
import { useDevice } from '../context/DeviceContext';
import { supabase } from '../services/supabase';
import { downloadCsv } from '../utils/csv';
import { formatDateTime, formatNumber } from '../utils/formatters';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { EmptyState } from '../components/common/EmptyState';
import { StatusPill } from '../components/common/StatusPill';

function avg(arr) {
  const valid = arr.filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (valid.length === 0) return null;
  return valid.reduce((a, b) => a + b, 0) / valid.length;
}

function maxVal(arr) {
  const valid = arr.filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (valid.length === 0) return null;
  return Math.max(...valid);
}

export default function Analytics() {
  const { user, isConfigured } = useAuth();
  const { history, mode } = useDevice();

  const [source, setSource] = useState(isConfigured && user ? 'supabase' : 'session');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [dbRows, setDbRows] = useState([]);
  const [loadingDb, setLoadingDb] = useState(false);
  const [dbError, setDbError] = useState(null);

  const loadSupabaseHistory = useCallback(async () => {
    if (!supabase || !user) return;
    setLoadingDb(true);
    setDbError(null);
    try {
      let query = supabase
        .from('telemetry_history')
        .select('recorded_at, voltage, current, power, temp1, temp2, servo_x, servo_y, pump')
        .eq('user_id', user.id)
        .order('recorded_at', { ascending: true })
        .limit(500);
      if (fromDate) query = query.gte('recorded_at', new Date(fromDate).toISOString());
      if (toDate) query = query.lte('recorded_at', new Date(toDate).toISOString());
      const { data, error } = await query;
      if (error) throw error;
      setDbRows(
        (data || []).map((r) => ({
          timestamp: new Date(r.recorded_at).getTime(),
          time: formatDateTime(r.recorded_at),
          voltage: r.voltage,
          current: r.current,
          power: r.power,
          temp1: r.temp1,
          temp2: r.temp2,
        }))
      );
    } catch (err) {
      setDbError(err.message || 'Unable to query telemetry_history table.');
    } finally {
      setLoadingDb(false);
    }
  }, [user, fromDate, toDate]);

  useEffect(() => {
    if (source === 'supabase' && isConfigured && user) {
      loadSupabaseHistory();
    }
  }, [source, isConfigured, user, loadSupabaseHistory]);

  const activeRows = useMemo(() => {
    if (source === 'supabase') return dbRows;
    const fromMs = fromDate ? new Date(fromDate).getTime() : -Infinity;
    const toMs = toDate ? new Date(toDate).getTime() : Infinity;
    return history
      .filter((r) => r.timestamp >= fromMs && r.timestamp <= toMs)
      .map((r) => ({
        timestamp: r.timestamp,
        time: formatDateTime(r.timestamp),
        voltage: r.voltage,
        current: r.current,
        power: r.power,
        temp1: r.temp1Valid ? r.temp1 : null,
        temp2: r.temp2Valid ? r.temp2 : null,
      }));
  }, [source, dbRows, history, fromDate, toDate]);

  const stats = useMemo(
    () => ({
      count: activeRows.length,
      avgVoltage: avg(activeRows.map((r) => r.voltage)),
      avgCurrent: avg(activeRows.map((r) => r.current)),
      peakPower: maxVal(activeRows.map((r) => r.power)),
      avgTemp1: avg(activeRows.map((r) => r.temp1)),
    }),
    [activeRows]
  );

  const exportCsv = () => {
    if (activeRows.length === 0) return;
    downloadCsv(
      `solarsync-analytics-${source}-${Date.now()}.csv`,
      ['timestamp_iso', 'voltage_V', 'current_A', 'power_W', 'temp1_C', 'temp2_C'],
      activeRows.map((r) => [
        new Date(r.timestamp).toISOString(),
        r.voltage ?? '',
        r.current ?? '',
        r.power ?? '',
        r.temp1 ?? '',
        r.temp2 ?? '',
      ])
    );
  };

  return (
    <DashboardLayout
      title="Historical Analytics"
      subtitle="Summary statistics computed strictly from collected session or Supabase records"
      actions={
        <button
          type="button"
          onClick={exportCsv}
          disabled={activeRows.length === 0}
          className="btn-secondary px-4 py-2 text-xs"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" /> Export CSV ({activeRows.length})
        </button>
      }
    >
      {/* Source & Date Filters */}
      <div className="panel flex flex-wrap items-end justify-between gap-4 p-5">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-solar-muted">Data Source</label>
            <div className="inline-flex rounded-xl border border-solar-border bg-solar-bgSecondary p-0.5">
              <button
                type="button"
                onClick={() => setSource('session')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  source === 'session'
                    ? 'bg-solar-green/15 text-solar-green'
                    : 'text-solar-muted hover:text-solar-white'
                }`}
              >
                Active Session ({mode === 'demo' ? 'Demo' : 'Live'})
              </button>
              <button
                type="button"
                onClick={() => setSource('supabase')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  source === 'supabase'
                    ? 'bg-solar-cyan/15 text-solar-cyan'
                    : 'text-solar-muted hover:text-solar-white'
                }`}
              >
                Supabase DB
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="filter-from" className="mb-1 block text-xs font-medium text-solar-muted">
              From
            </label>
            <input
              id="filter-from"
              type="datetime-local"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="input-field py-1.5 text-xs"
            />
          </div>

          <div>
            <label htmlFor="filter-to" className="mb-1 block text-xs font-medium text-solar-muted">
              To
            </label>
            <input
              id="filter-to"
              type="datetime-local"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="input-field py-1.5 text-xs"
            />
          </div>
        </div>

        {source === 'supabase' && isConfigured && user && (
          <button
            type="button"
            onClick={loadSupabaseHistory}
            disabled={loadingDb}
            className="btn-secondary px-3.5 py-2 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingDb ? 'animate-spin' : ''}`} />
            Reload DB
          </button>
        )}
      </div>

      {/* Supabase status info when selected */}
      {source === 'supabase' && (!isConfigured || !user) && (
        <div className="panel flex items-start gap-3 border-solar-cyan/30 bg-solar-cyan/5 p-5 text-xs leading-relaxed text-solar-muted">
          <Database className="mt-0.5 h-5 w-5 shrink-0 text-solar-cyan" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-semibold text-solar-white">
              Persistent Storage Requires Supabase Configuration &amp; Sign-In
            </h2>
            <p className="mt-1">
              Set <code className="font-mono text-solar-white">VITE_SUPABASE_URL</code> and{' '}
              <code className="font-mono text-solar-white">VITE_SUPABASE_ANON_KEY</code>, apply{' '}
              <code className="font-mono text-solar-white">supabase/schema.sql</code>, sign in, and
              enable logging in Settings. Active session analytics remain available immediately.
            </p>
          </div>
        </div>
      )}

      {dbError && (
        <div className="rounded-xl border border-solar-red/40 bg-solar-red/10 p-4 text-xs text-solar-red">
          {dbError}
        </div>
      )}

      {/* Summary statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Records', value: String(stats.count) },
          { label: 'Avg Voltage', value: stats.avgVoltage !== null ? `${formatNumber(stats.avgVoltage, 2)} V` : '—' },
          { label: 'Avg Current', value: stats.avgCurrent !== null ? `${formatNumber(stats.avgCurrent, 2)} A` : '—' },
          { label: 'Peak Power', value: stats.peakPower !== null ? `${formatNumber(stats.peakPower, 2)} W` : '—' },
          { label: 'Avg Temp 1', value: stats.avgTemp1 !== null ? `${formatNumber(stats.avgTemp1, 1)} °C` : '—' },
        ].map((item) => (
          <div key={item.label} className="panel p-4">
            <p className="text-[11px] uppercase tracking-wider text-solar-muted">{item.label}</p>
            <p className="mt-1.5 font-display text-xl font-bold text-solar-white tabular-nums">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Charts or Empty state */}
      {activeRows.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No historical records available"
          description="Collect live telemetry from your ESP32 controller, enable optional Supabase logging in Settings, or switch to DEMO mode to inspect sample charts."
        />
      ) : (
        <div className="space-y-6">
          <div className="panel p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-solar-white">
                Voltage, Current &amp; Power Over Time
              </h2>
              <StatusPill variant={source === 'supabase' ? 'cyan' : mode === 'demo' ? 'amber' : 'green'}>
                {source === 'supabase' ? 'Supabase' : mode === 'demo' ? 'Demo Session' : 'Live Session'}
              </StatusPill>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={activeRows} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                  <CartesianGrid stroke="#29352D" strokeDasharray="3 3" strokeOpacity={0.65} />
                  <XAxis dataKey="time" stroke="#9CA8A0" tick={{ fontSize: 10 }} minTickGap={35} />
                  <YAxis stroke="#9CA8A0" tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#19231C',
                      borderColor: '#29352D',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line type="monotone" dataKey="voltage" name="Voltage (V)" stroke="#38D9FF" dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="current" name="Current (A)" stroke="#FFB020" dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="power" name="Power (W)" stroke="#39FF88" dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="panel p-5">
            <h2 className="mb-3 font-display text-base font-semibold text-solar-white">
              Temperature Over Time (°C)
            </h2>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={activeRows} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                  <CartesianGrid stroke="#29352D" strokeDasharray="3 3" strokeOpacity={0.65} />
                  <XAxis dataKey="time" stroke="#9CA8A0" tick={{ fontSize: 10 }} minTickGap={35} />
                  <YAxis stroke="#9CA8A0" tick={{ fontSize: 11 }} unit="°C" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#19231C',
                      borderColor: '#29352D',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line type="monotone" dataKey="temp1" name="Temp 1 (°C)" stroke="#39FF88" dot={false} isAnimationActive={false} />
                  <Line type="monotone" dataKey="temp2" name="Temp 2 (°C)" stroke="#38D9FF" dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
