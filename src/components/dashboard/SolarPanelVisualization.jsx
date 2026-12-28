import { AlertCircle, Compass, Info } from 'lucide-react';
import { formatAngle } from '../../utils/formatters';
import { StatusPill } from '../common/StatusPill';

export function SolarPanelVisualization({ telemetry, mode, large = false }) {
  const hasX = telemetry?.servoXValid && telemetry.servoX !== null;
  const hasY = telemetry?.servoYValid && telemetry.servoY !== null;

  const servoX = hasX ? telemetry.servoX : 90;
  const servoY = hasY ? telemetry.servoY : 90;

  // Map 0..180 servo degrees to a clean illustrative CSS 3D rotation
  const rotateY = ((servoX - 90) / 90) * 34;
  const rotateX = ((90 - servoY) / 90) * 28 + 20;

  return (
    <div className="panel flex flex-col p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Compass className="h-4.5 w-4.5 text-solar-green" aria-hidden="true" />
          <h3 className="font-display text-base font-semibold text-solar-white">
            Dual-Axis Panel Orientation
          </h3>
        </div>
        <StatusPill variant={hasX && hasY ? (mode === 'demo' ? 'amber' : 'green') : 'neutral'}>
          {hasX && hasY
            ? mode === 'demo'
              ? 'Simulated Angles'
              : 'Live Servo Angles'
            : 'Awaiting Servo Data'}
        </StatusPill>
      </div>

      {/* 3D illustrative solar array viewport */}
      <div
        className={`relative mt-4 flex items-center justify-center overflow-hidden rounded-xl border border-solar-border bg-solar-bgSecondary bg-tech-grid bg-grid ${
          large ? 'min-h-[320px] sm:min-h-[380px]' : 'min-h-[240px]'
        }`}
        style={{ perspective: '900px' }}
      >
        {/* Subtle radial horizon glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(57,255,136,0.12),transparent_62%)]"
        />

        {/* Reference compass labels */}
        <span className="pointer-events-none absolute left-3 top-3 font-mono text-[10px] uppercase tracking-widest text-solar-muted">
          AZIMUTH (X): {hasX ? formatAngle(servoX) : '—'}
        </span>
        <span className="pointer-events-none absolute right-3 top-3 font-mono text-[10px] uppercase tracking-widest text-solar-muted">
          TILT (Y): {hasY ? formatAngle(servoY) : '—'}
        </span>

        {/* Illustrative panel assembly */}
        <div className="relative flex flex-col items-center">
          <div
            className="transition-transform duration-500 ease-out"
            style={{
              transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            <div
              className={`relative grid grid-cols-4 grid-rows-3 gap-1.5 rounded-lg border-2 border-solar-green/60 bg-[#0d1c16] p-2 shadow-[0_24px_48px_rgba(0,0,0,0.65),0_0_24px_rgba(57,255,136,0.18)] ${
                large ? 'h-44 w-64 sm:h-52 sm:w-80' : 'h-32 w-48 sm:h-36 sm:w-56'
              }`}
            >
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-[3px] border border-solar-cyan/25 bg-gradient-to-br from-[#102e29] via-[#0c1f1c] to-[#081513]"
                />
              ))}
              {/* Subtle sun reflection line */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-md bg-gradient-to-tr from-transparent via-solar-green/10 to-solar-cyan/10"
              />
            </div>
          </div>

          {/* Pedestal */}
          <div className="mt-2 h-8 w-2 rounded-full bg-gradient-to-b from-solar-border to-solar-bg" />
          <div className="h-2.5 w-20 rounded-full border border-solar-border bg-solar-elevated" />
        </div>
      </div>

      {/* Angle readout strip */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-3">
          <p className="text-[11px] uppercase tracking-wider text-solar-muted">X-Axis Servo (GPIO 18)</p>
          <p className="mt-1 font-display text-xl font-bold text-solar-white tabular-nums">
            {hasX ? formatAngle(servoX) : '—'}
          </p>
        </div>
        <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-3">
          <p className="text-[11px] uppercase tracking-wider text-solar-muted">Y-Axis Servo (GPIO 19)</p>
          <p className="mt-1 font-display text-xl font-bold text-solar-white tabular-nums">
            {hasY ? formatAngle(servoY) : '—'}
          </p>
        </div>
      </div>

      {/* LDR firmware transparency panel */}
      <div className="mt-3 rounded-xl border border-solar-border/80 bg-solar-bgSecondary/70 p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-solar-white">
            <AlertCircle className="h-3.5 w-3.5 text-solar-amber" aria-hidden="true" />
            Four LDR Sensors &amp; Tracking Flag
          </div>
          <span className="rounded-md border border-solar-amber/35 bg-solar-amber/10 px-1.5 py-0.5 text-[10px] font-medium text-solar-amber">
            Not available from firmware
          </span>
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
          {['LDR 1 (G32)', 'LDR 2 (G33)', 'LDR 3 (G34)', 'LDR 4 (G35)'].map((label) => (
            <div
              key={label}
              className="rounded-lg border border-dashed border-solar-border px-2.5 py-1.5 text-center"
            >
              <span className="block text-[10px] text-solar-muted">{label}</span>
              <span className="font-mono text-xs text-solar-muted/80">N/A</span>
            </div>
          ))}
        </div>
        <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed text-solar-muted">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-solar-cyan" aria-hidden="true" />
          Illustrative visualization driven by reported servo angles — not an exact digital twin of
          your physical linkage. Current <code>/json</code> API does not include raw LDR values or a
          tracking-enabled flag.
        </p>
      </div>
    </div>
  );
}
