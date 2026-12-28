import { Droplets, Loader2, Power, PowerOff } from 'lucide-react';
import { formatTempValue } from '../../utils/formatters';

/**
 * Compact industrial horizontal control strip for manual water pump actuation (GPIO 13).
 */
export function PumpControlStrip({
  telemetry,
  settings,
  mode,
  connectionStatus,
  pumpCommandPending,
  pumpWarning,
  onRequestPump,
}) {
  const canControl =
    !pumpCommandPending &&
    (mode === 'demo' ||
      (Boolean(settings.baseUrl) &&
        connectionStatus !== 'disconnected' &&
        connectionStatus !== 'unconfigured'));

  const isPumpOn = telemetry?.pumpValid && telemetry?.pump === 1;
  const isPumpOff = telemetry?.pumpValid && telemetry?.pump === 0;

  return (
    <section
      aria-label="Cooling pump control"
      className="border-y border-solar-border bg-[#0c120e] px-5 py-6 sm:px-6"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: System identity + live pump status */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <Droplets
              className={`h-4 w-4 ${isPumpOn ? 'text-solar-green' : 'text-solar-muted'}`}
              aria-hidden="true"
            />
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-solar-muted">
              Cooling System · GPIO 13
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="font-display text-xl font-semibold text-solar-white">
              Water Pump Control
            </h3>
            <span
              className={`inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase ${
                pumpCommandPending
                  ? 'text-solar-cyan'
                  : isPumpOn
                  ? 'text-solar-green'
                  : isPumpOff
                  ? 'text-solar-muted'
                  : 'text-solar-amber'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  pumpCommandPending
                    ? 'bg-solar-cyan animate-pulse'
                    : isPumpOn
                    ? 'bg-solar-green'
                    : isPumpOff
                    ? 'bg-solar-muted/60'
                    : 'bg-solar-amber'
                }`}
                aria-hidden="true"
              />
              {pumpCommandPending
                ? 'Command Pending'
                : isPumpOn
                ? 'Pump ON'
                : isPumpOff
                ? 'Pump OFF'
                : 'State Unverified'}
            </span>
          </div>
          <p className="text-xs text-solar-muted">
            Manual control only — automatic temperature-based cooling is not yet implemented in
            firmware.
            {mode === 'demo' && (
              <span className="ml-1 font-medium text-solar-amber">
                (DEMO: simulated locally, zero hardware requests.)
              </span>
            )}
          </p>
        </div>

        {/* Middle: compact temperature reference */}
        <div className="flex items-center gap-6 border-y border-solar-border/70 py-3 lg:border-x lg:border-y-0 lg:px-6 lg:py-0">
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-solar-muted">
              {settings.temp1Label}
            </span>
            <span className="font-mono text-lg font-semibold text-solar-amber tabular-nums">
              {telemetry?.temp1Valid
                ? `${formatTempValue(telemetry.temp1, settings.tempUnit, 1)}°${settings.tempUnit}`
                : '—'}
            </span>
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-wider text-solar-muted">
              {settings.temp2Label}
            </span>
            <span className="font-mono text-lg font-semibold text-solar-cyan tabular-nums">
              {telemetry?.temp2Valid
                ? `${formatTempValue(telemetry.temp2, settings.tempUnit, 1)}°${settings.tempUnit}`
                : '—'}
            </span>
          </div>
        </div>

        {/* Right: Tactile industrial ON / OFF segmented buttons */}
        <div className="flex flex-col items-start gap-2 lg:items-end">
          <div className="inline-flex overflow-hidden rounded-md border border-solar-border bg-solar-bg">
            <button
              type="button"
              disabled={!canControl}
              onClick={() => onRequestPump(true)}
              className={`inline-flex items-center gap-2 border-r border-solar-border px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition ${
                isPumpOn
                  ? 'bg-solar-green text-solar-bg'
                  : 'text-solar-white hover:bg-solar-green/15 hover:text-solar-green'
              } disabled:cursor-not-allowed disabled:opacity-45`}
            >
              {pumpCommandPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Power className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              ON
            </button>
            <button
              type="button"
              disabled={!canControl}
              onClick={() => onRequestPump(false)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition ${
                isPumpOff
                  ? 'bg-solar-elevated text-solar-white'
                  : 'text-solar-muted hover:bg-solar-elevated/80 hover:text-solar-white'
              } disabled:cursor-not-allowed disabled:opacity-45`}
            >
              {pumpCommandPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <PowerOff className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              OFF
            </button>
          </div>
          {!canControl && !pumpCommandPending && (
            <span className="text-[11px] text-solar-red">
              Connect ESP32 or switch to DEMO mode to enable controls.
            </span>
          )}
        </div>
      </div>

      {pumpWarning && (
        <p role="alert" className="mt-4 border-l-2 border-solar-amber pl-3 text-xs text-solar-amber">
          {pumpWarning}
        </p>
      )}
    </section>
  );
}
