import { Download, Trash2 } from 'lucide-react';
import { useDevice } from '../context/DeviceContext';
import { downloadCsv } from '../utils/csv';
import { formatAngle, formatDateTime, formatNumber, formatTemperature } from '../utils/formatters';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { ErrorState } from '../components/common/ErrorState';
import { StatusPill } from '../components/common/StatusPill';
import { TelemetryChart } from '../components/charts/TelemetryChart';
import { TemperatureChart } from '../components/charts/TemperatureChart';

export default function Monitoring() {
  const {
    settings,
    mode,
    telemetry,
    history,
    lastUpdateAt,
    lastError,
    lastPumpChangedAt,
    refreshNow,
    clearSessionHistory,
  } = useDevice();

  const handleExportCsv = () => {
    if (history.length === 0) return;
    const headers = [
      'timestamp_iso',
      'source',
      'voltage_V',
      'current_A',
      'power_W',
      'temp1_C',
      'temp2_C',
      'servoX_deg',
      'servoY_deg',
      'pump_state',
    ];
    const rows = history.map((s) => [
      new Date(s.timestamp).toISOString(),
      s.source,
      s.voltage ?? '',
      s.current ?? '',
      s.power !== null ? Number(s.power.toFixed(3)) : '',
      s.temp1Valid ? s.temp1 : '',
      s.temp2Valid ? s.temp2 : '',
      s.servoXValid ? s.servoX : '',
      s.servoYValid ? s.servoY : '',
      s.pumpValid ? s.pump : '',
    ]);
    downloadCsv(`solarsync-${mode}-session-${Date.now()}.csv`, headers, rows);
  };

  return (
    <DashboardLayout
      title="Live Monitoring"
      subtitle={`Polling every ${settings.refreshIntervalMs} ms (non-overlapping) • ${history.length} session sample(s)`}
      actions={
        <>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={history.length === 0}
            className="btn-secondary px-4 py-2 text-xs"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> Export CSV ({history.length})
          </button>
          <button
            type="button"
            onClick={clearSessionHistory}
            disabled={history.length === 0}
            className="btn-secondary px-4 py-2 text-xs"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Clear Session
          </button>
        </>
      }
    >
      {mode === 'live' && lastError && (
        <ErrorState
          title="Telemetry Polling Error"
          message={lastError.message}
          onRetry={refreshNow}
        />
      )}

      {/* Four subsystem monitoring sections */}
      <div className="grid gap-5 md:grid-cols-2">
        {/* A. Electrical */}
        <section className="panel space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-solar-white">
              A. Electrical Monitoring
            </h2>
            <StatusPill
              variant={
                telemetry?.voltage !== null && telemetry?.current !== null ? 'green' : 'neutral'
              }
            >
              {telemetry?.voltage !== null && telemetry?.current !== null
                ? 'Active'
                : 'Unavailable'}
            </StatusPill>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-3">
              <p className="text-[11px] text-solar-muted">Voltage</p>
              <p className="mt-1 font-display text-lg font-bold text-solar-cyan tabular-nums">
                {telemetry?.voltage !== null && telemetry?.voltage !== undefined
                  ? `${formatNumber(telemetry.voltage, 2)} V`
                  : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-3">
              <p className="text-[11px] text-solar-muted">Current</p>
              <p className="mt-1 font-display text-lg font-bold text-solar-amber tabular-nums">
                {telemetry?.current !== null && telemetry?.current !== undefined
                  ? `${formatNumber(telemetry.current, 2)} A`
                  : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-3">
              <p className="text-[11px] text-solar-muted">Power (V×I)</p>
              <p className="mt-1 font-display text-lg font-bold text-solar-green tabular-nums">
                {telemetry?.power !== null && telemetry?.power !== undefined
                  ? `${formatNumber(telemetry.power, 2)} W`
                  : '—'}
              </p>
            </div>
          </div>
          <p className="text-xs text-solar-muted">
            Last updated: <span className="font-mono text-solar-white">{formatDateTime(lastUpdateAt)}</span>
          </p>
        </section>

        {/* B. Thermal */}
        <section className="panel space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-solar-white">
              B. Thermal Monitoring
            </h2>
            <StatusPill
              variant={telemetry?.temp1Valid && telemetry?.temp2Valid ? 'cyan' : 'amber'}
            >
              {telemetry?.temp1Valid && telemetry?.temp2Valid
                ? 'Both Valid'
                : telemetry?.temp1Valid || telemetry?.temp2Valid
                ? 'Partial'
                : 'Unavailable'}
            </StatusPill>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-3">
              <p className="text-[11px] text-solar-muted">Temp 1</p>
              <p className="mt-1 font-display text-lg font-bold text-solar-green tabular-nums">
                {telemetry?.temp1Valid ? formatTemperature(telemetry.temp1, settings.tempUnit) : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-3">
              <p className="text-[11px] text-solar-muted">Temp 2</p>
              <p className="mt-1 font-display text-lg font-bold text-solar-cyan tabular-nums">
                {telemetry?.temp2Valid ? formatTemperature(telemetry.temp2, settings.tempUnit) : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-3">
              <p className="text-[11px] text-solar-muted">Difference |ΔT|</p>
              <p className="mt-1 font-display text-lg font-bold text-solar-white tabular-nums">
                {telemetry?.tempDiff !== null && telemetry?.tempDiff !== undefined
                  ? `${formatNumber(
                      settings.tempUnit === 'F' ? telemetry.tempDiff * 1.8 : telemetry.tempDiff,
                      1
                    )} °${settings.tempUnit}`
                  : '—'}
              </p>
            </div>
          </div>
          {(telemetry?.temp1Reason || telemetry?.temp2Reason) && (
            <p className="text-xs text-solar-red">
              {telemetry?.temp1Reason && `Temp 1: ${telemetry.temp1Reason}. `}
              {telemetry?.temp2Reason && `Temp 2: ${telemetry.temp2Reason}.`}
            </p>
          )}
        </section>

        {/* C. Tracking */}
        <section className="panel space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-solar-white">
              C. Solar Tracking
            </h2>
            <StatusPill
              variant={telemetry?.servoXValid && telemetry?.servoYValid ? 'green' : 'neutral'}
            >
              {telemetry?.servoXValid && telemetry?.servoYValid ? 'Angles Active' : 'Unavailable'}
            </StatusPill>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-3">
              <p className="text-[11px] text-solar-muted">Servo X (G18)</p>
              <p className="mt-1 font-display text-lg font-bold text-solar-white tabular-nums">
                {telemetry?.servoXValid ? formatAngle(telemetry.servoX) : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-3">
              <p className="text-[11px] text-solar-muted">Servo Y (G19)</p>
              <p className="mt-1 font-display text-lg font-bold text-solar-white tabular-nums">
                {telemetry?.servoYValid ? formatAngle(telemetry.servoY) : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-dashed border-solar-border bg-solar-bgSecondary p-3">
              <p className="text-[11px] text-solar-muted">4× LDR Sensors</p>
              <p className="mt-1 font-mono text-xs text-solar-amber">Not in API</p>
            </div>
          </div>
        </section>

        {/* D. Cooling */}
        <section className="panel space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-solar-white">
              D. Cooling System
            </h2>
            <StatusPill
              variant={telemetry?.pumpValid ? (telemetry.pump === 1 ? 'green' : 'neutral') : 'amber'}
            >
              {telemetry?.pumpValid ? (telemetry.pump === 1 ? 'Pump ON' : 'Pump OFF') : 'Unknown'}
            </StatusPill>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-3">
              <p className="text-[11px] text-solar-muted">Cooling Mode</p>
              <p className="mt-1 font-display text-sm font-semibold text-solar-white">
                Manual Only (Firmware)
              </p>
            </div>
            <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-3">
              <p className="text-[11px] text-solar-muted">Last State Change</p>
              <p className="mt-1 font-mono text-xs text-solar-white tabular-nums">
                {lastPumpChangedAt ? formatDateTime(lastPumpChangedAt) : 'Not observed yet'}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Detailed charts */}
      <TelemetryChart history={history} height={310} />
      <TemperatureChart
        history={history}
        unit={settings.tempUnit}
        warningThresholdC={settings.tempWarningC}
        criticalThresholdC={settings.tempCriticalC}
        height={290}
      />
    </DashboardLayout>
  );
}
