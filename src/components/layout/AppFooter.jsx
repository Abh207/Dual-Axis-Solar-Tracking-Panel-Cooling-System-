import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight, CheckCircle2, Github, Mail } from 'lucide-react';
import { useDevice } from '../../context/DeviceContext';
import { isValidEmail } from '../../utils/validators';
import { ConnectionBadge } from '../common/ConnectionBadge';
import { Logo } from '../common/Logo';

export function AppFooter() {
  const { connectionStatus } = useDevice();
  const repoUrl = import.meta.env.VITE_PROJECT_REPO_URL?.trim();
  const year = new Date().getFullYear();

  const [email, setEmail] = useState('');
  const [subError, setSubError] = useState('');
  const [demoSubscribed, setDemoSubscribed] = useState(false);

  const handleNewsletter = (e) => {
    e.preventDefault();
    setSubError('');
    if (!isValidEmail(email)) {
      setSubError('Enter a valid email address.');
      return;
    }
    // Honest demo state: no newsletter backend is configured
    setDemoSubscribed(true);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative overflow-hidden border-t border-solar-border bg-solar-bgSecondary">
      {/* Subtle technical grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-tech-grid bg-grid opacity-30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-solar-green/60 to-transparent"
      />

      {/* Animated decorative energy-flow divider */}
      <svg
        viewBox="0 0 1200 18"
        preserveAspectRatio="none"
        className="relative z-10 h-4 w-full"
        aria-hidden="true"
      >
        <line x1="0" y1="9" x2="1200" y2="9" stroke="#29362E" strokeWidth="1" />
        <line
          x1="0"
          y1="9"
          x2="1200"
          y2="9"
          stroke="#39FF88"
          strokeWidth="1.5"
          strokeOpacity="0.65"
          className="energy-flow-line"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Brand */}
          <div className="space-y-5 lg:col-span-3">
            <Logo size="md" showTagline />
            <p className="text-sm leading-relaxed text-solar-muted">
              A connected solar monitoring and control platform built around dual-axis tracking,
              temperature sensing, and ESP32-based automation.
            </p>

            {/* Mini solar schematic mark */}
            <div className="inline-flex items-center gap-3 rounded-lg border border-solar-border bg-solar-card px-3.5 py-2.5">
              <svg viewBox="0 0 44 28" className="h-7 w-11 shrink-0" aria-hidden="true">
                <rect
                  x="2"
                  y="3"
                  width="26"
                  height="16"
                  rx="2"
                  fill="#0c1f1a"
                  stroke="#39FF88"
                  strokeOpacity="0.7"
                  strokeWidth="1.2"
                />
                <path d="M10.5 3v16M19.5 3v16M2 11h26" stroke="#38D9FF" strokeOpacity="0.4" strokeWidth="0.9" />
                <path d="M28 11h7l4 9" fill="none" stroke="#39FF88" strokeWidth="1.2" className="energy-flow-line" />
                <circle cx="39" cy="21" r="3" fill="#121A15" stroke="#39FF88" strokeWidth="1.2" />
              </svg>
              <div className="text-[11px] leading-tight">
                <span className="block font-semibold text-solar-white">ESP32 Telemetry</span>
                <span className="font-mono text-solar-muted">HTTP JSON • Port 80</span>
              </div>
            </div>

            <div className="pt-0.5">
              <ConnectionBadge status={connectionStatus} />
            </div>
          </div>

          {/* Column 2: Platform */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-solar-white">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { to: '/dashboard', label: 'Dashboard' },
                { to: '/monitoring', label: 'Live Monitoring' },
                { to: '/tracking', label: 'Solar Tracking' },
                { to: '/cooling', label: 'Cooling Control' },
                { to: '/analytics', label: 'Analytics' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="group inline-flex items-center gap-1 text-solar-muted transition-all duration-150 hover:translate-x-0.5 hover:text-solar-green"
                  >
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Project */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-solar-white">
              Project
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { to: '/about', label: 'About the Project' },
                { to: '/features', label: 'Features' },
                { to: '/components', label: 'Hardware Components' },
                { to: '/devices', label: 'Device Details' },
                { to: '/about#architecture', label: 'System Architecture' },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="group inline-flex items-center gap-1 text-solar-muted transition-all duration-150 hover:translate-x-0.5 hover:text-solar-green"
                  >
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Support */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-solar-white">
              Support
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { to: '/contact', label: 'Contact' },
                { to: '/devices', label: 'Troubleshooting' },
                { to: '/devices#cors-guide', label: 'Documentation' },
                { to: '/settings#privacy', label: 'Privacy Policy' },
                { to: '/settings#terms', label: 'Terms of Use' },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="group inline-flex items-center gap-1 text-solar-muted transition-all duration-150 hover:translate-x-0.5 hover:text-solar-green"
                  >
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 5: Updates (honestly labelled demo state) */}
          <div className="space-y-4 lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-solar-white">
              Project Updates
            </h3>
            <p className="text-xs leading-relaxed text-solar-muted">
              No email backend is connected yet — this form validates locally in demonstration mode
              only.
            </p>

            {demoSubscribed ? (
              <div className="flex items-start gap-2 rounded-lg border border-solar-cyan/35 bg-solar-cyan/10 p-3 text-xs text-solar-cyan">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Validated locally (<strong>not subscribed</strong> — connect a mailing backend to
                  store addresses).
                </span>
              </div>
            ) : (
              <form onSubmit={handleNewsletter} className="space-y-2" noValidate>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-solar-muted"
                    aria-hidden="true"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    aria-label="Email address for project updates (demo)"
                    className="input-field pl-9 py-2 text-xs"
                  />
                </div>
                {subError && <p className="text-[11px] text-solar-red">{subError}</p>}
                <button type="submit" className="btn-secondary w-full justify-center py-2 text-xs">
                  Preview Subscribe (Demo)
                </button>
              </form>
            )}

            {repoUrl && (
              <a
                href={repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-solar-green hover:underline"
              >
                <Github className="h-3.5 w-3.5" aria-hidden="true" />
                Source Repository
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-solar-border/80 pt-6 text-xs text-solar-muted sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <p className="text-solar-white/85">
              © {year} <span className="font-semibold text-solar-white">SolarSync</span>. All rights
              reserved.
            </p>
            <Link to="/settings#privacy" className="transition hover:text-solar-green">
              Privacy Policy
            </Link>
            <Link to="/settings#terms" className="transition hover:text-solar-green">
              Terms of Use
            </Link>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll back to top"
            className="group inline-flex items-center gap-1.5 rounded-lg border border-solar-border bg-solar-card px-3 py-1.5 text-xs font-medium text-solar-white transition-all duration-200 hover:border-solar-green/50 hover:text-solar-green"
          >
            <span>Back to top</span>
            <ArrowUp
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </footer>
  );
}
