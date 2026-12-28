const IPV4_REGEX =
  /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;

export function isValidIpv4(ip) {
  if (typeof ip !== 'string') return false;
  return IPV4_REGEX.test(ip.trim());
}

export function normalizeBaseUrl(raw) {
  if (!raw || typeof raw !== 'string') return '';
  let trimmed = raw.trim();
  if (!trimmed) return '';
  // Remove trailing slashes
  trimmed = trimmed.replace(/\/+$/, '');
  // Prepend http:// only when no explicit URL scheme is present
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)) {
    trimmed = `http://${trimmed}`;
  }
  return trimmed;
}

export function validateBaseUrl(raw) {
  if (!raw || !raw.trim()) {
    return { valid: false, error: 'Please enter an ESP32 IP address or base URL.' };
  }
  const normalized = normalizeBaseUrl(raw);
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { valid: false, error: 'URL must use http:// or https:// protocol.' };
    }
    if (!parsed.hostname) {
      return { valid: false, error: 'URL must include a valid hostname or IP address.' };
    }
    return { valid: true, normalized: `${parsed.protocol}//${parsed.host}`, url: parsed };
  } catch {
    return {
      valid: false,
      error: 'Invalid address format. Example: 192.168.1.105 or http://192.168.1.105',
    };
  }
}

export function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isMixedContentRisk(baseUrl) {
  if (typeof window === 'undefined' || !baseUrl) return false;
  try {
    const pageProto = window.location.protocol;
    const targetProto = new URL(baseUrl).protocol;
    return pageProto === 'https:' && targetProto === 'http:';
  } catch {
    return false;
  }
}

/**
 * Validate a DS18B20 temperature reading.
 * -127°C is the standard DallasTemperature DEVICE_DISCONNECTED_C error code.
 * 85°C is the DS18B20 power-on reset value (flagged as warning rather than invalid).
 */
export function validateTemperature(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return { valid: false, value: null, warning: null, reason: 'Non-numeric or missing sensor value' };
  }
  if (value === -127 || value <= -126.9) {
    return {
      valid: false,
      value: null,
      warning: null,
      reason: 'DS18B20 disconnected (-127°C error code)',
    };
  }
  if (value < -55 || value > 125) {
    return {
      valid: false,
      value: null,
      warning: null,
      reason: 'Out of DS18B20 operating range (-55°C to +125°C)',
    };
  }
  if (Math.abs(value - 85) < 0.01) {
    return {
      valid: true,
      value,
      warning: 'Reading is exactly 85.0°C (DS18B20 power-on reset value). Verify sensor conversion.',
      reason: null,
    };
  }
  return { valid: true, value, warning: null, reason: null };
}

export function validateServoAngle(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return { valid: false, value: null, reason: 'Missing or non-numeric angle' };
  }
  if (value < 0 || value > 180) {
    return {
      valid: false,
      value,
      reason: `Angle ${value}° outside expected 0°–180° servo range`,
    };
  }
  return { valid: true, value, reason: null };
}
