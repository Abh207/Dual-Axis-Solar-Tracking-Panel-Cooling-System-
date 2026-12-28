import { AlertCircle, Info } from 'lucide-react';
import { formatAngle } from '../../utils/formatters';

/**
 * Open circular polar tracking stage — no outer rectangular card.
 * Displays the solar panel on a coordinate reticle with live servo X/Y arcs
 * and four LDR quadrant markers honestly marked "Not in /json".
 */
export function PolarTrackingStage({ telemetry, mode, large = false }) {
  const hasX = telemetry?.servoXValid && telemetry.servoX !== null;
  const hasY = telemetry?.servoYValid && telemetry.servoY !== null;

  const servoX = hasX ? telemetry.servoX : 90;
  const servoY = hasY ? telemetry.servoY : 90;

  const rotateY = ((servoX - 90) / 90) * 34;
  const rotateX = ((90 - servoY) / 90) * 26 + 18;

  // Compute radial arc stroke offset for 180-degree semicircle indicators
  const semiRadiusX = 166;
  const semiCircX = Math.PI * semiRadiusX;
  const xDashOffset = semiCircX * (1 - servoX / 180);

  const semiRadiusY = 148;
  const semiCircY = Math.PI * semiRadiusY;
  const yDashOffset = semiCircY * (1 - servoY / 180);

  const ldrPositions = [
    { id: 'TL', pin: 'G32', pos: 'left-4 top-6 sm:left-8 sm:top-10' },
    { id: 'TR', pin: 'G33', pos: 'right-4 top-6 sm:right-8 sm:top-10' },
    { id: 'BL', pin: 'G34', pos: 'left-4 bottom-6 sm:left-8 sm:bottom-10' },
    { id: 'BR', pin: 'G35', pos: 'right-4 bottom-6 sm:right-8 sm:bottom-10' },
  ];

  return (
    <div className="relative flex flex-col items-center">
      {/* Open polar coordinate stage */}
      <div
        className={`relative flex w-full max-w-[560px] items-center justify-center ${
          large ? 'h-[360px] sm:h-[420px]' : 'h-[320px] sm:h-[360px]'
        }`}
        style={{ perspective: '950px' }}
      >
        {/* Radial SVG coordinate reticle + azimuth/elevation arcs */}
        <svg
          viewBox="0 0 380 380"
          className="pointer-events-none absolute inset-0 mx-auto h-full w-full"
          aria-hidden="true"
        >
          {/* Crosshairs */}
          <line x1="190" y1="16" x2="190" y2="364" stroke="#29362E" strokeWidth="1" strokeDasharray="3 5" />
          <line x1="16" y1="190" x2="364" y2="190" stroke="#29362E" strokeWidth="1" strokeDasharray="3 5" />
          {/* Inner rings */}
          <circle cx="190" cy="190" r="108" fill="none" stroke="#29362E" strokeOpacity="0.45" strokeWidth="1" />
          <circle cx="190" cy="190" r="166" fill="none" stroke="#29362E" strokeOpacity="0.6" strokeWidth="1" />

          {/* Top semicircle: Horizontal Azimuth X-Axis (GPIO 18) */}
          <path
            d="M 24 190 A 166 166 0 0 1 356 190"
            fill="none"
            stroke="#1e2a23"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {hasX && (
            <path
              d="M 24 190 A 166 166 0 0 1 356 190"
              fill="none"
              stroke="#39FF88"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={semiCircX}
              strokeDashoffset={xDashOffset}
              style={{ transition: 'stroke-dashoffset 450ms ease' }}
            />
          )}

          {/* Bottom semicircle: Vertical Elevation Y-Axis (GPIO 19) */}
          <path
            d="M 42 190 A 148 148 0 0 0 338 190"
            fill="none"
            stroke="#1e2a23"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {hasY && (
            <path
              d="M 42 190 A 148 148 0 0 0 338 190"
              fill="none"
              stroke="#38D9FF"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={semiCircY}
              strokeDashoffset={yDashOffset}
              style={{ transition: 'stroke-dashoffset 450ms ease' }}
            />
          )}

          {/* Cardinal ticks */}
          <text x="190" y="12" textAnchor="middle" fill="#A1ADA5" fontSize="9" fontFamily="JetBrains Mono, monospace">
            90°
          </text>
          <text x="8" y="193" textAnchor="start" fill="#A1ADA5" fontSize="9" fontFamily="JetBrains Mono, monospace">
            0°
          </text>
          <text x="372" y="193" textAnchor="end" fill="#A1ADA5" fontSize="9" fontFamily="JetBrains Mono, monospace">
            180°
          </text>
        </svg>

        {/* Floating axis labels positioned cleanly beside the arcs */}
        <div className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 text-center sm:top-6">
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-solar-green">
            X-Axis · Azimuth
          </span>
          <p className="font-display text-lg font-semibold text-solar-white tabular-nums">
            {hasX ? formatAngle(servoX) : '—'}
          </p>
        </div>

        <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 text-center sm:bottom-6">
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-solar-cyan">
            Y-Axis · Elevation
          </span>
          <p className="font-display text-lg font-semibold text-solar-white tabular-nums">
            {hasY ? formatAngle(servoY) : '—'}
          </p>
        </div>

        {/* Four LDR Quadrant markers (honestly labelled N/A) */}
        {ldrPositions.map((ldr) => (
          <div key={ldr.id} className={`absolute ${ldr.pos} text-center`}>
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-solar-amber/45 bg-solar-bg/85 font-mono text-[9px] text-solar-amber">
              {ldr.id}
            </span>
            <span className="mt-0.5 block font-mono text-[9px] text-solar-muted">
              {ldr.pin} · N/A
            </span>
          </div>
        ))}

        {/* Central animated solar panel */}
        <div className="relative flex flex-col items-center">
          <div
            className="transition-transform duration-500 ease-out"
            style={{
              transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            <div
              className={`grid grid-cols-4 grid-rows-3 gap-1.5 rounded-md border border-solar-green/65 bg-[#091813] p-2 shadow-[0_26px_44px_rgba(0,0,0,0.72)] ${
                large ? 'h-36 w-56 sm:h-44 sm:w-68' : 'h-28 w-44 sm:h-32 sm:w-52'
              }`}
            >
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-[2px] border border-solar-cyan/25 bg-gradient-to-br from-[#12332c] to-[#081512]"
                />
              ))}
            </div>
          </div>
          <div className="mt-2 h-7 w-1.5 rounded-full bg-gradient-to-b from-solar-border to-transparent" />
          <div className="h-1.5 w-16 rounded-full bg-solar-border/60" />
        </div>
      </div>

      {/* Honest status line */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-center text-[11px] text-solar-muted">
        <span className="inline-flex items-center gap-1.5">
          <AlertCircle className="h-3.5 w-3.5 text-solar-amber" aria-hidden="true" />
          LDR readings &amp; tracking flag: <strong className="text-solar-amber">Not available from firmware</strong>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Info className="h-3.5 w-3.5 text-solar-cyan" aria-hidden="true" />
          {mode === 'demo' ? 'Illustrative angles (DEMO mode)' : 'Illustrative visualization — not a physical digital twin'}
        </span>
      </div>
    </div>
  );
}
