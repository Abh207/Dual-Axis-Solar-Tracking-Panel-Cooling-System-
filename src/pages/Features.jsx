import { useState } from 'react';
import {
  Activity,
  BarChart3,
  Braces,
  Cloud,
  Compass,
  Droplets,
  Fan,
  Gauge,
  LayoutDashboard,
  Sun,
  Thermometer,
  TrendingUp,
  Wifi,
  Zap,
} from 'lucide-react';
import { SYSTEM_FEATURES } from '../data/featuresData';
import { PublicLayout } from '../components/layout/PublicLayout';
import { StatusPill } from '../components/common/StatusPill';

const ICON_MAP = {
  Compass,
  Sun,
  Thermometer,
  Zap,
  Activity,
  TrendingUp,
  Droplets,
  Wifi,
  Braces,
  LayoutDashboard,
  BarChart3,
  Gauge,
  Fan,
  Cloud,
};

const GROUPS = [
  { id: 'all', label: 'All Features' },
  { id: 'implemented', label: 'Implemented' },
  { id: 'partial', label: 'Partially Implemented' },
  { id: 'planned', label: 'Planned' },
];

const STATUS_BADGE = {
  implemented: { label: 'Implemented', variant: 'green' },
  partial: { label: 'Partially Implemented', variant: 'amber' },
  planned: { label: 'Planned', variant: 'cyan' },
};

export default function Features() {
  const [filter, setFilter] = useState('all');

  const visible =
    filter === 'all' ? SYSTEM_FEATURES : SYSTEM_FEATURES.filter((f) => f.status === filter);

  const counts = {
    implemented: SYSTEM_FEATURES.filter((f) => f.status === 'implemented').length,
    partial: SYSTEM_FEATURES.filter((f) => f.status === 'partial').length,
    planned: SYSTEM_FEATURES.filter((f) => f.status === 'planned').length,
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        <header className="max-w-3xl space-y-3">
          <span className="inline-block rounded-full border border-solar-green/35 bg-solar-green/10 px-3 py-1 text-xs font-medium text-solar-green">
            Transparent Capability Matrix
          </span>
          <h1 className="font-display text-3xl font-bold text-solar-white sm:text-4xl">
            Platform &amp; Firmware Features
          </h1>
          <p className="text-sm leading-relaxed text-solar-muted sm:text-base">
            Features are explicitly separated by their actual engineering readiness — what works
            today with the existing ESP32 firmware, what is partially exposed, and what requires
            additional firmware or backend development.
          </p>
        </header>

        {/* Summary & filter pills */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter features by status">
            {GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setFilter(g.id)}
                aria-pressed={filter === g.id}
                className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                  filter === g.id
                    ? 'border-solar-green/50 bg-solar-green/10 text-solar-green'
                    : 'border-solar-border bg-solar-card text-solar-muted hover:text-solar-white'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-solar-muted">
            <StatusPill variant="green">{counts.implemented} Implemented</StatusPill>
            <StatusPill variant="amber">{counts.partial} Partial</StatusPill>
            <StatusPill variant="cyan">{counts.planned} Planned</StatusPill>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((feat) => {
            const Icon = ICON_MAP[feat.icon] || Activity;
            const badge = STATUS_BADGE[feat.status];
            return (
              <article
                key={feat.id}
                className="panel flex h-full flex-col justify-between p-5 transition hover:border-solar-green/35"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-solar-border bg-solar-elevated text-solar-green">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <StatusPill variant={badge.variant}>{badge.label}</StatusPill>
                  </div>

                  <h2 className="mt-4 font-display text-base font-semibold text-solar-white">
                    {feat.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-solar-muted">
                    {feat.description}
                  </p>
                </div>

                <p className="mt-4 border-t border-solar-border/70 pt-3 text-xs text-solar-white/80">
                  {feat.detail}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </PublicLayout>
  );
}
