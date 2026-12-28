import { NavLink } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  Droplets,
  Home,
  LayoutDashboard,
  Mail,
  Server,
  Settings,
  User,
  X,
} from 'lucide-react';
import { Logo } from '../common/Logo';

const SIDEBAR_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/monitoring', label: 'Live Monitoring', icon: Activity },
  { to: '/tracking', label: 'Solar Tracking', icon: Compass },
  { to: '/cooling', label: 'Cooling Control', icon: Droplets },
  { to: '/components', label: 'Device Components', icon: Cpu },
  { to: '/devices', label: 'Connected Device', icon: Server },
  { to: '/analytics', label: 'Historical Analytics', icon: BarChart3 },
  { to: '/profile', label: 'User Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/contact', label: 'Contact', icon: Mail },
];

export function DashboardSidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const navContent = (isCompact) => (
    <div className="flex h-full flex-col">
      <div
        className={`flex h-16 items-center border-b border-solar-border px-4 ${
          isCompact ? 'justify-center' : 'justify-between'
        }`}
      >
        {isCompact ? <Logo to="/" size="sm" /> : <Logo to="/" size="md" />}
        {mobileOpen && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-solar-muted hover:bg-solar-elevated hover:text-solar-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Dashboard navigation">
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onCloseMobile}
              title={isCompact ? item.label : undefined}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  isCompact ? 'justify-center' : ''
                } ${
                  isActive
                    ? 'border border-solar-green/30 bg-solar-green/10 text-solar-green'
                    : 'border border-transparent text-solar-muted hover:bg-solar-elevated hover:text-solar-white'
                }`
              }
            >
              <Icon className="h-4.5 w-4.5 h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              {!isCompact && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-solar-border p-3 space-y-1">
        <NavLink
          to="/"
          onClick={onCloseMobile}
          title={isCompact ? 'Back to Home' : undefined}
          className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-solar-muted transition hover:bg-solar-elevated hover:text-solar-white ${
            isCompact ? 'justify-center' : ''
          }`}
        >
          <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!isCompact && <span>Public Home</span>}
        </NavLink>

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`hidden w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-solar-muted transition hover:bg-solar-elevated hover:text-solar-white lg:flex ${
            isCompact ? 'justify-center' : ''
          }`}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          ) : (
            <>
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-solar-border bg-solar-bgSecondary transition-all duration-200 lg:sticky lg:top-0 lg:block lg:h-screen ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {navContent(collapsed)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[82vw] border-r border-solar-border bg-solar-bgSecondary shadow-card">
            {navContent(false)}
          </aside>
        </div>
      )}
    </>
  );
}
