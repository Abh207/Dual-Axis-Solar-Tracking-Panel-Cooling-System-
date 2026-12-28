import { ShieldAlert } from 'lucide-react';
import { HARDWARE_COMPONENTS } from '../data/hardwareData';
import { PublicLayout } from '../components/layout/PublicLayout';
import { PinMappingTable } from '../components/devices/PinMappingTable';
import { SectionHeader } from '../components/ui/SectionHeader';
import { HardwareCard } from '../components/ui/HardwareCard';
import { InfoPanel } from '../components/ui/InfoPanel';

export default function Components() {
  const byId = (id) => HARDWARE_COMPONENTS.find((c) => c.id === id);

  const esp32 = byId('esp32');
  const sensors = ['ldr-array', 'ds18b20', 'acs712', 'voltage-divider'].map(byId).filter(Boolean);
  const tracking = ['servo-x', 'servo-y'].map(byId).filter(Boolean);
  const cooling = ['mosfet-driver', 'water-pump', 'cooling-fan'].map(byId).filter(Boolean);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
        <header className="max-w-3xl border-b border-solar-border pb-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-solar-green">
            Hardware Catalogue
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-solar-white sm:text-5xl">
            Components &amp; GPIO Reference
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-solar-muted sm:text-base">
            Every sensor, actuator, and driver configured in the SolarSync ESP32 firmware — organized
            by subsystem with realistic hardware imagery, clean schematics, exact GPIO mappings, and
            expandable safety notes.
          </p>
        </header>

        {/* Prominent electrical safety rail */}
        <InfoPanel
          tone="error"
          title="Electrical Safety Warning — ESP32 3.3V Input Limits"
          className="py-4"
        >
          <div className="flex items-start gap-2">
            <ShieldAlert className="mt-0.5 hidden h-4 w-4 shrink-0 text-solar-red sm:block" aria-hidden="true" />
            <p className="text-solar-white/85">
              ESP32 GPIO pins must <strong>never</strong> be exposed to voltages outside the
              board&apos;s permitted input range (3.3V logic). Always verify voltage-divider output
              levels under maximum open-circuit panel voltage (<span className="font-mono">Voc</span>)
              and confirm signal scaling on 5V breakouts such as the ACS712 before connecting to ADC
              pins.
            </p>
          </div>
        </InfoPanel>

        {/* 01 Featured ESP32 Controller */}
        <section className="space-y-5">
          <SectionHeader
            index="01"
            eyebrow="Core Microcontroller"
            title="Central Processing & HTTP Server"
          />
          {esp32 && <HardwareCard component={esp32} variant="featured" />}
        </section>

        {/* 02 Sensor Suite */}
        <section className="space-y-5">
          <SectionHeader
            index="02"
            eyebrow="Input Subsystems"
            title="Optical, Thermal & Electrical Sensors"
            subtitle="Mix of real probe/module photography and technical circuit schematics. Click View Details on any component."
          />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {sensors.map((comp) => (
              <HardwareCard key={comp.id} component={comp} />
            ))}
          </div>
        </section>

        {/* 03 Servo & Tracking Actuators */}
        <section className="space-y-5">
          <SectionHeader
            index="03"
            eyebrow="Dual-Axis Tracking"
            title="Servo Actuation Stage"
            subtitle="Driven automatically via PWM inside the firmware trackingStep() routine."
          />
          <div className="grid gap-5 md:grid-cols-2">
            {tracking.map((comp) => (
              <HardwareCard key={comp.id} component={comp} />
            ))}
          </div>
        </section>

        {/* 04 Cooling Hardware */}
        <section className="space-y-5">
          <SectionHeader
            index="04"
            eyebrow="Thermal Management"
            title="Cooling Driver & Hardware"
            subtitle="Manual ON/OFF control on GPIO 13; independent fan control is not implemented in current firmware."
          />
          <div className="grid gap-5 md:grid-cols-3">
            {cooling.map((comp) => (
              <HardwareCard key={comp.id} component={comp} />
            ))}
          </div>
        </section>

        {/* 05 Pin Map Table */}
        <section className="space-y-5">
          <SectionHeader
            index="05"
            eyebrow="Wiring Specification"
            title="ESP32 GPIO Pin Mapping Table"
          />
          <PinMappingTable />
        </section>
      </div>
    </PublicLayout>
  );
}
