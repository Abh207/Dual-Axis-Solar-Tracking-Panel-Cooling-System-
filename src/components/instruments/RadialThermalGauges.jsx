import { formatNumber, formatTempValue } from '../../utils/formatters';

function ArcGauge({ label, valueC, valid, unit, warnC, critC, accentColor, reason }) {
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  // 240-degree sweep arc
  const sweep = circumference * (240 / 360);
  const clamped = valid ? Math.min(1, Math.max(0, (valueC - 10) / 70)) : 0;
  const dashOffset = sweep * (1 - clamped);

  const stroke = !valid
    ? '#29362E'
    : valueC >= critC
    ? '#FF4D5D'
    : valueC >= warnC
    ? '#FFB020'
    : accentColor;

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-36 w-36 sm:h-40 sm:w-40">
        <svg viewBox="0 0 144 144" className="h-full w-full" aria-hidden="true">
          <g transform="rotate(150 72 72)">
            {/* Track arc */}
            <circle
              cx="72"
              cy="72"
              r={radius}
              fill="none"
              stroke="#29362E"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${sweep} ${circumference}`}
            />
            {/* Active arc */}
            <circle
              cx="72"
              cy="72"
              r={radius}
              fill="none"
              stroke={stroke}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${sweep} ${circumference}`}
              strokeDashoffset={valid ? dashOffset : sweep}
              style={{ transition: 'stroke-dashoffset 500ms ease, stroke 300ms ease' }}
            />
          </g>
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-2 text-center">
          <span className="font-display text-3xl font-semibold tracking-tight text-solar-white tabular-nums">
            {valid ? formatTempValue(valueC, unit, 1) : '—'}
          </span>
          <span className="font-mono text-xs text-solar-muted">°{unit}</span>
        </div>
      </div>

      <p className="mt-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-solar-white">
        {label}
      </p>
      <p
        className={`mt-0.5 text-[11px] ${
          !valid
            ? 'text-solar-muted'
            : valueC >= critC
            ? 'text-solar-red'
            : valueC >= warnC
            ? 'text-solar-amber'
            : 'text-solar-green'
        }`}
      >
        {!valid
          ? reason || 'Sensor unavailable'
          : valueC >= critC
          ? 'Critical app threshold'
          : valueC >= warnC
          ? 'Warning app threshold'
          : 'GPIO 4 · OneWire OK'}
      </p>
    </div>
  );
}

/**
 * Dual circular thermal gauges connected by a hairline ΔT bridge — open layout, no boxed cards.
 */
export function RadialThermalGauges({ telemetry, settings }) {
  const diffValid = telemetry?.tempDiff !== null && telemetry?.tempDiff !== undefined;
  const diffVal = diffValid
    ? formatNumber(settings.tempUnit === 'F' ? telemetry.tempDiff * 1.8 : telemetry.tempDiff, 1)
    : '—';

  return (
    <div className="flex flex-col items-center justify-center gap-6 py-4 sm:flex-row sm:gap-4 lg:gap-10">
      <ArcGauge
        label={settings.temp1Label}
        valueC={telemetry?.temp1}
        valid={Boolean(telemetry?.temp1Valid)}
        unit={settings.tempUnit}
        warnC={settings.tempWarningC}
        critC={settings.tempCriticalC}
        accentColor="#FFB020"
        reason={telemetry?.temp1Reason}
      />

      {/* Connecting hairline ΔT bridge */}
      <div className="flex flex-row items-center gap-3 sm:flex-col sm:gap-2">
        <span className="h-px w-10 bg-solar-border sm:h-10 sm:w-px" aria-hidden="true" />
        <div className="text-center">
          <span className="block font-mono text-[9px] uppercase tracking-[0.16em] text-solar-muted">
            Delta |ΔT|
          </span>
          <span className="font-mono text-sm font-semibold text-solar-white tabular-nums">
            {diffValid ? `${diffVal}°${settings.tempUnit}` : '—'}
          </span>
        </div>
        <span className="h-px w-10 bg-solar-border sm:h-10 sm:w-px" aria-hidden="true" />
      </div>

      <ArcGauge
        label={settings.temp2Label}
        valueC={telemetry?.temp2}
        valid={Boolean(telemetry?.temp2Valid)}
        unit={settings.tempUnit}
        warnC={settings.tempWarningC}
        critC={settings.tempCriticalC}
        accentColor="#38D9FF"
        reason={telemetry?.temp2Reason}
      />
    </div>
  );
}
