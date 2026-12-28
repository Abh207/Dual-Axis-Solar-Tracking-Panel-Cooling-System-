import { Code2, ShieldCheck } from 'lucide-react';
import { useDevice } from '../context/DeviceContext';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { StatusPill } from '../components/common/StatusPill';
import { PolarTrackingStage } from '../components/instruments/PolarTrackingStage';
import { InfoPanel } from '../components/ui/InfoPanel';

export default function Tracking() {
  const { telemetry, mode } = useDevice();

  return (
    <DashboardLayout
      title="Solar Tracking Monitor"
      subtitle="Read-only telemetry stage for automatic firmware trackingStep() control"
    >
      <InfoPanel tone="info" title="Monitor-Only Under Current Firmware">
        The existing ESP32 firmware adjusts X/Y servo angles automatically inside{' '}
        <code className="font-mono text-solar-cyan">trackingStep()</code> and exposes no endpoints
        for manual positioning or pausing tracking. No simulated manual controls are rendered.
      </InfoPanel>

      {/* Large open polar coordinate tracking stage */}
      <section className="border-y border-solar-border/80 bg-[#090e0b] py-8 sm:py-10">
        <PolarTrackingStage telemetry={telemetry} mode={mode} large />
      </section>

      {/* Open hairline specifications row */}
      <section className="grid divide-y divide-solar-border border-b border-solar-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        <div className="py-4 sm:pr-6">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-solar-muted">
            X-Axis Servo
          </span>
          <p className="mt-1 font-mono text-sm font-semibold text-solar-green">GPIO 18 · PWM</p>
          <p className="mt-0.5 text-xs text-solar-muted">
            {telemetry?.servoXValid ? `${Math.round(telemetry.servoX)}° reported` : 'Unavailable'}
          </p>
        </div>
        <div className="py-4 sm:pl-6 lg:px-6">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-solar-muted">
            Y-Axis Servo
          </span>
          <p className="mt-1 font-mono text-sm font-semibold text-solar-cyan">GPIO 19 · PWM</p>
          <p className="mt-0.5 text-xs text-solar-muted">
            {telemetry?.servoYValid ? `${Math.round(telemetry.servoY)}° reported` : 'Unavailable'}
          </p>
        </div>
        <div className="py-4 sm:pr-6 lg:px-6">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-solar-muted">
            4× LDR Sensors
          </span>
          <p className="mt-1 font-mono text-sm font-semibold text-solar-amber">G32–G35 · ADC1</p>
          <p className="mt-0.5 text-xs text-solar-muted">Not exposed in /json</p>
        </div>
        <div className="py-4 sm:pl-6">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-solar-muted">
            Tracking Flag
          </span>
          <p className="mt-1 font-mono text-sm font-semibold text-solar-amber">Unexposed</p>
          <p className="mt-0.5 text-xs text-solar-muted">Requires firmware update</p>
        </div>
      </section>

      {/* Firmware Expansion Required — open horizontal split */}
      <section className="grid gap-8 pt-2 md:grid-cols-12">
        <div className="space-y-3 md:col-span-5">
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-solar-amber" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-solar-white">
              Firmware Expansion Required
            </h2>
          </div>
          <StatusPill variant="amber">Future Enhancement</StatusPill>
          <p className="text-sm leading-relaxed text-solar-muted">
            Extend the ESP32 sketch with explicit LDR quadrant values and a tracking-enabled flag
            before adding manual override controls to the UI.
          </p>
          <p className="flex items-center gap-1.5 text-xs text-solar-white/85">
            <ShieldCheck className="h-3.5 w-3.5 text-solar-green" aria-hidden="true" />
            Authenticate actuator endpoints prior to non-LAN exposure.
          </p>
        </div>

        <div className="md:col-span-7">
          <pre className="overflow-x-auto border-l-2 border-solar-green/50 bg-[#0c120e] p-4 font-mono text-xs text-solar-green">
{`// Suggested future /json extension
{
  "ldrTL": 0,
  "ldrTR": 0,
  "ldrBL": 0,
  "ldrBR": 0,
  "trackingEnabled": true
}`}
          </pre>
        </div>
      </section>
    </DashboardLayout>
  );
}
