import { Link } from 'react-router-dom';

export function Logo({ to = '/', size = 'md', showTagline = false }) {
  const dim = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';

  const inner = (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`${dim} relative flex items-center justify-center rounded-xl border border-solar-green/40 bg-solar-bgSecondary shadow-glow-sm`}
      >
        <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden="true">
          <circle cx="16" cy="16" r="4.5" fill="#39FF88" />
          <path
            d="M16 4v3.5M16 24.5V28M4 16h3.5M24.5 16H28M7.5 7.5l2.5 2.5M22 22l2.5 2.5M24.5 7.5L22 10M10 22l-2.5 2.5"
            stroke="#39FF88"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <rect
            x="10.5"
            y="10.5"
            width="11"
            height="11"
            rx="2.5"
            fill="none"
            stroke="#00C875"
            strokeWidth="1.2"
            opacity="0.55"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className={`font-display font-bold tracking-tight text-solar-white ${textSize}`}>
          Solar<span className="text-solar-green">Sync</span>
        </span>
        {showTagline && (
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-solar-muted">
            ESP32 IoT Platform
          </span>
        )}
      </span>
    </span>
  );

  if (!to) return inner;
  return (
    <Link to={to} className="inline-flex items-center focus-visible:rounded-xl" aria-label="SolarSync Home">
      {inner}
    </Link>
  );
}
