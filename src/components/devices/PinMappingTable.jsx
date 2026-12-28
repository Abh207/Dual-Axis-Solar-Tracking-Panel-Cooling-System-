import { CheckCircle2, MinusCircle } from 'lucide-react';
import { PIN_MAPPINGS } from '../../data/hardwareData';

export function PinMappingTable() {
  return (
    <div className="overflow-hidden rounded-lg border border-solar-border bg-solar-card">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead>
            <tr className="border-b border-solar-border bg-solar-bgSecondary font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-solar-muted">
              <th className="px-5 py-3">Pin</th>
              <th className="px-5 py-3">Peripheral</th>
              <th className="px-5 py-3">Connected Component</th>
              <th className="px-5 py-3">Direction</th>
              <th className="px-5 py-3">In /json</th>
              <th className="px-5 py-3">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-solar-border/60">
            {PIN_MAPPINGS.map((row) => (
              <tr key={row.gpio} className="transition-colors hover:bg-solar-elevated/60">
                <td className="px-5 py-3 font-mono text-xs font-semibold text-solar-green">
                  {row.gpio}
                </td>
                <td className="px-5 py-3 font-mono text-xs text-solar-cyan">{row.peripheral}</td>
                <td className="px-5 py-3 text-xs font-medium text-solar-white">{row.component}</td>
                <td className="px-5 py-3 text-xs text-solar-muted">{row.direction}</td>
                <td className="px-5 py-3">
                  {row.apiExposed ? (
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-solar-green">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Yes
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-solar-amber">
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
