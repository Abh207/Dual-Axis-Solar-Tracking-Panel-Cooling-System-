import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import {
  formatNumber,
  formatRelativeAge,
  formatTempValue,
  formatTimestamp,
} from '../../utils/formatters';
import { ConnectionBadge } from '../common/ConnectionBadge';

/**
 * Open-canvas solar instrumentation composition.
 * Replaces the conventional 4-card metric row with expressive typography,
 * hairline dividers, an animated energy-flow line, and a horizontal thermal scale.
 */
export function OpenTelemetryHero({
  telemetry,
  connectionStatus,
  mode,
  settings,
  lastUpdateAt,
  now,
  compact = false,
  eyebrow = 'LIVE TELEMETRY',
  title = 'Real-Time Panel Measurements',
  subtitle = 'Electrical performance and thermal conditions from your connected solar system.',
  rightAction,
}) {
  const isDemo = mode === 'demo';
  const powerValid = telemetry?.power !== null && telemetry?.power !== undefined;
  const voltageValid = telemetry?.voltage !== null && telemetry?.voltage !== undefined;
  const currentValid = telemetry?.current !== null && telemetry?.current !== undefined;
  const tempValid = Boolean(telemetry?.temp1Valid);

  const tempC = tempValid ? telemetry.temp1 : null;
  const tempPct = tempValid
    ? Math.min(100, Math.max(0, ((tempC - 10) / 70) * 100))
    : 0;
  const warnPct = Math.min(100, Math.max(0, ((settings.tempWarningC - 10) / 70) * 100));
  const critPct = Math.min(100, Math.max(0, ((settings.tempCriticalC - 10) / 70) * 100));

  const tempColor = !tempValid
    ? '#A1ADA5'
    : tempC >= settings.tempCriticalC
    ? '#FF4D5D'
    : tempC >= settings.tempWarningC
    ? '#FFB020'
    : '#38D9FF';

  return (
    <section className="relative overflow-hidden border-y border-solar-border/80 bg-[#090e0b]">
      {/* Subtle radial horizon & coordinate grid — no boxed border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-tech-grid bg-grid opacity-[0.18]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[340px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-solar-green/[0.045] blur-3xl"
      />

      <div className={`relative z-10 ${compact ? 'px-4 py-8 sm:px-6' : 'mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14'}`}>
        {/* Top header + inline horizontal status strip */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-solar-border/70 pb-5">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-solar-green">
              {eyebrow}
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-solar-white sm:text-3xl">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-sm text-solar-muted">{subtitle}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span
              className={`font-mono text-[11px] font-semibold uppercase tracking-wider ${
                isDemo ? 'text-solar-amber' : 'text-solar-green'
              }`}
            >
              {isDemo ? 'DEMO · SIMULATED' : 'LIVE'}
            </span>
            <span className="h-3.5 w-px bg-solar-border" aria-hidden="true" />
            <ConnectionBadge status={connectionStatus} />
            {lastUpdateAt && (
              <>
                <span className="hidden h-3.5 w-px bg-solar-border sm:inline-block" aria-hidden="true" />
                <span className="hidden items-center gap-1 font-mono text-[11px] text-solar-muted sm:inline-flex">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {formatRelativeAge(lastUpdateAt, now)}
                </span>
              </>
            )}
            {rightAction}
          </div>
        </div>

        {/* Centerpiece: Open Solar Power + Flanking Voltage & Current */}
        <div className="grid items-center gap-8 py-10 md:grid-cols-12 md:gap-4 lg:py-12">
          {/* Left: Voltage */}
          <div className="order-2 flex flex-col items-start md:order-1 md:col-span-3 md:border-r md:border-solar-border/70 md:pr-6 md:text-right md:items-end">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-solar-muted">
              Voltage
            </span>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="font-display text-3xl font-semibold tracking-tight text-solar-white tabular-nums sm:text-4xl">
                {voltageValid ? formatNumber(telemetry.voltage, 2) : '—'}
              </span>
              <span className="font-mono text-sm text-solar-greenDark">V</span>
            </div>
            <span className="mt-1 text-[11px] text-solar-muted">
              {voltageValid
                ? isDemo
                  ? 'Simulated potential'
                  : 'GPIO 39 · ×11 divider'
                : 'Waiting for reading'}
            </span>
          </div>

          {/* Center: Dominant Solar Power */}
          <div className="order-1 flex flex-col items-center text-center md:order-2 md:col-span-6 md:px-6">
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-solar-green">
              Solar Power
            </span>

            <motion.div
              key={powerValid ? Math.round(telemetry.power * 10) : 'na'}
              initial={{ opacity: 0.72 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25 }}
              className="mt-2 flex items-baseline justify-center gap-2.5"
            >
              <span className="font-display text-6xl font-bold leading-none tracking-[-0.03em] text-solar-white tabular-nums sm:text-7xl lg:text-[84px]">
                {powerValid ? formatNumber(telemetry.power, 2) : '—'}
              </span>
              {powerValid && (
                <span className="font-mono text-2xl font-medium text-solar-green sm:text-3xl">
                  W
                </span>
              )}
            </motion.div>

            {/* Thin animated energy-flow line directly beneath the primary reading */}
            <svg
              viewBox="0 0 340 16"
              className="mt-4 h-4 w-full max-w-[340px]"
              aria-hidden="true"
            >
              <line x1="0" y1="8" x2="340" y2="8" stroke="#29362E" strokeWidth="1" />
              {powerValid && (
                <line
                  x1="0"
                  y1="8"
                  x2="340"
                  y2="8"
                  stroke="#39FF88"
                  strokeWidth="1.8"
                  strokeOpacity="0.85"
                  className="energy-flow-line"
                />
              )}
              <circle
                cx="170"
                cy="8"
                r="2.5"
                fill={powerValid ? '#39FF88' : '#435248'}
              />
            </svg>

            <p className="mt-2 text-xs text-solar-muted">
              {powerValid
                ? isDemo
                  ? 'Simulated electrical output (V × I)'
                  : 'Current electrical output (calculated V × I)'
                : connectionStatus === 'unconfigured'
                ? 'Connect your ESP32 controller to stream live output'
                : 'Waiting for valid voltage and current readings'}
            </p>
          </div>

          {/* Right: Current */}
          <div className="order-3 flex flex-col items-start md:col-span-3 md:border-l md:border-solar-border/70 md:pl-6">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-solar-muted">
              Current
            </span>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="font-display text-3xl font-semibold tracking-tight text-solar-white tabular-nums sm:text-4xl">
                {currentValid ? formatNumber(telemetry.current, 2) : '—'}
              </span>
              <span className="font-mono text-sm text-solar-cyan">A</span>
            </div>
            <span className="mt-1 text-[11px] text-solar-muted">
              {currentValid
                ? isDemo
                  ? 'Simulated circuit flow'
                  : 'GPIO 36 · ACS712-20A'
                : 'Waiting for reading'}
            </span>
          </div>
        </div>

        {/* Integrated horizontal thermal scale — open, no box */}
        <div className="border-t border-solar-border/70 pt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-solar-muted">
                {settings.temp1Label}
              </span>
              <span
                className="font-display text-2xl font-semibold tabular-nums"
                style={{ color: tempValid ? tempColor : '#A1ADA5' }}
              >
                {tempValid ? `${formatTempValue(tempC, settings.tempUnit, 1)} °${settings.tempUnit}` : '—'}
              </span>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-solar-muted">
              {tempValid
                ? tempC >= settings.tempCriticalC
                  ? 'Above critical app threshold'
                  : tempC >= settings.tempWarningC
                  ? 'Above warning app threshold'
                  : 'DS18B20 · GPIO 4'
                : 'Sensor unavailable'}
            </span>
          </div>

          <div className="relative mt-3 h-2 w-full bg-solar-border/45">
            {/* Subtle thermal gradient track */}
            <div
              className="absolute inset-y-0 left-0 transition-all duration-500"
              style={{
                width: `${tempValid ? tempPct : 0}%`,
                background:
                  'linear-gradient(90deg, #38D9FF 0%, #39FF88 45%, #FFB020 75%, #FF4D5D 100%)',
              }}
            />
            {/* App-level threshold ticks */}
            <span
              aria-hidden="true"
              className="absolute -top-1 h-4 w-px bg-solar-amber/80"
              style={{ left: `${warnPct}%` }}
            />
            <span
              aria-hidden="true"
              className="absolute -top-1 h-4 w-px bg-solar-red/80"
              style={{ left: `${critPct}%` }}
            />
            {/* Current marker */}
            {tempValid && (
              <span
                aria-hidden="true"
                className="absolute top-1/2 h-4 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-solar-white shadow"
                style={{ left: `${tempPct}%` }}
              />
            )}
          </div>

          <div className="mt-1.5 flex justify-between font-mono text-[10px] text-solar-muted/80">
            <span>10°C</span>
            <span className="text-solar-amber">Warn {settings.tempWarningC}°C</span>
            <span className="text-solar-red">Crit {settings.tempCriticalC}°C</span>
            <span>80°C</span>
          </div>
        </div>

        {/* Bottom technical strip */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-solar-border/60 pt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-solar-muted">
          <span>
            SOURCE:{' '}
            <strong className="font-medium text-solar-white">
              {isDemo ? 'LOCAL SIMULATOR' : settings.baseUrl || 'UNCONFIGURED'}
            </strong>
          </span>
          <span>
            STATUS:{' '}
            <strong className="font-medium text-solar-white">{connectionStatus}</strong>
          </span>
          <span>
            LAST READING:{' '}
            <strong className="font-medium text-solar-white">
              {lastUpdateAt ? formatTimestamp(lastUpdateAt) : 'NONE'}
            </strong>
          </span>
          <span>
            MODE:{' '}
            <strong className={isDemo ? 'text-solar-amber' : 'text-solar-green'}>
              {isDemo ? 'DEMO' : 'LIVE'}
            </strong>
          </span>
        </div>
      </div>
    </section>
  );
}
