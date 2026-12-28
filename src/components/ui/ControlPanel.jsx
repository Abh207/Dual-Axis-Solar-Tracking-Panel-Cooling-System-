export function ControlPanel({
  title,
  subtitle,
  icon: Icon,
  badge,
  children,
  controls,
  footer,
  className = '',
}) {
  return (
    <section
      className={`flex flex-col justify-between overflow-hidden rounded-lg border border-solar-border bg-solar-card ${className}`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-solar-border bg-solar-bgSecondary px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            {Icon && <Icon className="h-4 w-4 text-solar-muted" aria-hidden="true" />}
            <div>
              <h3 className="font-display text-sm font-semibold tracking-tight text-solar-white">
                {title}
              </h3>
              {subtitle && (
                <p className="font-mono text-[10px] uppercase tracking-wider text-solar-muted">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          {badge}
        </div>

        <div className="p-5">{children}</div>
      </div>

      <div>
        {controls && (
          <div className="border-t border-solar-border bg-solar-bgSecondary/55 px-5 py-4">
            {controls}
          </div>
        )}
        {footer && (
          <div className="border-t border-solar-border/70 px-5 py-2.5 text-xs text-solar-muted">
            {footer}
          </div>
        )}
      </div>
    </section>
  );
}
