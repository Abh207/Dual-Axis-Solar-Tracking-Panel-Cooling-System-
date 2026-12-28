import { AlertCircle, Code2, Compass, Info, ShieldCheck } from 'lucide-react';
import { useDevice } from '../context/DeviceContext';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { StatusPill } from '../components/common/StatusPill';
import { SolarPanelVisualization } from '../components/dashboard/SolarPanelVisualization';
import { ServoAngleCard } from '../components/dashboard/ServoAngleCard';

export default function Tracking() {
  const { telemetry, mode, connectionStatus } = useDevice();

  return (
    <DashboardLayout
      title="Solar Tracking Monitor"
      subtitle="Read-only telemetry monitor for automatic firmware trackingStep() control"
    >
      {/* Informative firmware constraint notice */}
      <div className="panel flex items-start gap-3 border-solar-cyan/30 bg-solar-cyan/5 p-4 text-xs leading-relaxed text-solar-muted">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-solar-cyan" aria-hidden="true" />
        <div>
          <strong className="text-solar-white">Monitor-Only Under Current Firmware:</strong> The
          existing ESP32 firmware adjusts X/Y servo angles automatically inside{' '}
          <code className="font-mono text-solar-cyan">trackingStep()</code> and does not expose
          endpoints for manual positioning or pausing tracking. No simulated manual control buttons
          are rendered.
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <SolarPanelVisualization telemetry={telemetry} mode={mode} large />
        </div>

        <div className="space-y-4 xl:col-span-4">
          <ServoAngleCard
            label="X-Axis Servo (Azimuth)"
            axisLabel="0°–180° PWM"
            value={telemetry?.servoX}
            valid={Boolean(telemetry?.servoXValid)}
            reason={telemetry?.servoXReason}
            gpio="GPIO 18"
          />
          <ServoAngleCard
            label="Y-Axis Servo (Elevation)"
            axisLabel="0°–180° PWM"
            value={telemetry?.servoY}
            valid={Boolean(telemetry?.servoYValid)}
            reason={telemetry?.servoYReason}
            gpio="GPIO 19"
          />

          <div className="panel space-y-3 p-5">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-solar-white">
                <ShieldCheck className="h-4 w-4 text-solar-green" aria-hidden="true" />
                Tracking System Health
              </h3>
              <StatusPill variant={connectionStatus === 'connected' ? 'green' : mode === 'demo' ? 'amber' : 'neutral'}>
                {connectionStatus === 'connected' ? 'Online' : mode === 'demo' ? 'Demo' : 'Idle'}
              </StatusPill>
            </div>
            <ul className="space-y-2 text-xs">
              <li className="flex justify-between">
                <span className="text-solar-muted">Servo X Readback</span>
                <span className={telemetry?.servoXValid ? 'text-solar-green' : 'text-solar-red'}>
                  {telemetry?.servoXValid ? 'Valid' : 'Unavailable'}
                </span>
              </li>
              <li className="flex justify-between">
                <span className="text-solar-muted">Servo Y Readback</span>
                <span className={telemetry?.servoYValid ? 'text-solar-green' : 'text-solar-red'}>
                  {telemetry?.servoYValid ? 'Valid' : 'Unavailable'}
                </span>
              </li>
              <li className="flex justify-between">
                <span className="text-solar-muted">LDR Quadrant Telemetry</span>
                <span className="text-solar-amber">Not in /json</span>
              </li>
              <li className="flex justify-between">
                <span className="text-solar-muted">Tracking-Enabled Flag</span>
                <span className="text-solar-amber">Not in /json</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Firmware Expansion Required */}
      <section className="panel space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Code2 className="h-5 w-5 text-solar-amber" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-solar-white">
              Firmware Expansion Required
            </h2>
          </div>
          <StatusPill variant="amber" icon={AlertCircle}>
            Future Enhancement
          </StatusPill>
        </div>

        <p className="text-sm leading-relaxed text-solar-muted">
          To enable richer tracking diagnostics and safe manual override from SolarSync, extend your
          ESP32 Arduino sketch with documented endpoints and JSON fields:
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-solar-white">
              <Compass className="h-4 w-4 text-solar-cyan" aria-hidden="true" />
              Extended /json Fields
            </h3>
            <pre className="mt-2 overflow-x-auto rounded-lg border border-solar-border bg-solar-bg p-3 font-mono text-[11px] text-solar-green">
{`{
  "ldrTL": 0,
  "ldrTR": 0,
  "ldrBL": 0,
  "ldrBR": 0,
  "trackingEnabled": true
}`}
            </pre>
          </div>
          <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-4">
            <h3 className="text-sm font-semibold text-solar-white">Optional Future Endpoints</h3>
            <ul className="mt-2 space-y-2 text-xs text-solar-muted">
              <li>
                <code className="font-mono text-solar-cyan">POST /tracking/mode</code> — Switch
                between auto and manual mode safely.
              </li>
              <li>
                <code className="font-mono text-solar-cyan">POST /servo/set</code> — Set clamped
                X/Y angles with mechanical limit validation and watchdog timeout.
              </li>
              <li>
                <strong className="text-solar-white">Security:</strong> Protect any actuator
                endpoint before exposing beyond a trusted local network.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </DashboardLayout>
  );
}
