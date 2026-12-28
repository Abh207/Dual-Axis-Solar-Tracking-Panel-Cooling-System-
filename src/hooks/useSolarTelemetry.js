import { useCallback, useEffect, useRef } from 'react';
import { fetchTelemetry } from '../services/esp32Api';

/**
 * Generates one deterministic-feeling simulated telemetry snapshot.
 * Used ONLY in explicit DEMO mode — never substituted in LIVE mode.
 */
export function generateDemoSample(prev, demoPump) {
  const t = Date.now() / 1000;
  const wave = Math.sin(t / 12);
  const drift = Math.cos(t / 20);
  const voltage = Number((17.4 + wave * 1.15 + (Math.random() - 0.5) * 0.18).toFixed(2));
  const current = Number((1.95 + drift * 0.42 + (Math.random() - 0.5) * 0.08).toFixed(2));
  const power = Number((voltage * current).toFixed(2));

  const prevT1 = prev?.temp1 ?? 37.5;
  const targetT1 = demoPump === 1 ? 31.2 : 42.8 + wave * 2.1;
  const temp1 = Number((prevT1 + (targetT1 - prevT1) * 0.08 + (Math.random() - 0.5) * 0.12).toFixed(1));
  const temp2 = Number((29.4 + drift * 0.9 + (Math.random() - 0.5) * 0.1).toFixed(1));

  const servoX = Math.round(90 + Math.sin(t / 26) * 42);
  const servoY = Math.round(62 + Math.cos(t / 30) * 18);

  return {
    timestamp: Date.now(),
    source: 'demo',
    raw: {
      voltage,
      current,
      power,
      temp1,
      temp2,
      servoX,
      servoY,
      pump: demoPump,
    },
    voltage,
    current,
    power,
    firmwarePower: power,
    temp1,
    temp1Valid: true,
    temp1Reason: null,
    temp1Warning: null,
    temp2,
    temp2Valid: true,
    temp2Reason: null,
    temp2Warning: null,
    tempDiff: Number(Math.abs(temp1 - temp2).toFixed(1)),
    servoX,
    servoXValid: true,
    servoXReason: null,
    servoY,
    servoYValid: true,
    servoYReason: null,
    pump: demoPump,
    pumpValid: true,
    ldr: null,
    trackingEnabled: null,
  };
}

/**
 * Non-overlapping polling hook with AbortController timeouts and clean unmount handling.
 */
export function useSolarTelemetry({
  mode,
  baseUrl,
  timeoutMs,
  refreshIntervalMs,
  demoPump,
  enabled = true,
  onSuccess,
  onError,
  onDemoSample,
}) {
  const inFlightRef = useRef(false);
  const mountedRef = useRef(true);
  const lastDemoRef = useRef(null);
  const timerRef = useRef(null);

  // Latest callbacks in refs so polling loop doesn't tear down unnecessarily
  const callbacksRef = useRef({ onSuccess, onError, onDemoSample });
  callbacksRef.current = { onSuccess, onError, onDemoSample };

  const pollOnce = useCallback(async () => {
    if (!mountedRef.current || inFlightRef.current) return;

    if (mode === 'demo') {
      const sample = generateDemoSample(lastDemoRef.current, demoPump);
      lastDemoRef.current = sample;
      callbacksRef.current.onDemoSample?.(sample);
      return;
    }

    if (!baseUrl) {
      return;
    }

    inFlightRef.current = true;
    try {
      const sample = await fetchTelemetry(baseUrl, { timeoutMs });
      if (mountedRef.current) {
        callbacksRef.current.onSuccess?.(sample);
      }
    } catch (err) {
      if (mountedRef.current) {
        callbacksRef.current.onError?.(err);
      }
    } finally {
      inFlightRef.current = false;
    }
  }, [mode, baseUrl, timeoutMs, demoPump]);

  useEffect(() => {
    mountedRef.current = true;
    if (!enabled) return undefined;

    let cancelled = false;
    const scheduleNext = () => {
      if (cancelled || !mountedRef.current) return;
      timerRef.current = setTimeout(async () => {
        await pollOnce();
        scheduleNext();
      }, Math.max(500, refreshIntervalMs));
    };

    // Immediate first fetch
    pollOnce().then(() => scheduleNext());

    return () => {
      cancelled = true;
      mountedRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [enabled, pollOnce, refreshIntervalMs]);

  return { refreshNow: pollOnce };
}
