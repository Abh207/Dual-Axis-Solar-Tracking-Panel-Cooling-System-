import { FlaskConical, Radio } from 'lucide-react';
import { useDevice } from '../../context/DeviceContext';

export function DemoModeBanner() {
  const { mode, setMode } = useDevice();
  if (mode !== 'demo') return null;

  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-3 border-b border-solar-amber/35 bg-solar-amber/10 px-4 py-2.5 text-xs sm:px-6"
    >
      <div className="flex items-center gap-2.5 text-solar-amber">
        <FlaskConical className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          <strong className="font-semibold tracking-wide">DEMO MODE — SIMULATED DATA:</strong>{' '}
          All telemetry, charts, and pump states shown are simulated locally. No requests are sent
          to your physical ESP32 hardware.
        </span>
      </div>
      <button
        type="button"
        onClick={() => setMode('live')}
        className="inline-flex items-center gap-1.5 rounded-lg border border-solar-amber/50 bg-solar-bg/60 px-3 py-1 font-semibold text-solar-white transition hover:border-solar-green hover:text-solar-green"
      >
        <Radio className="h-3.5 w-3.5" aria-hidden="true" />
        Switch to LIVE
      </button>
    </div>
  );
}
