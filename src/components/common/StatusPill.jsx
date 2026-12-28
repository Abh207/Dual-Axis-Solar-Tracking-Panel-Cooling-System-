const VARIANT_CLASSES = {
  green: 'border-solar-green/35 bg-solar-green/10 text-solar-green',
  cyan: 'border-solar-cyan/35 bg-solar-cyan/10 text-solar-cyan',
  amber: 'border-solar-amber/40 bg-solar-amber/10 text-solar-amber',
  red: 'border-solar-red/40 bg-solar-red/10 text-solar-red',
  neutral: 'border-solar-border bg-solar-elevated text-solar-muted',
};

export function StatusPill({ variant = 'neutral', icon: Icon, children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium tracking-wide ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral} ${className}`}
    >
      {Icon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}
