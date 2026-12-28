import { normalizeBaseUrl, validateServoAngle, validateTemperature } from '../utils/validators.js';

export class Esp32ApiError extends Error {
  constructor(message, { code = 'UNKNOWN', status = null, cause = null } = {}) {
    super(message);
    this.name = 'Esp32ApiError';
    this.code = code;
    this.status = status;
    this.cause = cause;
  }
}

async function fetchWithTimeout(url, { timeoutMs = 4000, method = 'GET' } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method,
      signal: controller.signal,
      cache: 'no-store',
      mode: 'cors',
    });
    return response;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Esp32ApiError(`Request timed out after ${timeoutMs} ms.`, {
        code: 'TIMEOUT',
        cause: err,
      });
    }
    throw new Esp32ApiError(
      'Unable to reach the ESP32. Check network connectivity, IP address, CORS headers, and mixed-content restrictions.',
      { code: 'CORS_OR_NETWORK', cause: err }
    );
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Validates and normalizes the raw ESP32 /json payload without inventing missing values.
 */
export function parseTelemetryPayload(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Esp32ApiError('ESP32 returned a non-object JSON payload.', {
      code: 'INVALID_SCHEMA',
    });
  }

  const requiredKeys = ['voltage', 'current', 'temp1', 'temp2', 'servoX', 'servoY', 'pump'];
  const missingKeys = requiredKeys.filter((k) => !(k in raw));
  if (missingKeys.length > 0) {
    throw new Esp32ApiError(
      `JSON payload is missing expected field(s): ${missingKeys.join(', ')}.`,
      { code: 'INVALID_SCHEMA' }
    );
  }

  const voltage =
    typeof raw.voltage === 'number' && Number.isFinite(raw.voltage) ? raw.voltage : null;
  const current =
    typeof raw.current === 'number' && Number.isFinite(raw.current) ? raw.current : null;

  // Power is calculated strictly when both voltage and current readings are valid.
  const calculatedPower = voltage !== null && current !== null ? voltage * current : null;
  const firmwarePower =
    typeof raw.power === 'number' && Number.isFinite(raw.power) ? raw.power : null;

  const temp1 = validateTemperature(raw.temp1);
  const temp2 = validateTemperature(raw.temp2);
  const servoX = validateServoAngle(raw.servoX);
  const servoY = validateServoAngle(raw.servoY);

  let pump = null;
  if (raw.pump === 1 || raw.pump === true) pump = 1;
  else if (raw.pump === 0 || raw.pump === false) pump = 0;

  return {
    timestamp: Date.now(),
    source: 'live',
    raw,
    voltage,
    current,
    power: calculatedPower,
    firmwarePower,
    temp1: temp1.value,
    temp1Valid: temp1.valid,
    temp1Reason: temp1.reason,
    temp1Warning: temp1.warning,
    temp2: temp2.value,
    temp2Valid: temp2.valid,
    temp2Reason: temp2.reason,
    temp2Warning: temp2.warning,
    tempDiff:
      temp1.valid && temp2.valid ? Math.abs(temp1.value - temp2.value) : null,
    servoX: servoX.value,
    servoXValid: servoX.valid,
    servoXReason: servoX.reason,
    servoY: servoY.value,
    servoYValid: servoY.valid,
    servoYReason: servoY.reason,
    pump,
    pumpValid: pump !== null,
    // Not exposed by current ESP32 firmware:
    ldr: null,
    trackingEnabled: null,
  };
}

export async function fetchTelemetry(baseUrl, { timeoutMs = 4000 } = {}) {
  const normalized = normalizeBaseUrl(baseUrl);
  if (!normalized) {
    throw new Esp32ApiError('ESP32 base URL is not configured.', { code: 'NOT_CONFIGURED' });
  }

  const response = await fetchWithTimeout(`${normalized}/json`, { timeoutMs });
  if (!response.ok) {
    throw new Esp32ApiError(`ESP32 responded with HTTP ${response.status} (${response.statusText || 'Error'}).`, {
      code: 'HTTP_ERROR',
      status: response.status,
    });
  }

  let data;
  try {
    data = await response.json();
  } catch (err) {
    throw new Esp32ApiError('ESP32 /json endpoint did not return valid JSON.', {
      code: 'INVALID_JSON',
      cause: err,
    });
  }

  return parseTelemetryPayload(data);
}

/**
 * Issues a pump command (/pump/on or /pump/off) and IMMEDIATELY verifies the resulting
 * hardware state by querying /json. Never claims success without verification.
 */
export async function setPumpState(baseUrl, turnOn, { timeoutMs = 5000 } = {}) {
  const normalized = normalizeBaseUrl(baseUrl);
  if (!normalized) {
    throw new Esp32ApiError('ESP32 base URL is not configured.', { code: 'NOT_CONFIGURED' });
  }

  const endpoint = turnOn ? '/pump/on' : '/pump/off';
  const expectedPump = turnOn ? 1 : 0;

  let commandError = null;
  try {
    const response = await fetchWithTimeout(`${normalized}${endpoint}`, { timeoutMs });
    if (!response.ok) {
      commandError = new Esp32ApiError(
        `Command ${endpoint} returned HTTP ${response.status}.`,
        { code: 'HTTP_ERROR', status: response.status }
      );
    }
  } catch (err) {
    commandError = err;
  }

  // Always attempt to verify actual device state via /json, even if the command timed out.
  let verifiedTelemetry = null;
  let verifyError = null;
  try {
    verifiedTelemetry = await fetchTelemetry(normalized, { timeoutMs });
  } catch (err) {
    verifyError = err;
  }

  if (verifiedTelemetry && verifiedTelemetry.pump === expectedPump) {
    return {
      verified: true,
      uncertain: false,
      pumpState: verifiedTelemetry.pump,
      telemetry: verifiedTelemetry,
      warning: commandError
        ? `Command request reported an error (${commandError.message}), but /json confirms pump is now ${turnOn ? 'ON' : 'OFF'}.`
        : null,
      error: null,
    };
  }

  if (commandError?.code === 'TIMEOUT' || verifyError?.code === 'TIMEOUT') {
    return {
      verified: false,
      uncertain: true,
      pumpState: verifiedTelemetry?.pump ?? null,
      telemetry: verifiedTelemetry,
      warning:
        'Pump command or verification timed out. Physical pump state is UNCERTAIN — inspect hardware or refresh telemetry before retrying.',
      error: (verifyError || commandError)?.message || 'Timeout occurred.',
    };
  }

  if (verifiedTelemetry && verifiedTelemetry.pumpValid && verifiedTelemetry.pump !== expectedPump) {
    return {
      verified: false,
      uncertain: false,
      pumpState: verifiedTelemetry.pump,
      telemetry: verifiedTelemetry,
      warning: null,
      error: `Command ${endpoint} completed, but /json still reports pump as ${
        verifiedTelemetry.pump === 1 ? 'ON' : 'OFF'
      }.`,
    };
  }

  return {
    verified: false,
    uncertain: true,
    pumpState: null,
    telemetry: null,
    warning:
      'Unable to confirm pump state after issuing command. Check ESP32 connectivity and refresh manually.',
    error: (verifyError || commandError)?.message || 'State verification failed.',
  };
}
