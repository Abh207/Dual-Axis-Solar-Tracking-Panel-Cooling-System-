import { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import { StatusPill } from '../common/StatusPill';
import {
  DividerSchematic,
  FanSchematic,
  LdrQuadrantSchematic,
  MosfetSchematic,
} from './TechnicalMotifs';

import esp32Img from '../../assets/showcase-esp32.jpg';
import servosImg from '../../assets/showcase-servos.jpg';
import ds18b20Img from '../../assets/showcase-ds18b20.jpg';
import acs712Img from '../../assets/showcase-acs712.jpg';
import pumpImg from '../../assets/showcase-pump.jpg';

const STATUS_VARIANT = {
  implemented: 'green',
  partial: 'amber',
  planned: 'cyan',
};

const MEDIA_MAP = {
  esp32: { type: 'image', src: esp32Img, alt: 'ESP32 development microcontroller board' },
  ds18b20: { type: 'image', src: ds18b20Img, alt: 'Two stainless steel DS18B20 temperature probes' },
  acs712: { type: 'image', src: acs712Img, alt: 'ACS712 Hall-effect current sensor breakout module' },
  'servo-x': { type: 'image', src: servosImg, alt: 'Metal-gear dual-axis servo motors' },
  'servo-y': { type: 'image', src: servosImg, alt: 'Metal-gear dual-axis servo motors' },
  'water-pump': { type: 'image', src: pumpImg, alt: 'Brushless DC water cooling pump with tubing' },
  'ldr-array': { type: 'schematic', component: LdrQuadrantSchematic },
  'voltage-divider': { type: 'schematic', component: DividerSchematic },
  'mosfet-driver': { type: 'schematic', component: MosfetSchematic },
  'cooling-fan': { type: 'schematic', component: FanSchematic },
};

export function HardwareCard({ component, variant = 'standard' }) {
  const [expanded, setExpanded] = useState(false);
  const media = MEDIA_MAP[component.id];
  const pillVariant = STATUS_VARIANT[component.status] || 'neutral';

  if (variant === 'featured') {
    return (
      <article className="group grid overflow-hidden rounded-xl border border-solar-border bg-solar-card lg:grid-cols-12">
        <div className="relative min-h-[260px] overflow-hidden bg-[#070b09] lg:col-span-5">
          {media?.type === 'image' && (
            <img
              src={media.src}
              alt={media.alt}
              className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-solar-card/85 hidden lg:block"
          />
          <span className="absolute left-4 top-4 rounded-sm border border-solar-green/40 bg-solar-bg/85 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-solar-green backdrop-blur-sm">
            Primary Controller
          </span>
        </div>

        <div className="flex flex-col justify-between p-6 lg:col-span-7 lg:p-8">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs text-solar-cyan">{component.pins}</span>
              <StatusPill variant={pillVariant}>{component.statusLabel}</StatusPill>
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold text-solar-white sm:text-3xl">
              {component.name}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-solar-white/90">{component.role}</p>
            <p className="mt-3 text-sm leading-relaxed text-solar-muted">{component.principle}</p>
          </div>

          <div className="mt-6 flex items-start gap-2.5 border-t border-solar-border pt-4 text-xs leading-relaxed text-solar-muted">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-solar-amber" aria-hidden="true" />
            <p>{component.notes}</p>
          </div>
        </div>
      </article>
    );
  }

  const Schematic = media?.type === 'schematic' ? media.component : null;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-solar-border bg-solar-card transition-colors duration-200 hover:border-solar-green/35">
      {/* Media region varies naturally between studio photography and clean schematic */}
      <div className="relative h-44 w-full overflow-hidden border-b border-solar-border bg-[#090e0b]">
        {media?.type === 'image' ? (
          <>
            <img
              src={media.src}
              alt={media.alt}
              className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-solar-card/85 via-transparent to-transparent"
            />
          </>
        ) : Schematic ? (
          <div className="flex h-full w-full items-center justify-center bg-tech-grid bg-grid p-3">
            <Schematic />
          </div>
        ) : null}

        <span className="absolute bottom-2.5 left-3 rounded-sm border border-solar-border bg-solar-bg/85 px-2 py-0.5 font-mono text-[10px] text-solar-cyan backdrop-blur-sm">
          {component.category}
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-solar-white">
              {component.name}
            </h3>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] text-solar-cyan">{component.pins}</span>
            <StatusPill variant={pillVariant}>{component.statusLabel}</StatusPill>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-solar-muted">{component.role}</p>
        </div>

        {/* Expandable View Details */}
        <div className="mt-4 border-t border-solar-border/70 pt-3">
          {expanded && (
            <div className="mb-3 space-y-2.5 text-xs leading-relaxed">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-solar-muted">
                  Operating Principle
                </p>
                <p className="mt-0.5 text-solar-white/85">{component.principle}</p>
              </div>
              <div className="border-l-2 border-solar-amber pl-2.5 text-solar-muted">
                <p className="font-semibold text-solar-amber">Safety &amp; Calibration</p>
                <p className="mt-0.5">{component.notes}</p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setExpanded((o) => !o)}
            aria-expanded={expanded}
            className="inline-flex w-full items-center justify-between text-xs font-medium text-solar-white transition hover:text-solar-green"
          >
            <span>{expanded ? 'Hide Details' : 'View Details'}</span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
