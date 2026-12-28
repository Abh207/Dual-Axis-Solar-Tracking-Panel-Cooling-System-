/**
 * Domain-specific technical micro-motifs for SolarSync instruments.
 * Lightweight static/CSS SVGs — zero heavy runtime cost.
 */

export function VoltageSignalMotif({ active = false }) {
  return (
    <svg viewBox="0 0 120 20" className="h-5 w-full" aria-hidden="true">
      <line x1="0" y1="10" x2="120" y2="10" stroke="#29362E" strokeWidth="1" />
      <path
        d="M0 10 H24 L30 3 L38 17 L44 10 H120"
        fill="none"
        stroke={active ? '#00C875' : '#3d4f44'}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CurrentFlowMotif({ active = false }) {
  return (
    <svg viewBox="0 0 120 20" className="h-5 w-full" aria-hidden="true">
      <line x1="0" y1="10" x2="120" y2="10" stroke="#29362E" strokeWidth="1.5" />
      <line
        x1="0"
        y1="10"
        x2="120"
        y2="10"
        stroke={active ? '#38D9FF' : '#3d4f44'}
        strokeWidth="1.8"
        className={active ? 'energy-flow-line' : ''}
      />
      <polygon
        points="112,6 120,10 112,14"
        fill={active ? '#38D9FF' : '#3d4f44'}
      />
    </svg>
  );
}

export function PowerEnergyMotif({ active = false, ratio = 0 }) {
  const pct = Math.min(100, Math.max(active ? 8 : 0, Math.round(ratio * 100)));
  const bars = 16;
  const activeBars = Math.round((pct / 100) * bars);

  return (
    <div className="flex h-5 items-end gap-1" aria-hidden="true">
      {Array.from({ length: bars }).map((_, i) => (
        <span
          key={i}
          style={{ height: `${38 + (i % 4) * 16 + (i / bars) * 14}%` }}
          className={`flex-1 rounded-[1px] transition-colors duration-300 ${
            i < activeBars ? 'bg-solar-green' : 'bg-solar-border/65'
          }`}
        />
      ))}
    </div>
  );
}

export function ThermalScaleMotif({ valueC = null, warnC = 45, critC = 60 }) {
  const valid = typeof valueC === 'number' && Number.isFinite(valueC);
  const clamped = valid ? Math.min(100, Math.max(0, ((valueC - 10) / 70) * 100)) : 0;
  const markerColor = !valid
    ? '#5b6860'
    : valueC >= critC
    ? '#FF4D5D'
    : valueC >= warnC
    ? '#FFB020'
    : '#38D9FF';

  return (
    <div className="space-y-1" aria-hidden="true">
      <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-solar-border/60">
        <div
          className="absolute inset-y-0 left-0 rounded-full transition-all duration-300"
          style={{
            width: `${valid ? clamped : 0}%`,
            background:
              valueC >= critC
                ? '#FF4D5D'
                : valueC >= warnC
                ? '#FFB020'
                : 'linear-gradient(90deg, #38D9FF, #39FF88)',
          }}
        />
        {valid && (
          <span
            className="absolute top-1/2 h-2.5 w-0.5 -translate-y-1/2 rounded-full"
            style={{ left: `${clamped}%`, backgroundColor: markerColor }}
          />
        )}
      </div>
      <div className="flex justify-between font-mono text-[9px] text-solar-muted/75">
        <span>10°C</span>
        <span>{warnC}°C</span>
        <span>80°C</span>
      </div>
    </div>
  );
}

export function LdrQuadrantSchematic() {
  return (
    <svg viewBox="0 0 220 130" className="h-full w-full" aria-hidden="true">
      <rect x="30" y="14" width="160" height="102" rx="8" fill="#0d1410" stroke="#29362E" strokeWidth="1.5" />
      <line x1="110" y1="14" x2="110" y2="116" stroke="#29362E" strokeWidth="1.5" strokeDasharray="3 3" />
      <line x1="30" y1="65" x2="190" y2="65" stroke="#29362E" strokeWidth="1.5" strokeDasharray="3 3" />
      {[
        { cx: 70, cy: 40, label: 'G32' },
        { cx: 150, cy: 40, label: 'G33' },
        { cx: 70, cy: 90, label: 'G34' },
        { cx: 150, cy: 90, label: 'G35' },
      ].map((q) => (
        <g key={q.label}>
          <circle cx={q.cx} cy={q.cy} r="15" fill="#18221B" stroke="#FFB020" strokeOpacity="0.6" strokeWidth="1.2" />
          <path d={`M${q.cx - 7} ${q.cy} h4 l2 -4 l3 8 l2 -4 h3`} fill="none" stroke="#FFB020" strokeWidth="1.2" />
          <text x={q.cx} y={q.cy + 24} textAnchor="middle" fill="#A1ADA5" fontSize="8" fontFamily="JetBrains Mono, monospace">
            {q.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function DividerSchematic() {
  return (
    <svg viewBox="0 0 220 130" className="h-full w-full" aria-hidden="true">
      <text x="16" y="28" fill="#39FF88" fontSize="10" fontFamily="JetBrains Mono, monospace">V_PANEL</text>
      <path d="M68 25 H110 V42" fill="none" stroke="#39FF88" strokeWidth="1.6" />
      <rect x="98" y="42" width="24" height="22" rx="2" fill="#18221B" stroke="#F5F7F5" strokeWidth="1.2" />
      <text x="130" y="57" fill="#A1ADA5" fontSize="9" fontFamily="JetBrains Mono, monospace">R1</text>
      <line x1="110" y1="64" x2="110" y2="76" stroke="#38D9FF" strokeWidth="1.6" />
      <circle cx="110" cy="70" r="2.5" fill="#38D9FF" />
      <line x1="110" y1="70" x2="152" y2="70" stroke="#38D9FF" strokeWidth="1.6" />
      <text x="158" y="73" fill="#38D9FF" fontSize="9" fontFamily="JetBrains Mono, monospace">GPIO 39</text>
      <rect x="98" y="76" width="24" height="22" rx="2" fill="#18221B" stroke="#F5F7F5" strokeWidth="1.2" />
      <text x="130" y="91" fill="#A1ADA5" fontSize="9" fontFamily="JetBrains Mono, monospace">R2</text>
      <line x1="110" y1="98" x2="110" y2="112" stroke="#A1ADA5" strokeWidth="1.5" />
      <line x1="98" y1="112" x2="122" y2="112" stroke="#A1ADA5" strokeWidth="1.5" />
      <text x="16" y="114" fill="#A1ADA5" fontSize="9" fontFamily="JetBrains Mono, monospace">FACTOR: 11×</text>
    </svg>
  );
}

export function MosfetSchematic() {
  return (
    <svg viewBox="0 0 220 130" className="h-full w-full" aria-hidden="true">
      <text x="12" y="68" fill="#39FF88" fontSize="9" fontFamily="JetBrains Mono, monospace">GPIO 13</text>
      <line x1="58" y1="65" x2="94" y2="65" stroke="#39FF88" strokeWidth="1.6" />
      <rect x="94" y="42" width="38" height="46" rx="4" fill="#18221B" stroke="#39FF88" strokeOpacity="0.65" strokeWidth="1.4" />
      <text x="113" y="68" textAnchor="middle" fill="#F5F7F5" fontSize="9" fontFamily="JetBrains Mono, monospace">FET</text>
      <line x1="113" y1="42" x2="113" y2="22" stroke="#38D9FF" strokeWidth="1.6" />
      <line x1="113" y1="22" x2="168" y2="22" stroke="#38D9FF" strokeWidth="1.6" />
      <text x="148" y="38" fill="#38D9FF" fontSize="9" fontFamily="JetBrains Mono, monospace">PUMP −</text>
      <line x1="113" y1="88" x2="113" y2="108" stroke="#A1ADA5" strokeWidth="1.5" />
      <line x1="99" y1="108" x2="127" y2="108" stroke="#A1ADA5" strokeWidth="1.5" />
    </svg>
  );
}

export function FanSchematic() {
  return (
    <svg viewBox="0 0 220 130" className="h-full w-full" aria-hidden="true">
      <circle cx="110" cy="65" r="42" fill="#0d1410" stroke="#29362E" strokeWidth="1.8" strokeDasharray="4 3" />
      <circle cx="110" cy="65" r="10" fill="#18221B" stroke="#38D9FF" strokeOpacity="0.6" strokeWidth="1.3" />
      <path d="M110 55 C124 38 140 42 136 58 Z" fill="#18221B" stroke="#38D9FF" strokeOpacity="0.45" />
      <path d="M120 65 C136 80 132 96 116 92 Z" fill="#18221B" stroke="#38D9FF" strokeOpacity="0.45" />
      <path d="M110 75 C96 92 80 88 84 72 Z" fill="#18221B" stroke="#38D9FF" strokeOpacity="0.45" />
      <path d="M100 65 C84 50 88 34 104 38 Z" fill="#18221B" stroke="#38D9FF" strokeOpacity="0.45" />
      <text x="110" y="121" textAnchor="middle" fill="#A1ADA5" fontSize="8" fontFamily="JetBrains Mono, monospace">
        NO DEDICATED PIN
      </text>
    </svg>
  );
}
