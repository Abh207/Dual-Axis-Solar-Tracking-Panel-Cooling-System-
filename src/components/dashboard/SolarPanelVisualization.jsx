import { AlertCircle, Compass, Info } from 'lucide-react';
import { formatAngle } from '../../utils/formatters';
import { StatusPill } from '../common/StatusPill';

export function SolarPanelVisualization({ telemetry, mode, large = false }) {
  const hasX = telemetry?.servoXValid && telemetry.servoX !== null;
  const hasY = telemetry?.servoYValid && telemetry.servoY !== null;

  const servoX = hasX ? telemetry.servoX : 90;
  const servoY = hasY ? telemetry.servoY : 90;

  const rotateY = ((servoX - 90) / 90) * 34;
  const rotateX = ((90 - servoY) / 90) * 28 + 20;

  return (
    <section className="overflow-hidden rounded-lg border border-solar-border bg-solar-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-solar-border bg-solar-bgSecondary px-5 py-3">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-solar-cyan" aria-hidden="true" />
          <h3 className="font-display text-sm font-semibold text-solar-white">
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

      {/* Wide side-by-side instrument layout */}
      <div className="grid lg:grid-cols-12">
        <div
          className={`relative flex items-center justify-center overflow-hidden bg-[#090e0b] bg-tech-grid bg-grid lg:col-span-7 ${
            large ? 'min-h-[310px] sm:min-h-[360px]' : 'min-h-[250px]'
          }`}
          style={{ perspective: '900px' }}
        >
          <span className="pointer-events-none absolute left-3 top-3 font-mono text-[10px] uppercase tracking-widest text-solar-muted">
            AZIMUTH: {hasX ? formatAngle(servoX) : '—'}
          </span>
          <span className="pointer-events-none absolute right-3 top-3 font-mono text-[10px] uppercase tracking-widest text-solar-muted">
            TILT: {hasY ? formatAngle(servoY) : '—'}
          </span>

          <div className="relative flex flex-col items-center">
            <div
              className="transition-transform duration-500 ease-out"
              style={{
                transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
                transformStyle: 'preserve-3d',
              }}
            >
              <div
                className={`grid grid-cols-4 grid-rows-3 gap-1.5 rounded-md border border-solar-green/60 bg-[#0b1914] p-2 shadow-[0_24px_42px_rgba(0,0,0,0.68)] ${
                  large ? 'h-44 w-64 sm:h-52 sm:w-80' : 'h-32 w-48 sm:h-36 sm:w-56'
                }`}
              >
                {Array.from({ length: 12 }).map((_, i) => (
                  <div
                    key={i}
                    className="rounded-[2px] border border-solar-cyan/25 bg-gradient-to-br from-[#102e29] to-[#081513]"
                  />
                ))}
              </div>
            </div>
            <div className="mt-2 h-8 w-2 rounded-full bg-gradient-to-b from-solar-border to-solar-bg" />
            <div className="h-2 w-20 rounded-full border border-solar-border bg-solar-elevated" />
          </div>
        </div>

        {/* Right telemetry column — separated with hairline rules, no nested box soup */}
        <div className="flex flex-col justify-between divide-y divide-solar-border border-t border-solar-border lg:col-span-5 lg:border-l lg:border-t-0">
          <div className="grid grid-cols-2 divide-x divide-solar-border">
            <div className="p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-solar-muted">
                Servo X · G18
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-solar-white tabular-nums">
                {hasX ? formatAngle(servoX) : '—'}
              </p>
              <div className="mt-2 h-1 w-full bg-solar-border">
                <div
                  className="h-full bg-solar-green transition-all duration-300"
                  style={{ width: `${hasX ? (servoX / 180) * 100 : 0}%` }}
                />
              </div>
            </div>
            <div className="p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-solar-muted">
                Servo Y · G19
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-solar-white tabular-nums">
                {hasY ? formatAngle(servoY) : '—'}
              </p>
              <div className="mt-2 h-1 w-full bg-solar-border">
                <div
                  className="h-full bg-solar-cyan transition-all duration-300"
                  style={{ width: `${hasY ? (servoY / 180) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>

          <div className="p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-medium text-solar-white">
                <AlertCircle className="h-3.5 w-3.5 text-solar-amber" aria-hidden="true" />
                LDR Quadrant Array
              </span>
              <span className="font-mono text-[10px] text-solar-amber">
                Not available from firmware
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-4 divide-x divide-solar-border border border-dashed border-solar-border text-center">
              {['G32', 'G33', 'G34', 'G35'].map((pin) => (
                <div key={pin} className="py-1.5">
                  <span className="block font-mono text-[9px] text-solar-muted">{pin}</span>
                  <span className="font-mono text-[11px] text-solar-muted/75">N/A</span>
                </div>
              ))}
            </div>
          </div>

          <p className="flex items-start gap-2 bg-solar-bgSecondary/60 p-4 text-[11px] leading-relaxed text-solar-muted">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-solar-cyan" aria-hidden="true" />
            Illustrative angle representation only — not an exact digital twin of your physical
            mount.
          </p>
        </div>
      </div>
    </section>
  );
}
