import { ShieldAlert } from 'lucide-react';
import { HARDWARE_COMPONENTS } from '../data/hardwareData';
import { PublicLayout } from '../components/layout/PublicLayout';
import { DeviceComponentCard } from '../components/devices/DeviceComponentCard';
import { PinMappingTable } from '../components/devices/PinMappingTable';

export default function Components() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        {/* Heading */}
        <header className="max-w-3xl space-y-3">
          <span className="inline-block rounded-full border border-solar-green/35 bg-solar-green/10 px-3 py-1 text-xs font-medium text-solar-green">
            Hardware Architecture
          </span>
          <h1 className="font-display text-3xl font-bold text-solar-white sm:text-4xl">
            Device Components &amp; GPIO Reference
          </h1>
          <p className="text-sm leading-relaxed text-solar-muted sm:text-base">
            Every sensor, actuator, and driver referenced by the SolarSync ESP32 firmware — listed
            with its exact GPIO pin, role, operating principle, firmware status, and calibration
            considerations. Exact commercial part variants and supply ratings depend on your
            physical prototype.
          </p>
        </header>

        {/* Prominent electrical safety warning */}
        <div
          role="alert"
          className="flex items-start gap-3.5 rounded-2xl border border-solar-red/45 bg-solar-red/10 p-5"
        >
          <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-solar-red" aria-hidden="true" />
          <div className="space-y-1 text-xs leading-relaxed sm:text-sm">
            <h2 className="font-display font-semibold text-solar-white">
              Electrical Safety Warning — ESP32 Input Voltage Limits
            </h2>
            <p className="text-solar-white/85">
              ESP32 GPIO pins must <strong>never</strong> be exposed to voltages outside the
              board&apos;s permitted input range (3.3V logic). Always verify voltage-divider output
              levels under maximum open-circuit solar panel voltage (<span className="font-mono">Voc</span>)
              and confirm signal scaling on 5V sensor breakouts such as the ACS712 before wiring to
              ADC pins.
            </p>
          </div>
        </div>

        {/* Component Cards Grid */}
        <section aria-label="Hardware component list" className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {HARDWARE_COMPONENTS.map((comp) => (
            <DeviceComponentCard key={comp.id} component={comp} />
          ))}
        </section>

        {/* Pin mapping table */}
        <section>
          <PinMappingTable />
        </section>

        {/* High-level connection overview */}
        <section className="panel space-y-4 p-6">
          <h2 className="font-display text-xl font-semibold text-solar-white">
            Subsystem Connection Overview
          </h2>
          <div className="grid gap-4 text-sm md:grid-cols-4">
            <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-4">
              <p className="font-mono text-xs text-solar-green">Sensing (Inputs)</p>
              <ul className="mt-2 space-y-1 text-xs text-solar-muted">
                <li>• 4× LDR → GPIO 32–35</li>
                <li>• ACS712 → GPIO 36</li>
                <li>• V-Divider → GPIO 39</li>
                <li>• 2× DS18B20 → GPIO 4</li>
              </ul>
            </div>
            <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-4">
              <p className="font-mono text-xs text-solar-cyan">Controller Core</p>
              <ul className="mt-2 space-y-1 text-xs text-solar-muted">
                <li>• ESP32 Dev Board</li>
                <li>• Arduino-ESP32 Core 3.x</li>
                <li>• trackingStep() loop</li>
                <li>• Wi-Fi HTTP Port 80</li>
              </ul>
            </div>
            <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-4">
              <p className="font-mono text-xs text-solar-amber">Actuation (Outputs)</p>
              <ul className="mt-2 space-y-1 text-xs text-solar-muted">
                <li>• X-Servo PWM → GPIO 18</li>
                <li>• Y-Servo PWM → GPIO 19</li>
                <li>• MOSFET Pump → GPIO 13</li>
                <li>• Fan → No firmware pin</li>
              </ul>
            </div>
            <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-4">
              <p className="font-mono text-xs text-solar-green">Web Telemetry</p>
              <ul className="mt-2 space-y-1 text-xs text-solar-muted">
                <li>• GET /json (telemetry)</li>
                <li>• GET /pump/on</li>
                <li>• GET /pump/off</li>
                <li>• CORS headers required</li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
