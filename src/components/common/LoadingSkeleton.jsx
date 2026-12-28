export function LoadingSkeleton({ className = 'h-24 w-full' }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading content"
      className={`animate-pulse rounded-2xl border border-solar-border/60 bg-solar-card/70 ${className}`}
    />
  );
}
