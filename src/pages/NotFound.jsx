import { Link } from 'react-router-dom';
import { Home, LayoutDashboard } from 'lucide-react';
import { PublicLayout } from '../components/layout/PublicLayout';

export default function NotFound() {
  return (
    <PublicLayout>
      <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
        <span className="rounded-full border border-solar-green/35 bg-solar-green/10 px-3 py-1 font-mono text-xs font-semibold text-solar-green">
          ERROR 404
        </span>
        <h1 className="mt-4 font-display text-4xl font-bold text-solar-white sm:text-5xl">
          Route Not Found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-solar-muted">
          The page you requested does not exist on the SolarSync platform. Return to the homepage or
          jump directly to the telemetry dashboard.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-secondary">
            <Home className="h-4 w-4" aria-hidden="true" /> Back to Home
          </Link>
          <Link to="/dashboard" className="btn-primary">
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" /> Open Dashboard
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}
