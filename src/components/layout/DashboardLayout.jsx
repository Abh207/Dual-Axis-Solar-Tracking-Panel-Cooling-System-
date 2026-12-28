import { useState } from 'react';
import { Clock, Menu, RefreshCw } from 'lucide-react';
import { useDevice } from '../../context/DeviceContext';
import { formatRelativeAge, formatTimestamp } from '../../utils/formatters';
import { ConnectionBadge } from '../common/ConnectionBadge';
import { DataModeBadge } from '../common/DataModeBadge';
import { DemoModeBanner } from '../common/DemoModeBanner';
import { DashboardSidebar } from './DashboardSidebar';

export function DashboardLayout({ title, subtitle, actions, children }) {
  const {
    connectionStatus,
    mode,
    setMode,
    lastUpdateAt,
    now,
    refreshNow,
    settings,
  } = useDevice();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [spinning, setSpinning] = useState(false);

  const handleRefresh = async () => {
    setSpinning(true);
    try {
      await refreshNow();
    } finally {
      setTimeout(() => setSpinning(false), 350);
    }
  };

  return (
    <div className="flex min-h-screen bg-solar-bg text-solar-white">
      <DashboardSidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top status bar */}
        <header className="sticky top-0 z-30 border-b border-solar-border bg-solar-bg/90 backdrop-blur-lg">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-solar-border bg-solar-card text-solar-white hover:border-solar-green/50 lg:hidden"
              >
                <Menu className="h-4.5 w-4.5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-display text-lg font-semibold text-solar-white sm:text-xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="hidden truncate text-xs text-solar-muted sm:block">{subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              <ConnectionBadge status={connectionStatus} />

              <div
                className="hidden items-center gap-1.5 rounded-full border border-solar-border bg-solar-card px-2.5 py-1 text-xs text-solar-muted md:inline-flex"
                title={lastUpdateAt ? `Exact timestamp: ${formatTimestamp(lastUpdateAt)}` : 'No successful update yet'}
              >
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="tabular-nums">
                  {lastUpdateAt
                    ? `${formatTimestamp(lastUpdateAt)} (${formatRelativeAge(lastUpdateAt, now)})`
                    : 'No data yet'}
                </span>
              </div>

              <DataModeBadge mode={mode} onToggle={setMode} />

              <button
                type="button"
                onClick={handleRefresh}
                disabled={mode === 'live' && !settings.baseUrl}
                title="Refresh telemetry now"
                aria-label="Manual refresh"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-solar-border bg-solar-card px-3 text-xs font-medium text-solar-white transition hover:border-solar-green/60 hover:text-solar-green disabled:cursor-not-allowed disabled:opacity-45"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${spinning ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>
          </div>
          <DemoModeBanner />
        </header>

        <main
          className={`flex-1 px-4 py-6 sm:px-6 lg:px-8 ${
            settings.compactLayout ? 'space-y-4' : 'space-y-6'
          }`}
        >
          {actions && <div className="flex flex-wrap items-center justify-end gap-2">{actions}</div>}
          {children}
        </main>
      </div>
    </div>
  );
}
