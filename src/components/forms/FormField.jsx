export function FormField({ id, label, error, hint, children }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-xs font-medium text-solar-white">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs text-solar-red" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-solar-muted">{hint}</p>
      ) : null}
    </div>
  );
}
