import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Droplets,
  Eye,
  FlaskConical,
  Loader2,
  Plug,
  Power,
  PowerOff,
  Radio,
  RefreshCw,
  Server,
  Sliders,
  Thermometer,
  Zap,
} from 'lucide-react';
import { useDevice } from '../context/DeviceContext';
import {
  formatAngle,
  formatNumber,
  formatRelativeAge,
  formatTempValue,
} from '../utils/formatters';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { ErrorState } from '../components/common/ErrorState';
import { ConnectionBadge } from '../components/common/ConnectionBadge';
import { InfoTooltip } from '../components/common/InfoTooltip';
import { StatusPill } from '../components/common/StatusPill';
import { ConfirmActionDialog } from '../components/common/ConfirmActionDialog';
import { SolarPanelVisualization } from '../components/dashboard/SolarPanelVisualization';
import { SystemHealthPanel } from '../components/dashboard/SystemHealthPanel';
import { TelemetryChart } from '../components/charts/TelemetryChart';
import { TemperatureChart } from '../components/charts/TemperatureChart';

export default function Dashboard() {
  const {
    settings,
    updateSettings,
    mode,
    setMode,
    telemetry,
    history,
    connectionStatus,
    lastUpdateAt,
    lastError,
    refreshNow,
    pumpCommandPending,
    pumpWarning,
    setPump,
    now,
  } = useDevice();

  const viewMode = settings.dashboardView || 'simple';
  const isTechnical = viewMode === 'technical';

  const [pendingPumpAction, setPendingPumpAction] = useState(null);
  const [showAdvancedDetails, setShowAdvancedDetails] = useState(false);

  const canControlPump =
    !pumpCommandPending &&
    (mode === 'demo' ||
      (Boolean(settings.baseUrl) &&
        connectionStatus !== 'disconnected' &&
        connectionStatus !== 'unconfigured'));

  const isPumpOn = telemetry?.pumpValid && telemetry?.pump === 1;
  const isPumpOff = telemetry?.pumpValid && telemetry?.pump === 0;

  const mainMetrics = [
    {
      label: 'Solar Voltage',
      value:
        telemetry?.voltage !== null && telemetry?.voltage !== undefined
          ? formatNumber(telemetry.voltage, 2)
          : null,
      unit: 'V',
      icon: Zap,
      accent: 'text-solar-greenDark border-solar-greenDark/30 bg-solar-greenDark/10',
      description: 'The electrical potential produced by your solar panel.',
      tooltip: 'The electrical potential produced by your solar panel.',
      available: telemetry?.voltage !== null && telemetry?.voltage !== undefined,
      techNote: 'ADC GPIO 39 • Divider factor 11',
    },
    {
      label: 'Solar Current',
      value:
        telemetry?.current !== null && telemetry?.current !== undefined
          ? formatNumber(telemetry.current, 2)
          : null,
      unit: 'A',
      icon: Activity,
      accent: 'text-solar-cyan border-solar-cyan/30 bg-solar-cyan/10',
      description: 'The electrical current flowing through the measured circuit.',
      tooltip: 'The electrical current flowing through the measured circuit.',
      available: telemetry?.current !== null && telemetry?.current !== undefined,
      techNote: 'ADC GPIO 36 • ACS712-20A (100 mV/A)',
    },
    {
      label: 'Solar Power',
      value:
        telemetry?.power !== null && telemetry?.power !== undefined
          ? formatNumber(telemetry.power, 2)
          : null,
      unit: 'W',
      icon: Radio,
      accent: 'text-solar-green border-solar-green/30 bg-solar-green/10',
      description: 'Electrical power currently measured from the panel.',
      tooltip: 'The electrical power calculated from voltage and current.',
      available: telemetry?.power !== null && telemetry?.power !== undefined,
      techNote: 'Calculated strictly as V × I',
    },
    {
      label: 'Panel Temperature',
      value: telemetry?.temp1Valid
        ? formatTempValue(telemetry.temp1, settings.tempUnit, 1)
        : null,
      unit: `°${settings.tempUnit}`,
      icon: Thermometer,
      accent: 'text-solar-amber border-solar-amber/30 bg-solar-amber/10',
      description: `Measured by ${settings.temp1Label}.`,
      tooltip: 'The temperature measured by the connected sensors.',
      available: Boolean(telemetry?.temp1Valid),
      techNote: 'DS18B20 OneWire • GPIO 4',
    },
  ];

  const handleConfirmPump = async () => {
    const desired = pendingPumpAction;
    setPendingPumpAction(null);
    await setPump(desired);
  };

  return (
    <DashboardLayout
      title="Solar System Overview"
      subtitle="Monitor your panel performance and connected hardware in one place."
    >
      {/* SECTION A: SYSTEM OVERVIEW HEADER + SIMPLE / TECHNICAL TOGGLE */}
      <section className="panel flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-lg font-semibold text-solar-white">
              System Connection
            </h2>
            <ConnectionBadge status={connectionStatus} />
            <StatusPill variant={mode === 'demo' ? 'amber' : 'green'}>
              {mode === 'demo' ? 'DEMO (Simulated)' : 'LIVE Hardware'}
            </StatusPill>
          </div>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-solar-muted">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Last updated: {lastUpdateAt ? formatRelativeAge(lastUpdateAt, now) : 'No data yet'}
            </span>
            {isTechnical && (
              <span className="font-mono text-solar-cyan">
                {mode === 'demo' ? 'Local simulator' : settings.baseUrl || 'No ESP32 URL set'}
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Simple / Technical view switch */}
          <div
            className="inline-flex rounded-lg border border-solar-border bg-solar-bgSecondary p-0.5"
            role="group"
            aria-label="Dashboard complexity view"
          >
            <button
              type="button"
              onClick={() => updateSettings({ dashboardView: 'simple' })}
              aria-pressed={!isTechnical}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                !isTechnical
                  ? 'bg-solar-green/15 text-solar-green'
                  : 'text-solar-muted hover:text-solar-white'
              }`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              Simple View
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ dashboardView: 'technical' })}
              aria-pressed={isTechnical}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                isTechnical
                  ? 'bg-solar-cyan/15 text-solar-cyan'
                  : 'text-solar-muted hover:text-solar-white'
              }`}
            >
              <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
              Technical View
            </button>
          </div>

          <button
            type="button"
            onClick={refreshNow}
            disabled={mode === 'live' && !settings.baseUrl}
            className="btn-secondary px-3.5 py-2 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Refresh
          </button>
        </div>
      </section>

      {/* Honest connection notices */}
      {mode === 'live' && !settings.baseUrl && (
        <div className="panel flex flex-col items-start justify-between gap-4 border-solar-cyan/35 bg-solar-cyan/5 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-solar-cyan/40 bg-solar-cyan/10 text-solar-cyan">
              <Server className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-solar-white">
                ESP32 Controller Not Configured
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-solar-muted">
                Waiting for device connection. Enter your ESP32 IP address to monitor live sensor
                readings, or try the clearly labelled DEMO mode.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link to="/devices" className="btn-primary px-4 py-2 text-xs">
              <Plug className="h-3.5 w-3.5" aria-hidden="true" /> Configure ESP32
            </Link>
            <button
              type="button"
              onClick={() => setMode('demo')}
              className="btn-secondary px-4 py-2 text-xs"
            >
              <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" /> Try DEMO Mode
            </button>
          </div>
        </div>
      )}

      {mode === 'live' && settings.baseUrl && lastError && (
        <ErrorState
          title="Unable to Reach ESP32 Controller"
          message={lastError.message}
          onRetry={refreshNow}
          secondaryAction={
            <Link to="/devices#cors-guide" className="btn-secondary px-4 py-2 text-xs">
              Troubleshooting
            </Link>
          }
        />
      )}

      {/* SECTION B: FOUR MAIN METRICS */}
      <section aria-label="Main solar metrics" className="space-y-3">
        <h2 className="font-display text-base font-semibold text-solar-white">
          Primary Measurements
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {mainMetrics.map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.label}
                className="panel flex flex-col justify-between p-5 transition-colors hover:border-solar-green/35"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-medium uppercase tracking-wider text-solar-muted">
                        {m.label}
                      </span>
                      <InfoTooltip text={m.tooltip} label={`About ${m.label}`} />
                    </div>
                    <div className="mt-2.5 flex items-baseline gap-1.5">
                      <span className="font-display text-3xl font-bold text-solar-white tabular-nums">
                        {m.value ?? '—'}
                      </span>
                      {m.value !== null && (
                        <span className="text-sm font-medium text-solar-muted">{m.unit}</span>
                      )}
                    </div>
                  </div>
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${m.accent}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                </div>

                <div className="mt-4 space-y-1 border-t border-solar-border/60 pt-3 text-xs">
                  <p className="text-solar-muted">{m.description}</p>
                  <p
                    className={`font-medium ${
                      m.available ? 'text-solar-green' : 'text-solar-muted/80'
                    }`}
                  >
                    {m.available
                      ? isTechnical
                        ? m.techNote
                        : 'Sensor active'
                      : 'Sensor unavailable'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION C: THREE CLEARLY SEPARATED DEVICE CONTROL CARDS */}
      <section aria-label="Device controls" className="space-y-3">
        <h2 className="font-display text-base font-semibold text-solar-white">
          Device Status &amp; Controls
        </h2>

        <div className="grid gap-5 lg:grid-cols-3">
          {/* Card 1: Solar Tracking */}
          <div className="panel flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Compass className="h-4.5 w-4.5 text-solar-cyan" aria-hidden="true" />
                  <h3 className="font-display text-base font-semibold text-solar-white">
                    Solar Tracking
                  </h3>
                  <InfoTooltip
                    text="The current commanded position of the tracking motor."
                    label="About servo angles"
                  />
                </div>
                <StatusPill
                  variant={
                    telemetry?.servoXValid && telemetry?.servoYValid
                      ? mode === 'demo'
                        ? 'amber'
                        : 'green'
                      : 'neutral'
                  }
                >
                  {telemetry?.servoXValid && telemetry?.servoYValid
                    ? mode === 'demo'
                      ? 'Demo'
                      : 'Reporting'
                    : 'Unverified'}
                </StatusPill>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-solar-muted">
                The panel automatically adjusts its position using four light sensors.
              </p>

              {/* Simple angled mini panel visual */}
              <div
                className="mt-4 flex h-28 items-center justify-center rounded-lg border border-solar-border bg-solar-bgSecondary"
                style={{ perspective: '600px' }}
              >
                <div
                  className="grid h-14 w-24 grid-cols-4 grid-rows-2 gap-1 rounded-md border border-solar-green/60 bg-[#0d1f19] p-1 transition-transform duration-500"
                  style={{
                    transform: `rotateX(${
                      telemetry?.servoYValid ? ((90 - telemetry.servoY) / 90) * 24 + 18 : 20
                    }deg) rotateY(${
                      telemetry?.servoXValid ? ((telemetry.servoX - 90) / 90) * 28 : 0
                    }deg)`,
                  }}
                >
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="rounded-[2px] border border-solar-cyan/25 bg-[#112c27]" />
                  ))}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-solar-border bg-solar-bgSecondary p-3">
                  <span className="text-solar-muted">Horizontal (X)</span>
                  <p className="mt-1 font-display text-lg font-bold text-solar-white tabular-nums">
                    {telemetry?.servoXValid ? formatAngle(telemetry.servoX) : '—'}
                  </p>
                </div>
                <div className="rounded-lg border border-solar-border bg-solar-bgSecondary p-3">
                  <span className="text-solar-muted">Vertical (Y)</span>
                  <p className="mt-1 font-display text-lg font-bold text-solar-white tabular-nums">
                    {telemetry?.servoYValid ? formatAngle(telemetry.servoY) : '—'}
                  </p>
                </div>
              </div>
            </div>

            <Link
              to="/tracking"
              className="mt-4 inline-flex items-center text-xs font-medium text-solar-green hover:underline"
            >
              Open Tracking Monitor →
            </Link>
          </div>

          {/* Card 2: Temperature Monitoring */}
          <div className="panel flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Thermometer className="h-4.5 w-4.5 text-solar-amber" aria-hidden="true" />
                  <h3 className="font-display text-base font-semibold text-solar-white">
                    Temperature Monitoring
                  </h3>
                  <InfoTooltip
                    text="The temperature measured by the connected sensors."
                    label="About temperature sensors"
                  />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-solar-border bg-solar-bgSecondary p-3">
                  <span className="block truncate text-[11px] text-solar-muted">
                    {settings.temp1Label}
                  </span>
                  <p className="mt-1 font-display text-xl font-bold text-solar-amber tabular-nums">
                    {telemetry?.temp1Valid
                      ? `${formatTempValue(telemetry.temp1, settings.tempUnit, 1)} °${settings.tempUnit}`
                      : '—'}
                  </p>
                  <span className="text-[10px] text-solar-muted">
                    {telemetry?.temp1Valid ? 'Valid' : 'Unavailable'}
                  </span>
                </div>
                <div className="rounded-lg border border-solar-border bg-solar-bgSecondary p-3">
                  <span className="block truncate text-[11px] text-solar-muted">
                    {settings.temp2Label}
                  </span>
                  <p className="mt-1 font-display text-xl font-bold text-solar-cyan tabular-nums">
                    {telemetry?.temp2Valid
                      ? `${formatTempValue(telemetry.temp2, settings.tempUnit, 1)} °${settings.tempUnit}`
                      : '—'}
                  </p>
                  <span className="text-[10px] text-solar-muted">
                    {telemetry?.temp2Valid ? 'Valid' : 'Unavailable'}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-solar-muted">
                Both digital probes share the OneWire bus on GPIO 4. Disconnected probes report
                unavailable instead of plotting invalid codes.
              </p>
            </div>

            <Link
              to="/monitoring"
              className="mt-4 inline-flex items-center text-xs font-medium text-solar-green hover:underline"
            >
              View Live Telemetry →
            </Link>
          </div>

          {/* Card 3: Cooling Control */}
          <div className="panel flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Droplets className="h-4.5 w-4.5 text-solar-green" aria-hidden="true" />
                  <h3 className="font-display text-base font-semibold text-solar-white">
                    Cooling Control
                  </h3>
                  <InfoTooltip
                    text="Shows whether the cooling pump is switched on or off."
                    label="About cooling pump"
                  />
                </div>
                <StatusPill variant={isPumpOn ? 'green' : isPumpOff ? 'neutral' : 'amber'}>
                  {isPumpOn ? 'Pump ON' : isPumpOff ? 'Pump OFF' : 'Unknown'}
                </StatusPill>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-solar-muted">
                <strong className="text-solar-white">Manual control only</strong> — automatic
                temperature-based cooling is not yet implemented in the current firmware.
              </p>

              {pumpWarning && (
                <p className="mt-2.5 rounded-lg border border-solar-amber/35 bg-solar-amber/10 p-2.5 text-[11px] text-solar-amber">
                  {pumpWarning}
                </p>
              )}

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={!canControlPump}
                  onClick={() => setPendingPumpAction(true)}
                  className="btn-primary py-2.5 text-xs"
                >
                  {pumpCommandPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Power className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  Turn Pump ON
                </button>
                <button
                  type="button"
                  disabled={!canControlPump}
                  onClick={() => setPendingPumpAction(false)}
                  className="btn-danger py-2.5 text-xs"
                >
                  {pumpCommandPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <PowerOff className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  Turn Pump OFF
                </button>
              </div>

              {!canControlPump && !pumpCommandPending && (
                <p className="mt-2 text-[11px] text-solar-red">
                  Connect ESP32 or switch to DEMO mode to test controls.
                </p>
              )}
            </div>

            <Link
              to="/cooling"
              className="mt-4 inline-flex items-center text-xs font-medium text-solar-green hover:underline"
            >
              Open Cooling Control Page →
            </Link>
          </div>
        </div>
      </section>

      {/* CHARTS — Clean separate Electrical & Temperature charts */}
      <div className="grid gap-6 xl:grid-cols-2">
        <TelemetryChart
          history={history}
          showVoltage={settings.chartShowVoltage}
          showCurrent={settings.chartShowCurrent}
          showPower={settings.chartShowPower}
          title="Electrical Performance"
          subtitle="Live Voltage (V), Power (W), and Current (A) on separate unit scales"
        />
        <TemperatureChart
          history={history}
          unit={settings.tempUnit}
          warningThresholdC={settings.tempWarningC}
          criticalThresholdC={settings.tempCriticalC}
          temp1Label={settings.temp1Label}
          temp2Label={settings.temp2Label}
          title="Temperature Comparison"
        />
      </div>

      {/* Expandable / Technical View details */}
      {(isTechnical || showAdvancedDetails) && (
        <div className="grid gap-6 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <SolarPanelVisualization telemetry={telemetry} mode={mode} />
          </div>
          <div className="xl:col-span-4">
            <SystemHealthPanel
              connectionStatus={connectionStatus}
              mode={mode}
              telemetry={telemetry}
              lastUpdateAt={lastUpdateAt}
              now={now}
              baseUrl={settings.baseUrl}
              sampleCount={history.length}
            />
          </div>
        </div>
      )}

      {!isTechnical && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setShowAdvancedDetails((v) => !v)}
            className="btn-secondary px-4 py-2 text-xs"
          >
            {showAdvancedDetails ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" /> Hide Technical Details
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" /> Show Technical Details &amp;
                System Health
              </>
            )}
          </button>
        </div>
      )}

      <ConfirmActionDialog
        open={pendingPumpAction !== null}
        title={pendingPumpAction ? 'Turn Cooling Pump ON?' : 'Turn Cooling Pump OFF?'}
        description={
          mode === 'demo'
            ? `This will toggle the SIMULATED pump state to ${
                pendingPumpAction ? 'ON' : 'OFF'
              } in DEMO mode. No hardware command will be sent.`
            : `This will send GET ${
                pendingPumpAction ? '/pump/on' : '/pump/off'
              } to ${settings.baseUrl} and re-read /json to verify the resulting pump state.`
        }
        confirmLabel={pendingPumpAction ? 'Yes, Turn ON' : 'Yes, Turn OFF'}
        variant={pendingPumpAction ? 'primary' : 'danger'}
        busy={pumpCommandPending}
        onConfirm={handleConfirmPump}
        onCancel={() => setPendingPumpAction(null)}
      />
    </DashboardLayout>
  );
}
