import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, Eye, FlaskConical, Plug, Sliders } from 'lucide-react';
import { useDevice } from '../context/DeviceContext';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { ConfirmActionDialog } from '../components/common/ConfirmActionDialog';
import { InfoPanel } from '../components/ui/InfoPanel';
import { OpenTelemetryHero } from '../components/instruments/OpenTelemetryHero';
import { OpenElectricalChart } from '../components/instruments/OpenElectricalChart';
import { PolarTrackingStage } from '../components/instruments/PolarTrackingStage';
import { RadialThermalGauges } from '../components/instruments/RadialThermalGauges';
import { PumpControlStrip } from '../components/instruments/PumpControlStrip';
import { TemperatureChart } from '../components/charts/TemperatureChart';
import { SystemHealthPanel } from '../components/dashboard/SystemHealthPanel';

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
  const [showHealth, setShowHealth] = useState(false);

  const handleConfirmPump = async () => {
    const desired = pendingPumpAction;
    setPendingPumpAction(null);
    await setPump(desired);
  };

  return (
    <DashboardLayout
      title="Solar Control Workspace"
      subtitle={
        mode === 'demo'
          ? 'Simulated readings (DEMO mode)'
          : settings.baseUrl || 'No ESP32 device configured'
      }
      actions={
        <div
          className="inline-flex items-center gap-3 text-xs"
          role="group"
          aria-label="Dashboard view complexity"
        >
          <button
            type="button"
            onClick={() => updateSettings({ dashboardView: 'simple' })}
            aria-pressed={!isTechnical}
            className={`inline-flex items-center gap-1.5 border-b-2 pb-1 font-medium transition ${
              !isTechnical
                ? 'border-solar-green text-solar-white'
                : 'border-transparent text-solar-muted hover:text-solar-white'
            }`}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" /> Simple View
          </button>
          <button
            type="button"
            onClick={() => updateSettings({ dashboardView: 'technical' })}
            aria-pressed={isTechnical}
            className={`inline-flex items-center gap-1.5 border-b-2 pb-1 font-medium transition ${
              isTechnical
                ? 'border-solar-cyan text-solar-white'
                : 'border-transparent text-solar-muted hover:text-solar-white'
            }`}
          >
            <Sliders className="h-3.5 w-3.5" aria-hidden="true" /> Technical View
          </button>
        </div>
      }
    >
      {/* Honest unconfigured / error rails */}
      {mode === 'live' && !settings.baseUrl && (
        <InfoPanel
          tone="info"
          title="ESP32 Controller Not Configured"
          action={
            <>
              <Link to="/devices" className="btn-primary px-3.5 py-1.5 text-xs">
                <Plug className="h-3.5 w-3.5" aria-hidden="true" /> Configure ESP32
              </Link>
              <button
                type="button"
                onClick={() => setMode('demo')}
                className="btn-secondary px-3.5 py-1.5 text-xs"
              >
                <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" /> Try DEMO Mode
              </button>
            </>
          }
        >
          Waiting for device connection. LIVE mode never displays simulated values.
        </InfoPanel>
      )}

      {mode === 'live' && settings.baseUrl && lastError && (
        <InfoPanel
          tone="error"
          title="Unable to Reach ESP32 Telemetry API"
          action={
            <>
              <Link to="/devices#cors-guide" className="btn-secondary px-3.5 py-1.5 text-xs">
                Troubleshooting
              </Link>
              <button
                type="button"
                onClick={refreshNow}
                className="btn-secondary px-3.5 py-1.5 text-xs"
              >
                Retry
              </button>
            </>
          }
        >
          {lastError.message}
        </InfoPanel>
      )}

      {/* 1. Open Solar Instrumentation Centerpiece (Replaces 4 rectangular boxes) */}
      <OpenTelemetryHero
        compact
        telemetry={telemetry}
        connectionStatus={connectionStatus}
        mode={mode}
        settings={settings}
        lastUpdateAt={lastUpdateAt}
        now={now}
        eyebrow="ELECTRICAL & THERMAL OVERVIEW"
        title="Live Panel Output"
        subtitle="Primary power output flanked by voltage, current, and an integrated thermal scale."
      />

      {/* 2. Integrated Industrial Pump Control Strip */}
      <PumpControlStrip
        telemetry={telemetry}
        settings={settings}
        mode={mode}
        connectionStatus={connectionStatus}
        pumpCommandPending={pumpCommandPending}
        pumpWarning={pumpWarning}
        onRequestPump={(desired) => setPendingPumpAction(desired)}
      />

      {/* 3. Open Full-Width Electrical Chart */}
      <OpenElectricalChart history={history} height={270} />

      {/* 4. Polar Dual-Axis Tracking Stage & Shared Radial Thermal Section */}
      <section className="grid items-center gap-10 py-4 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-solar-border/70 pb-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-solar-cyan">
                Dual-Axis Orientation
              </p>
              <h2 className="font-display text-xl font-semibold text-solar-white">
                Polar Tracking Stage
              </h2>
            </div>
            <Link to="/tracking" className="font-mono text-[11px] text-solar-green hover:underline">
              Full Monitor →
            </Link>
          </div>

          <PolarTrackingStage telemetry={telemetry} mode={mode} />
        </div>

        <div className="flex flex-col gap-6 xl:col-span-5 xl:border-l xl:border-solar-border/70 xl:pl-10">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-solar-border/70 pb-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-solar-amber">
                Shared OneWire · GPIO 4
              </p>
              <h2 className="font-display text-xl font-semibold text-solar-white">
                Thermal Monitoring
              </h2>
            </div>
            <Link to="/monitoring" className="font-mono text-[11px] text-solar-green hover:underline">
              Telemetry →
            </Link>
          </div>

          <RadialThermalGauges telemetry={telemetry} settings={settings} />
        </div>
      </section>

      {/* 5. Temperature Comparison Trace */}
      <TemperatureChart
        history={history}
        unit={settings.tempUnit}
        warningThresholdC={settings.tempWarningC}
        criticalThresholdC={settings.tempCriticalC}
        temp1Label={settings.temp1Label}
        temp2Label={settings.temp2Label}
        title="Temperature Comparison Trace"
        height={240}
      />

      {/* 6. Technical View / Expandable System Health */}
      {(isTechnical || showHealth) && (
        <SystemHealthPanel
          connectionStatus={connectionStatus}
          mode={mode}
          telemetry={telemetry}
          lastUpdateAt={lastUpdateAt}
          now={now}
          baseUrl={settings.baseUrl}
          sampleCount={history.length}
        />
      )}

      {!isTechnical && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setShowHealth((v) => !v)}
            className="inline-flex items-center gap-1.5 border-b border-solar-border pb-1 font-mono text-[11px] uppercase tracking-wider text-solar-muted transition hover:border-solar-green hover:text-solar-white"
          >
            {showHealth ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" /> Hide System Health
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" /> Expand System Health &amp;
                Sensor Status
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
            ? `This will switch the SIMULATED pump state to ${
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
