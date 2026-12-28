import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { setPumpState as sendPumpCommand } from '../services/esp32Api';
import { isSupabaseConfigured, supabase } from '../services/supabase';
import { useSolarTelemetry } from '../hooks/useSolarTelemetry';
import { normalizeBaseUrl } from '../utils/validators';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const STORAGE_KEY = 'solarsync_device_settings_v1';
const MAX_HISTORY_POINTS = 900; // 15 min @ 1s

const DEFAULT_SETTINGS = {
  deviceName: 'SolarSync ESP32 Controller',
  baseUrl: normalizeBaseUrl(import.meta.env.VITE_DEFAULT_ESP32_URL || ''),
  timeoutMs: 4000,
  refreshIntervalMs: 1500,
  tempUnit: 'C',
  tempWarningC: 45,
  tempCriticalC: 60,
  compactLayout: false,
  browserNotifications: false,
  logToSupabase: false,
  chartShowVoltage: true,
  chartShowCurrent: true,
  chartShowPower: true,
  dashboardView: 'simple', // 'simple' | 'technical'
  temp1Label: 'Temperature Sensor 1',
  temp2Label: 'Temperature Sensor 2',
};

function loadSavedSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      deviceName: typeof parsed.deviceName === 'string' ? parsed.deviceName : DEFAULT_SETTINGS.deviceName,
      baseUrl: typeof parsed.baseUrl === 'string' ? normalizeBaseUrl(parsed.baseUrl) : DEFAULT_SETTINGS.baseUrl,
      timeoutMs: Math.min(15000, Math.max(1000, Number(parsed.timeoutMs) || DEFAULT_SETTINGS.timeoutMs)),
      refreshIntervalMs: Math.min(10000, Math.max(1000, Number(parsed.refreshIntervalMs) || DEFAULT_SETTINGS.refreshIntervalMs)),
      tempUnit: parsed.tempUnit === 'F' ? 'F' : 'C',
      tempWarningC: Number.isFinite(Number(parsed.tempWarningC)) ? Number(parsed.tempWarningC) : DEFAULT_SETTINGS.tempWarningC,
      tempCriticalC: Number.isFinite(Number(parsed.tempCriticalC)) ? Number(parsed.tempCriticalC) : DEFAULT_SETTINGS.tempCriticalC,
      compactLayout: Boolean(parsed.compactLayout),
      browserNotifications: Boolean(parsed.browserNotifications),
      logToSupabase: Boolean(parsed.logToSupabase),
      chartShowVoltage: parsed.chartShowVoltage !== false,
      chartShowCurrent: parsed.chartShowCurrent !== false,
      chartShowPower: parsed.chartShowPower !== false,
      dashboardView: parsed.dashboardView === 'technical' ? 'technical' : 'simple',
      temp1Label:
        typeof parsed.temp1Label === 'string' && parsed.temp1Label.trim()
          ? parsed.temp1Label.trim()
          : DEFAULT_SETTINGS.temp1Label,
      temp2Label:
        typeof parsed.temp2Label === 'string' && parsed.temp2Label.trim()
          ? parsed.temp2Label.trim()
          : DEFAULT_SETTINGS.temp2Label,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

const DeviceContext = createContext(null);

