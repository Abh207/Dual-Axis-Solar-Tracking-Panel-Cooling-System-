import { useState } from 'react';
import { Fan } from 'lucide-react';
import { useDevice } from '../context/DeviceContext';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { ConfirmActionDialog } from '../components/common/ConfirmActionDialog';
import { TemperatureChart } from '../components/charts/TemperatureChart';
import { PumpControlStrip } from '../components/instruments/PumpControlStrip';
import { RadialThermalGauges } from '../components/instruments/RadialThermalGauges';
import { InfoPanel } from '../components/ui/InfoPanel';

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

  const [pendingAction, setPendingAction] = useState(null);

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
      {/* Dedicated industrial control strip */}
      <PumpControlStrip
        telemetry={telemetry}
        settings={settings}
        mode={mode}
        connectionStatus={connectionStatus}
        pumpCommandPending={pumpCommandPending}
        pumpWarning={pumpWarning}
        onRequestPump={(desired) => setPendingAction(desired)}
      />

      {/* Open dual radial thermal gauges */}
      <section className="py-4">
        <RadialThermalGauges telemetry={telemetry} settings={settings} />
      </section>

      {/* Thermal trend chart */}
      <TemperatureChart
        history={history}
        unit={settings.tempUnit}
        warningThresholdC={settings.tempWarningC}
        criticalThresholdC={settings.tempCriticalC}
        temp1Label={settings.temp1Label}
        temp2Label={settings.temp2Label}
        title="Cooling Thermal Response"
        height={290}
      />

      {/* Open status & planned feature footnotes */}
      <div className="grid gap-5 md:grid-cols-2">
        <InfoPanel tone="warn" title="Automatic Cooling — Planned Feature">
          Current firmware supports <strong>manual pump control only</strong>. Automatic
          temperature-based cooling requires firmware thresholds, hysteresis bands, and DS18B20
          failure fail-safes (<code className="font-mono">-127°C</code>).
        </InfoPanel>

        <InfoPanel tone="info" title="Independent Fan Control">
          <span className="inline-flex items-center gap-1.5">
            <Fan className="h-3.5 w-3.5 text-solar-cyan" aria-hidden="true" />
            Not implemented in current ESP32 firmware or HTTP API endpoints. Only GPIO 13 (pump) is
            remotely switchable.
          </span>
        </InfoPanel>
      </div>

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
              } to your ESP32 (${settings.baseUrl}) and verify GPIO 13 state via /json. Confirm water availability before energizing.`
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
