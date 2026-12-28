import { Download, Trash2 } from 'lucide-react';
import { useDevice } from '../context/DeviceContext';
import { downloadCsv } from '../utils/csv';
import { formatAngle, formatDateTime, formatNumber, formatTempValue } from '../utils/formatters';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { TemperatureChart } from '../components/charts/TemperatureChart';
import { OpenElectricalChart } from '../components/instruments/OpenElectricalChart';
import { RadialThermalGauges } from '../components/instruments/RadialThermalGauges';
import { InfoPanel } from '../components/ui/InfoPanel';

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
    downloadCsv(
      `solarsync-${mode}-session-${Date.now()}.csv`,
      [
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
      ],
      history.map((s) => [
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
      ])
    );
  };

  const rows = [
    {
      label: 'Panel Voltage',
      pin: 'GPIO 39',
      value:
        telemetry?.voltage !== null && telemetry?.voltage !== undefined
          ? `${formatNumber(telemetry.voltage, 2)} V`
          : '—',
      state: telemetry?.voltage !== null && telemetry?.voltage !== undefined ? 'Valid' : 'Unavailable',
      color: 'text-solar-greenDark',
    },
    {
      label: 'Panel Current',
      pin: 'GPIO 36',
      value:
        telemetry?.current !== null && telemetry?.current !== undefined
          ? `${formatNumber(telemetry.current, 2)} A`
          : '—',
      state: telemetry?.current !== null && telemetry?.current !== undefined ? 'Valid' : 'Unavailable',
      color: 'text-solar-cyan',
    },
    {
      label: 'Calculated Power',
      pin: 'V × I',
      value:
        telemetry?.power !== null && telemetry?.power !== undefined
          ? `${formatNumber(telemetry.power, 2)} W`
          : '—',
      state: telemetry?.power !== null && telemetry?.power !== undefined ? 'Valid' : 'Unavailable',
      color: 'text-solar-green',
    },
    {
      label: settings.temp1Label,
      pin: 'GPIO 4',
      value: telemetry?.temp1Valid
        ? `${formatTempValue(telemetry.temp1, settings.tempUnit, 1)} °${settings.tempUnit}`
        : '—',
      state: telemetry?.temp1Valid ? 'Valid' : telemetry?.temp1Reason || 'Unavailable',
      color: 'text-solar-amber',
    },
    {
      label: settings.temp2Label,
      pin: 'GPIO 4',
      value: telemetry?.temp2Valid
        ? `${formatTempValue(telemetry.temp2, settings.tempUnit, 1)} °${settings.tempUnit}`
        : '—',
      state: telemetry?.temp2Valid ? 'Valid' : telemetry?.temp2Reason || 'Unavailable',
      color: 'text-solar-cyan',
    },
    {
      label: 'Servo X / Y',
      pin: 'G18 / G19',
      value:
        telemetry?.servoXValid && telemetry?.servoYValid
          ? `${formatAngle(telemetry.servoX)} / ${formatAngle(telemetry.servoY)}`
          : '—',
      state: telemetry?.servoXValid && telemetry?.servoYValid ? 'Reporting' : 'Unavailable',
      color: 'text-solar-white',
    },
    {
      label: 'Cooling Pump',
      pin: 'GPIO 13',
      value: telemetry?.pumpValid ? (telemetry.pump === 1 ? 'ON' : 'OFF') : '—',
      state: lastPumpChangedAt ? `Changed ${formatDateTime(lastPumpChangedAt)}` : 'Manual mode',
      color: telemetry?.pumpValid && telemetry.pump === 1 ? 'text-solar-green' : 'text-solar-muted',
    },
  ];

  return (
    <DashboardLayout
      title="Live Monitoring"
      subtitle={`Non-overlapping polling every ${settings.refreshIntervalMs} ms · ${history.length} session sample(s)`}
      actions={
        <>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={history.length === 0}
            className="btn-secondary px-3.5 py-2 text-xs"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> Export CSV ({history.length})
          </button>
          <button
            type="button"
            onClick={clearSessionHistory}
            disabled={history.length === 0}
            className="btn-secondary px-3.5 py-2 text-xs"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Clear Session
          </button>
        </>
      }
    >
      {mode === 'live' && lastError && (
        <InfoPanel
          tone="error"
          title="Telemetry Polling Error"
          action={
            <button type="button" onClick={refreshNow} className="btn-secondary px-3 py-1.5 text-xs">
              Retry
            </button>
          }
        >
          {lastError.message}
        </InfoPanel>
      )}

      {/* Hairline open telemetry ledger — zero cards */}
      <section className="overflow-x-auto border-y border-solar-border">
        <table className="w-full min-w-[540px] text-left">
          <thead>
            <tr className="border-b border-solar-border font-mono text-[10px] uppercase tracking-[0.14em] text-solar-muted">
              <th className="py-3 pr-4">Channel</th>
              <th className="py-3 px-4">Pin</th>
              <th className="py-3 px-4">Current Reading</th>
              <th className="py-3 pl-4 text-right">Status / Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-solar-border/60">
            {rows.map((row) => (
              <tr key={row.label} className="transition-colors hover:bg-solar-bgSecondary/60">
                <td className="py-3.5 pr-4 text-sm font-medium text-solar-white">{row.label}</td>
                <td className="py-3.5 px-4 font-mono text-xs text-solar-cyan">{row.pin}</td>
                <td className={`py-3.5 px-4 font-display text-xl font-semibold tabular-nums ${row.color}`}>
                  {row.value}
                </td>
                <td className="py-3.5 pl-4 text-right font-mono text-xs text-solar-muted">
                  {row.state}
                  {lastUpdateAt && row.state === 'Valid' && ` · ${formatDateTime(lastUpdateAt)}`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Open electrical trace */}
      <OpenElectricalChart history={history} height={310} />

      {/* Shared open radial gauges + comparison chart */}
      <section className="space-y-6">
        <RadialThermalGauges telemetry={telemetry} settings={settings} />
        <TemperatureChart
          history={history}
          unit={settings.tempUnit}
          warningThresholdC={settings.tempWarningC}
          criticalThresholdC={settings.tempCriticalC}
          temp1Label={settings.temp1Label}
          temp2Label={settings.temp2Label}
          height={270}
        />
      </section>
    </DashboardLayout>
  );
}
