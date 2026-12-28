import { useState } from 'react';
import { SYSTEM_FEATURES } from '../data/featuresData';
import { PublicLayout } from '../components/layout/PublicLayout';
import { StatusPill } from '../components/common/StatusPill';
import { SectionHeader } from '../components/ui/SectionHeader';

const STAGES = [
  {
    num: '01',
    phase: 'DETECT SUNLIGHT',
    title: 'Four-Quadrant LDR Sensing',
    body: 'Four light-dependent resistors connected to ADC1 pins GPIO 32–35 continuously measure relative irradiance across opposing axes.',
    status: 'partial',
    statusLabel: 'Active in Firmware • Not in /json',
  },
  {
    num: '02',
    phase: 'ADJUST ORIENTATION',
    title: 'Dual-Axis Servo Positioning',
    body: 'The trackingStep() loop drives azimuth (GPIO 18) and elevation (GPIO 19) servos via PWM between 0° and 180°.',
    status: 'implemented',
    statusLabel: 'Implemented',
  },
  {
    num: '03',
    phase: 'MEASURE OUTPUT',
    title: 'Voltage, Current & Calculated Power',
    body: 'Reads scaled panel voltage (GPIO 39, factor 11) and ACS712 current (GPIO 36), computing instantaneous power strictly when both values are valid.',
    status: 'implemented',
    statusLabel: 'Implemented',
  },
  {
    num: '04',
    phase: 'MONITOR TEMPERATURE',
    title: 'Dual DS18B20 OneWire Probes',
    body: 'Polls two digital probes sharing GPIO 4, filtering out -127°C disconnect codes and flagging 85°C reset values.',
    status: 'implemented',
    statusLabel: 'Implemented',
  },
  {
    num: '05',
    phase: 'MANAGE COOLING',
    title: 'Safe Manual Pump Control',
    body: 'Commands GPIO 13 via /pump/on and /pump/off with confirmation dialogs and immediate /json state verification. Automatic hysteresis cooling is planned.',
    status: 'implemented',
    statusLabel: 'Manual Implemented',
  },
  {
    num: '06',
    phase: 'VIEW SYSTEM DATA',
    title: 'Honest Browser Telemetry & Export',
    body: 'Real-time polling, dual-scale Recharts graphs, Simple/Technical views, CSV export, and optional Supabase history.',
    status: 'implemented',
    statusLabel: 'Implemented',
  },
];

const GROUPS = [
  { id: 'all', label: 'All Capabilities' },
  { id: 'implemented', label: 'Implemented' },
  { id: 'partial', label: 'Partial' },
  { id: 'planned', label: 'Planned' },
];

const STATUS_BADGE = {
  implemented: { label: 'Implemented', variant: 'green' },
  partial: { label: 'Partial', variant: 'amber' },
  planned: { label: 'Planned', variant: 'cyan' },
};

export default function Features() {
  const [filter, setFilter] = useState('all');

  const visible =
    filter === 'all' ? SYSTEM_FEATURES : SYSTEM_FEATURES.filter((f) => f.status === filter);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
        <header className="max-w-3xl border-b border-solar-border pb-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-solar-green">
            Transparent Capability Matrix
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-solar-white sm:text-5xl">
            How SolarSync Works — End to End
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-solar-muted sm:text-base">
            Six operational stages separated clearly by real firmware readiness. Planned features
            are never marketed as already active.
          </p>
        </header>

        {/* Editorial numbered narrative (01–06) */}
        <section className="divide-y divide-solar-border border-y border-solar-border">
          {STAGES.map((stage) => (
            <div
              key={stage.num}
              className="grid items-start gap-4 py-6 md:grid-cols-12 md:gap-8"
            >
              <div className="flex items-center gap-3 md:col-span-3">
                <span className="font-mono text-2xl font-semibold text-solar-green tabular-nums">
                  {stage.num}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-solar-muted">
                  {stage.phase}
                </span>
              </div>

              <div className="md:col-span-6">
                <h2 className="font-display text-lg font-semibold text-solar-white">
                  {stage.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-solar-muted">{stage.body}</p>
              </div>

              <div className="md:col-span-3 md:text-right">
                <StatusPill variant={stage.status === 'partial' ? 'amber' : 'green'}>
                  {stage.statusLabel}
                </StatusPill>
              </div>
            </div>
          ))}
        </section>

        {/* Filterable Readiness Ledger */}
        <section className="space-y-6">
          <SectionHeader
            index="LEDGER"
            eyebrow="Complete Index"
            title="Firmware & Platform Readiness List"
            action={
              <div
                className="inline-flex flex-wrap overflow-hidden rounded-md border border-solar-border bg-solar-bgSecondary"
                role="group"
                aria-label="Filter features by status"
              >
                {GROUPS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setFilter(g.id)}
                    aria-pressed={filter === g.id}
                    className={`border-r border-solar-border px-3 py-1.5 font-mono text-[11px] font-medium transition last:border-r-0 ${
                      filter === g.id
                        ? 'bg-solar-green/15 text-solar-green'
                        : 'text-solar-muted hover:text-solar-white'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            }
          />

          <div className="divide-y divide-solar-border border-b border-solar-border">
            {visible.map((feat, idx) => {
              const badge = STATUS_BADGE[feat.status];
              return (
                <div
                  key={feat.id}
                  className="grid gap-3 py-4 transition-colors hover:bg-solar-card/50 sm:px-3 md:grid-cols-12 md:items-center"
                >
                  <div className="flex items-baseline gap-3 md:col-span-4">
                    <span className="font-mono text-[11px] text-solar-muted tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3 className="font-display text-sm font-semibold text-solar-white">
                      {feat.title}
                    </h3>
                  </div>
                  <div className="md:col-span-6">
                    <p className="text-xs leading-relaxed text-solar-muted">{feat.description}</p>
                    <p className="mt-1 font-mono text-[10px] text-solar-cyan/90">{feat.detail}</p>
                  </div>
                  <div className="md:col-span-2 md:text-right">
                    <StatusPill variant={badge.variant}>{badge.label}</StatusPill>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
