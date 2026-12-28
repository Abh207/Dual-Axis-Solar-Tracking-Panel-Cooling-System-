import { useState } from 'react';
import {
  AlertTriangle,
  Droplets,
  Fan,
  Info,
  Loader2,
  Power,
  PowerOff,
  Thermometer,
} from 'lucide-react';
import { useDevice } from '../context/DeviceContext';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { ConfirmActionDialog } from '../components/common/ConfirmActionDialog';
import { StatusPill } from '../components/common/StatusPill';
import { TemperatureCard } from '../components/dashboard/TemperatureCard';
import { TemperatureChart } from '../components/charts/TemperatureChart';

export default function Cooling() {
  const {
    settings,
    mode,
    telemetry,
    history,
    connectionStatus,
    pumpCommandPending,
    pumpWarning,
    setPump,
  } = useDevice();

  const [pendingAction, setPendingAction] = useState(null); // null | true (ON) | false (OFF)

  const canControl =
    !pumpCommandPending && (mode === 'demo' || (Boolean(settings.baseUrl) && connectionStatus !== 'disconnected' && connectionStatus !== 'unconfigured'));

  const isPumpOn = telemetry?.pumpValid && telemetry?.pump === 1;
  const isPumpOff = telemetry?.pumpValid && telemetry?.pump === 0;

  const handleConfirm = async () => {
    const desired = pendingAction;
    setPendingAction(null);
    await setPump(desired);
  };

  return (
    <DashboardLayout
      title="Cooling Control"
      subtitle="Manual water pump control (GPIO 13 via MOSFET) with post-command /json verification"
    >
      {/* Warning / uncertainty banner */}
      {pumpWarning && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-solar-amber/45 bg-solar-amber/10 p-4 text-xs leading-relaxed text-solar-amber"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <strong className="font-semibold">Pump Control Notice:</strong> {pumpWarning}
          </div>
        </div>
      )}

      {/* Control panel + temperatures */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="panel flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border ${
                    isPumpOn
                      ? 'border-solar-green/40 bg-solar-green/15 text-solar-green shadow-glow-sm'
                      : 'border-solar-border bg-solar-elevated text-solar-muted'
                  }`}
                >
                  <Droplets className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-semibold text-solar-white">
                    Water Pump Control
                  </h2>
                  <p className="font-mono text-xs text-solar-muted">GPIO 13 • Manual Mode</p>
                </div>
              </div>

              <StatusPill
                variant={isPumpOn ? 'green' : isPumpOff ? 'neutral' : 'amber'}
              >
                {isPumpOn ? 'ON' : isPumpOff ? 'OFF' : 'UNKNOWN'}
              </StatusPill>
            </div>

            <div className="mt-5 rounded-xl border border-solar-border bg-solar-bgSecondary p-4 text-xs leading-relaxed text-solar-muted">
              {mode === 'demo' ? (
                <p>
                  <strong className="text-solar-amber">DEMO Mode Active:</strong> Switching the
                  pump updates simulated state locally only. No HTTP request will be sent to any
                  ESP32 device.
                </p>
              ) : (
                <p>
                  Commands issue <code className="font-mono text-solar-cyan">GET /pump/on</code> or{' '}
                  <code className="font-mono text-solar-cyan">GET /pump/off</code> to{' '}
                  <span className="font-mono text-solar-white">
                    {settings.baseUrl || '(not configured)'}
                  </span>
                  , then immediately re-read <code className="font-mono text-solar-green">/json</code>{' '}
                  to verify the actual pump state.
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={!canControl}
                onClick={() => setPendingAction(true)}
                className="btn-primary py-3"
              >
                {pumpCommandPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Power className="h-4 w-4" aria-hidden="true" />
                )}
                Turn Pump ON
              </button>
              <button
                type="button"
                disabled={!canControl}
                onClick={() => setPendingAction(false)}
                className="btn-danger py-3"
              >
                {pumpCommandPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <PowerOff className="h-4 w-4" aria-hidden="true" />
                )}
                Turn Pump OFF
              </button>
            </div>

            {!canControl && !pumpCommandPending && (
              <p className="text-center text-xs text-solar-red">
                Controls disabled while ESP32 is disconnected or unconfigured in LIVE mode.
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
          <TemperatureCard
            label="Temperature Sensor 1"
            value={telemetry?.temp1}
            valid={Boolean(telemetry?.temp1Valid)}
            reason={telemetry?.temp1Reason}
            warning={telemetry?.temp1Warning}
            unit={settings.tempUnit}
            warningThresholdC={settings.tempWarningC}
            criticalThresholdC={settings.tempCriticalC}
          />
          <TemperatureCard
            label="Temperature Sensor 2"
            value={telemetry?.temp2}
            valid={Boolean(telemetry?.temp2Valid)}
            reason={telemetry?.temp2Reason}
            warning={telemetry?.temp2Warning}
            unit={settings.tempUnit}
            warningThresholdC={settings.tempWarningC}
            criticalThresholdC={settings.tempCriticalC}
          />

          <div className="panel p-5 sm:col-span-2">
            <div className="flex items-start gap-3">
              <Fan className="mt-0.5 h-5 w-5 shrink-0 text-solar-cyan" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-semibold text-solar-white">
                  Cooling Fan Control Status
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-solar-muted">
                  The current ESP32 firmware controls only the water pump via GPIO 13. Independent
                  fan control is <strong className="text-solar-white">not implemented</strong> in
                  firmware or API endpoints.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Thermal trend chart */}
      <TemperatureChart
        history={history}
        unit={settings.tempUnit}
        warningThresholdC={settings.tempWarningC}
        criticalThresholdC={settings.tempCriticalC}
        title="Cooling Thermal Response Chart"
      />

      {/* Planned automatic cooling card */}
      <section className="panel space-y-3 border-solar-amber/30 bg-solar-amber/5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Thermometer className="h-5 w-5 text-solar-amber" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-solar-white">
              Automatic Cooling — Planned Feature
            </h2>
          </div>
          <StatusPill variant="amber">Not Yet Implemented</StatusPill>
        </div>
        <p className="text-sm leading-relaxed text-solar-muted">
          The current firmware supports <strong className="text-solar-white">manual pump control only</strong>.
          Automatic temperature-based cooling requires a firmware update that implements:
        </p>
        <ul className="grid gap-2 text-xs text-solar-muted sm:grid-cols-3">
          <li className="rounded-xl border border-solar-border bg-solar-card p-3">
            <strong className="block text-solar-white">Temperature Thresholds</strong>
            Configurable ON/OFF setpoints tuned for your panel prototype.
          </li>
          <li className="rounded-xl border border-solar-border bg-solar-card p-3">
            <strong className="block text-solar-white">Hysteresis Band</strong>
            Prevents rapid pump cycling around a single threshold value.
          </li>
          <li className="rounded-xl border border-solar-border bg-solar-card p-3">
            <strong className="block text-solar-white">Sensor Failure Handling</strong>
            Safe fallback when DS18B20 returns <code className="font-mono">-127°C</code> or stalls.
          </li>
        </ul>
        <p className="flex items-center gap-1.5 text-xs text-solar-muted">
          <Info className="h-3.5 w-3.5 text-solar-cyan" aria-hidden="true" />
          Never run the water pump dry during manual testing.
        </p>
      </section>

      {/* Confirmation dialog */}
      <ConfirmActionDialog
        open={pendingAction !== null}
        title={pendingAction ? 'Turn Cooling Pump ON?' : 'Turn Cooling Pump OFF?'}
        description={
          mode === 'demo'
            ? `This will switch the SIMULATED pump state to ${
                pendingAction ? 'ON' : 'OFF'
              } in DEMO mode. No physical hardware will be affected.`
            : `This will send GET ${
                pendingAction ? '/pump/on' : '/pump/off'
              } to your ESP32 (${settings.baseUrl}) and verify GPIO 13 state via /json. Confirm safe water availability before energizing the pump.`
        }
        confirmLabel={pendingAction ? 'Yes, Turn ON' : 'Yes, Turn OFF'}
        variant={pendingAction ? 'primary' : 'danger'}
        busy={pumpCommandPending}
        onConfirm={handleConfirm}
        onCancel={() => setPendingAction(null)}
      />
    </DashboardLayout>
  );
}
