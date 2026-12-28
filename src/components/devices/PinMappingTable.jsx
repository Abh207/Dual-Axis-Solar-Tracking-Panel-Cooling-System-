import { CheckCircle2, MinusCircle } from 'lucide-react';
import { PIN_MAPPINGS } from '../../data/hardwareData';

export function PinMappingTable() {
  return (
    <div className="panel overflow-hidden">
      <div className="border-b border-solar-border px-5 py-4">
        <h3 className="font-display text-base font-semibold text-solar-white">
          ESP32 GPIO Pin Mapping Reference
        </h3>
        <p className="mt-0.5 text-xs text-solar-muted">
          Derived directly from the current Arduino-ESP32 firmware configuration.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead>
            <tr className="border-b border-solar-border bg-solar-bgSecondary text-[11px] font-semibold uppercase tracking-wider text-solar-muted">
              <th className="px-5 py-3">Pin</th>
              <th className="px-5 py-3">Peripheral</th>
              <th className="px-5 py-3">Connected Component</th>
              <th className="px-5 py-3">Direction</th>
              <th className="px-5 py-3">In /json API</th>
              <th className="px-5 py-3">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-solar-border/60">
            {PIN_MAPPINGS.map((row) => (
              <tr key={row.gpio} className="transition hover:bg-solar-elevated/50">
                <td className="px-5 py-3 font-mono text-xs font-semibold text-solar-green">
                  {row.gpio}
                </td>
                <td className="px-5 py-3 font-mono text-xs text-solar-cyan">{row.peripheral}</td>
                <td className="px-5 py-3 font-medium text-solar-white">{row.component}</td>
                <td className="px-5 py-3 text-xs text-solar-muted">{row.direction}</td>
                <td className="px-5 py-3">
                  {row.apiExposed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-solar-green">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Yes
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-solar-amber">
                      <MinusCircle className="h-3.5 w-3.5" aria-hidden="true" /> No
                    </span>
                  )}
                </td>
                <td className="px-5 py-3 text-xs text-solar-muted">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