export function DeviceProvider({ children }) {
  const { addToast } = useToast();
  const { user } = useAuth();
  const [settings, setSettings] = useState(loadSavedSettings);
  const [mode, setModeState] = useState('live'); // 'live' | 'demo'

  // Live state (never polluted with demo readings)
  const [liveTelemetry, setLiveTelemetry] = useState(null);
  const [liveHistory, setLiveHistory] = useState([]);
  const [lastLiveSuccessAt, setLastLiveSuccessAt] = useState(null);
  const [lastError, setLastError] = useState(null);
  const [livePumpChangedAt, setLivePumpChangedAt] = useState(null);
  const prevLivePumpRef = useRef(null);

  // Demo state (strictly separate)
  const [demoTelemetry, setDemoTelemetry] = useState(null);
  const [demoHistory, setDemoHistory] = useState([]);
  const [demoPump, setDemoPump] = useState(0);
  const [demoPumpChangedAt, setDemoPumpChangedAt] = useState(null);

  // Command state
  const [pumpCommandPending, setPumpCommandPending] = useState(false);
  const [pumpWarning, setPumpWarning] = useState(null);

  // Tick for stale-data calculation
  const [now, setNow] = useState(() => Date.now());
  const lastSupabaseInsertRef = useRef(0);
  const lastAlertSentRef = useRef(0);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      if (patch.baseUrl !== undefined) {
        next.baseUrl = normalizeBaseUrl(patch.baseUrl);
        if (next.baseUrl !== prev.baseUrl) {
          setLiveTelemetry(null);
          setLiveHistory([]);
          setLastLiveSuccessAt(null);
          setLastError(null);
          prevLivePumpRef.current = null;
        }
      }
      return next;
    });
  }, []);

  const setMode = useCallback(
    (nextMode) => {
      const target = nextMode === 'demo' ? 'demo' : 'live';
      setModeState(target);
      setPumpWarning(null);
      addToast({
        title: target === 'demo' ? 'Demo Mode Enabled' : 'Live Hardware Mode',
        message:
          target === 'demo'
            ? 'Showing simulated data only. No commands will be sent to the ESP32.'
            : 'Switched back to live ESP32 hardware polling.',
        type: target === 'demo' ? 'warning' : 'info',
      });
    },
    [addToast]
  );

  const maybeNotifyHighTemp = useCallback(
    (sample) => {
      if (!settings.browserNotifications || mode !== 'live') return;
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
      const highest = Math.max(
        sample.temp1Valid ? sample.temp1 : -Infinity,
        sample.temp2Valid ? sample.temp2 : -Infinity
      );
      if (highest >= settings.tempCriticalC && Date.now() - lastAlertSentRef.current > 60000) {
        lastAlertSentRef.current = Date.now();
        new Notification('SolarSync Thermal Alert', {
          body: `Sensor reading reached ${highest.toFixed(1)}°C (threshold: ${settings.tempCriticalC}°C).`,
        });
      }
    },
    [settings.browserNotifications, settings.tempCriticalC, mode]
  );

  const maybePersistToSupabase = useCallback(
    async (sample) => {
      if (!settings.logToSupabase || !isSupabaseConfigured || !supabase || !user) return;
      // Throttle persistent DB writes to at most once every 10s
      if (Date.now() - lastSupabaseInsertRef.current < 10000) return;
      lastSupabaseInsertRef.current = Date.now();
      try {
        await supabase.from('telemetry_history').insert({
          user_id: user.id,
          device_name: settings.deviceName,
          voltage: sample.voltage,
          current: sample.current,
          power: sample.power,
          temp1: sample.temp1Valid ? sample.temp1 : null,
          temp2: sample.temp2Valid ? sample.temp2 : null,
          servo_x: sample.servoXValid ? Math.round(sample.servoX) : null,
          servo_y: sample.servoYValid ? Math.round(sample.servoY) : null,
          pump: sample.pumpValid ? sample.pump === 1 : null,
          recorded_at: new Date(sample.timestamp).toISOString(),
        });
      } catch {
        // Non-fatal: live monitoring continues uninterrupted
      }
    },
    [settings.logToSupabase, settings.deviceName, user]
  );

  const handleLiveSuccess = useCallback(
    (sample) => {
      setLiveTelemetry(sample);
      setLastLiveSuccessAt(sample.timestamp);
      setLastError(null);
      setLiveHistory((prev) => [...prev.slice(-(MAX_HISTORY_POINTS - 1)), sample]);

      if (sample.pumpValid) {
        if (prevLivePumpRef.current !== null && prevLivePumpRef.current !== sample.pump) {
          setLivePumpChangedAt(sample.timestamp);
        }
        prevLivePumpRef.current = sample.pump;
      }
      maybeNotifyHighTemp(sample);
      maybePersistToSupabase(sample);
    },
    [maybeNotifyHighTemp, maybePersistToSupabase]
  );

  const handleLiveError = useCallback((err) => {
    setLastError({
      message: err.message,
      code: err.code || 'UNKNOWN',
      timestamp: Date.now(),
    });
  }, []);

  const handleDemoSample = useCallback((sample) => {
    setDemoTelemetry(sample);
    setDemoHistory((prev) => [...prev.slice(-(MAX_HISTORY_POINTS - 1)), sample]);
  }, []);

  const { refreshNow } = useSolarTelemetry({
    mode,
    baseUrl: settings.baseUrl,
    timeoutMs: settings.timeoutMs,
    refreshIntervalMs: settings.refreshIntervalMs,
    demoPump,
    enabled: true,
    onSuccess: handleLiveSuccess,
    onError: handleLiveError,
    onDemoSample: handleDemoSample,
  });

  const staleThresholdMs = Math.max(settings.refreshIntervalMs * 3, 5000);

  const connectionStatus = useMemo(() => {
    if (mode === 'demo') return 'demo';
    if (!settings.baseUrl) return 'unconfigured';
    if (lastError && !lastLiveSuccessAt) return 'disconnected';
    if (lastLiveSuccessAt && now - lastLiveSuccessAt > staleThresholdMs) {
      return lastError ? 'disconnected' : 'stale';
    }
    if (lastLiveSuccessAt) return lastError ? 'stale' : 'connected';
    return 'connecting';
  }, [mode, settings.baseUrl, lastError, lastLiveSuccessAt, now, staleThresholdMs]);

  const activeTelemetry = mode === 'demo' ? demoTelemetry : liveTelemetry;
  const activeHistory = mode === 'demo' ? demoHistory : liveHistory;
  const lastUpdateAt = mode === 'demo' ? demoTelemetry?.timestamp ?? null : lastLiveSuccessAt;
  const lastPumpChangedAt = mode === 'demo' ? demoPumpChangedAt : livePumpChangedAt;

  const setPump = useCallback(
    async (turnOn) => {
      if (pumpCommandPending) return { verified: false, skipped: true };

      if (mode === 'demo') {
        const nextPump = turnOn ? 1 : 0;
        setDemoPump(nextPump);
        setDemoPumpChangedAt(Date.now());
        setPumpWarning(null);
        addToast({
          title: 'Demo Pump Updated',
          message: `Simulated pump state set to ${turnOn ? 'ON' : 'OFF'}. No hardware command was sent.`,
          type: 'info',
        });
        return { verified: true, simulated: true, pumpState: nextPump };
      }

      if (!settings.baseUrl) {
        addToast({
          title: 'Device Not Configured',
          message: 'Configure the ESP32 IP address before controlling the pump.',
          type: 'error',
        });
        return { verified: false, error: 'ESP32 URL not configured.' };
      }

      setPumpCommandPending(true);
      setPumpWarning(null);
      try {
        const result = await sendPumpCommand(settings.baseUrl, turnOn, {
          timeoutMs: settings.timeoutMs,
        });

        if (result.telemetry) {
          handleLiveSuccess(result.telemetry);
        }

        if (result.verified) {
          setPumpWarning(result.warning || null);
          addToast({
            title: `Pump Verified ${turnOn ? 'ON' : 'OFF'}`,
            message: result.warning || 'Command executed and confirmed via /json.',
            type: result.warning ? 'warning' : 'success',
          });
        } else if (result.uncertain) {
          setPumpWarning(result.warning);
          addToast({
            title: 'Uncertain Pump State',
            message: result.warning,
            type: 'warning',
            duration: 7000,
          });
        } else {
          setPumpWarning(result.error);
          addToast({
            title: 'Pump Command Failed',
            message: result.error,
            type: 'error',
            duration: 6000,
          });
        }
        return result;
      } finally {
        setPumpCommandPending(false);
      }
    },
    [pumpCommandPending, mode, settings.baseUrl, settings.timeoutMs, handleLiveSuccess, addToast]
  );

  const clearSessionHistory = useCallback(() => {
    if (mode === 'demo') setDemoHistory([]);
    else setLiveHistory([]);
    addToast({
      title: 'Session History Cleared',
      message: `Cleared ${mode === 'demo' ? 'simulated' : 'live session'} chart records.`,
      type: 'info',
    });
  }, [mode, addToast]);

  return (
    <DeviceContext.Provider
      value={{
        settings,
        updateSettings,
        mode,
        setMode,
        telemetry: activeTelemetry,
        liveTelemetry,
        history: activeHistory,
        liveHistory,
        lastUpdateAt,
        lastLiveSuccessAt,
        lastError: mode === 'live' ? lastError : null,
        lastPumpChangedAt,
        connectionStatus,
        staleThresholdMs,
        pumpCommandPending,
        pumpWarning,
        refreshNow,
        setPump,
        clearSessionHistory,
        now,
      }}
    >
      {children}
    </DeviceContext.Provider>
  );
}

export function useDevice() {
  const ctx = useContext(DeviceContext);
  if (!ctx) throw new Error('useDevice must be used within DeviceProvider');
  return ctx;
}
