import { AlertTriangle, RefreshCw } from 'lucide-react';

export function ErrorState({
  title = 'Connection Error',
  message,
  onRetry,
  retryLabel = 'Retry',
  secondaryAction,
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-4 rounded-2xl border border-solar-red/35 bg-solar-red/5 p-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-solar-red/40 bg-solar-red/10 text-solar-red">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-solar-white">{title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-solar-muted">{message}</p>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        {secondaryAction}
        {onRetry && (
          <button type="button" onClick={onRetry} className="btn-secondary px-4 py-2 text-xs">
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            {retryLabel}
          </button>
        )}
      </div>
    </div>
  );
}
