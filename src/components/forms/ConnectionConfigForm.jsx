import { useState } from 'react';
import { CheckCircle2, Loader2, Plug, XCircle } from 'lucide-react';
import { fetchTelemetry } from '../../services/esp32Api';
import { isMixedContentRisk, validateBaseUrl } from '../../utils/validators';
import { FormField } from './FormField';

export function ConnectionConfigForm({ initialSettings, onSave }) {
  const [deviceName, setDeviceName] = useState(initialSettings.deviceName);
  const [baseUrlInput, setBaseUrlInput] = useState(initialSettings.baseUrl);
  const [timeoutMs, setTimeoutMs] = useState(String(initialSettings.timeoutMs));
  const [refreshIntervalMs, setRefreshIntervalMs] = useState(
    String(initialSettings.refreshIntervalMs)
  );
  const [errors, setErrors] = useState({});
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const validateAll = () => {
    const nextErrors = {};
    if (!deviceName.trim()) nextErrors.deviceName = 'Device name is required.';
    if (baseUrlInput.trim()) {
      const check = validateBaseUrl(baseUrlInput);
      if (!check.valid) nextErrors.baseUrl = check.error;
    }
    const t = Number(timeoutMs);
    if (!Number.isFinite(t) || t < 1000 || t > 15000) {
      nextErrors.timeoutMs = 'Timeout must be between 1000 and 15000 ms.';
    }
    const r = Number(refreshIntervalMs);
    if (!Number.isFinite(r) || r < 1000 || r > 10000) {
      nextErrors.refreshIntervalMs = 'Refresh interval must be between 1000 and 10000 ms.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!validateAll()) return;
    const normalized = baseUrlInput.trim()
      ? validateBaseUrl(baseUrlInput).normalized
      : '';
    onSave({
      deviceName: deviceName.trim(),
      baseUrl: normalized,
      timeoutMs: Number(timeoutMs),
      refreshIntervalMs: Number(refreshIntervalMs),
    });
    setBaseUrlInput(normalized);
  };

  const handleTest = async () => {
    setTestResult(null);
    const check = validateBaseUrl(baseUrlInput);
    if (!check.valid) {
      setErrors((prev) => ({ ...prev, baseUrl: check.error }));
      return;
    }
    setErrors((prev) => ({ ...prev, baseUrl: undefined }));
    setTesting(true);
    try {
      const sample = await fetchTelemetry(check.normalized, {
        timeoutMs: Math.min(15000, Math.max(1000, Number(timeoutMs) || 4000)),
      });
      setTestResult({
        ok: true,
        message: `Connected to ${check.normalized}/json — Voltage: ${
          sample.voltage ?? 'invalid'
        } V, Temp1: ${sample.temp1Valid ? `${sample.temp1}°C` : 'invalid'}, Pump: ${
          sample.pumpValid ? (sample.pump === 1 ? 'ON' : 'OFF') : 'invalid'
        }.`,
      });
    } catch (err) {
      setTestResult({
        ok: false,
        message: err.message,
        code: err.code,
      });
    } finally {
      setTesting(false);
    }
  };

  const mixedContent = baseUrlInput.trim() && isMixedContentRisk(validateBaseUrl(baseUrlInput).normalized);

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="cfg-name" label="Device Name" error={errors.deviceName}>
          <input
            id="cfg-name"
            type="text"
            value={deviceName}
            onChange={(e) => setDeviceName(e.target.value)}
            placeholder="SolarSync ESP32 Controller"
            className="input-field"
          />
        </FormField>

        <FormField
          id="cfg-url"
          label="ESP32 IP Address or API Base URL"
          error={errors.baseUrl}
          hint="Example format only: http://192.168.1.105 (leave blank if unconfigured)."
        >
          <input
            id="cfg-url"
            type="text"
            value={baseUrlInput}
            onChange={(e) => {
              setBaseUrlInput(e.target.value);
              setTestResult(null);
            }}
            placeholder="http://ESP32_IP_ADDRESS"
            className="input-field font-mono"
          />
        </FormField>

        <FormField
          id="cfg-timeout"
          label="Connection Timeout (ms)"
          error={errors.timeoutMs}
          hint="Recommended: 3000–5000 ms."
        >
          <input
            id="cfg-timeout"
            type="number"
            min={1000}
            max={15000}
            step={500}
            value={timeoutMs}
            onChange={(e) => setTimeoutMs(e.target.value)}
            className="input-field tabular-nums"
          />
        </FormField>

        <FormField
          id="cfg-refresh"
          label="Refresh Interval (ms)"
          error={errors.refreshIntervalMs}
          hint="Default: 1500 ms (non-overlapping polling)."
        >
          <input
            id="cfg-refresh"
            type="number"
            min={1000}
            max={10000}
            step={250}
            value={refreshIntervalMs}
            onChange={(e) => setRefreshIntervalMs(e.target.value)}
            className="input-field tabular-nums"
          />
        </FormField>
      </div>

      {mixedContent && (
        <div className="rounded-xl border border-solar-amber/40 bg-solar-amber/10 p-3 text-xs leading-relaxed text-solar-amber">
          <strong>Mixed Content Warning:</strong> This page is loaded over HTTPS while the ESP32 URL
          uses HTTP. Modern browsers typically block insecure HTTP requests from HTTPS pages. Use a
          local HTTP origin or a secure TLS gateway.
        </div>
      )}

      {testResult && (
        <div
          role="status"
          className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed ${
            testResult.ok
              ? 'border-solar-green/40 bg-solar-green/10 text-solar-green'
              : 'border-solar-red/40 bg-solar-red/10 text-solar-red'
          }`}
        >
          {testResult.ok ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <div>
            <p className="font-semibold">
              {testResult.ok ? 'Connection Verified' : 'Connection Test Failed'}
            </p>
            <p className="mt-0.5 text-solar-white/90">{testResult.message}</p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button type="submit" className="btn-primary">
          Save Configuration
        </button>
        <button
          type="button"
          onClick={handleTest}
          disabled={testing || !baseUrlInput.trim()}
          className="btn-secondary"
        >
          {testing ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Plug className="h-4 w-4" aria-hidden="true" />
          )}
          {testing ? 'Testing /json…' : 'Test Connection'}
        </button>
      </div>
    </form>
  );
}
