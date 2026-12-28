export function cToF(c) {
  return (c * 9) / 5 + 32;
}

export function formatTemperature(celsius, unit = 'C', decimals = 1) {
  if (typeof celsius !== 'number' || !Number.isFinite(celsius)) return '—';
  const val = unit === 'F' ? cToF(celsius) : celsius;
  return `${val.toFixed(decimals)} °${unit}`;
}

export function formatTempValue(celsius, unit = 'C', decimals = 1) {
  if (typeof celsius !== 'number' || !Number.isFinite(celsius)) return null;
  const val = unit === 'F' ? cToF(celsius) : celsius;
  return val.toFixed(decimals);
}

export function formatNumber(val, decimals = 2) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return '—';
  return val.toFixed(decimals);
}

export function formatAngle(val) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return '—';
  return `${Math.round(val)}°`;
}

export function formatTimestamp(ts) {
  if (!ts) return 'Never';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return 'Never';
  return d.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatDateTime(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatRelativeAge(ts, now = Date.now()) {
  if (!ts) return 'No data yet';
  const diffSec = Math.max(0, Math.floor((now - ts) / 1000));
  if (diffSec < 2) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const min = Math.floor(diffSec / 60);
  if (min < 60) return `${min}m ${diffSec % 60}s ago`;
  const hr = Math.floor(min / 60);
  return `${hr}h ${min % 60}m ago`;
}
