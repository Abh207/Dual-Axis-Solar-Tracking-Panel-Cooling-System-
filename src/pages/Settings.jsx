import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, LogOut, Palette, Shield, Sliders, Wifi } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDevice } from '../context/DeviceContext';
import { useToast } from '../context/ToastContext';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { ConnectionConfigForm } from '../components/forms/ConnectionConfigForm';
import { FormField } from '../components/forms/FormField';
import { StatusPill } from '../components/common/StatusPill';

export default function Settings() {
  const { settings, updateSettings } = useDevice();
  const { isConfigured, user, signOut } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [warnC, setWarnC] = useState(String(settings.tempWarningC));
  const [critC, setCritC] = useState(String(settings.tempCriticalC));

  const saveThresholds = (e) => {
    e.preventDefault();
    const w = Number(warnC);
    const c = Number(critC);
    if (!Number.isFinite(w) || !Number.isFinite(c) || w >= c) {
      addToast({
        title: 'Invalid Thresholds',
        message: 'Warning threshold must be a number lower than the critical threshold.',
        type: 'error',
      });
      return;
    }
    updateSettings({ tempWarningC: w, tempCriticalC: c });
    addToast({
      title: 'Alert Thresholds Saved',
      message: `Warning: ${w}°C, Critical: ${c}°C (application-level settings).`,
      type: 'success',
    });
  };

  const toggleBrowserNotif = async (checked) => {
    if (!checked) {
      updateSettings({ browserNotifications: false });
      return;
    }
    if (typeof Notification === 'undefined') {
      addToast({
        title: 'Notifications Unsupported',
        message: 'Your browser does not support desktop notifications.',
        type: 'warning',
      });
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      updateSettings({ browserNotifications: true });
      addToast({
        title: 'Browser Notifications Enabled',
        message: 'You will be notified when live readings exceed the critical threshold.',
        type: 'success',
      });
    } else {
      updateSettings({ browserNotifications: false });
      addToast({
        title: 'Permission Not Granted',
        message: 'Browser notification permission was denied or dismissed.',
        type: 'warning',
      });
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <DashboardLayout
      title="Settings"
      subtitle="Device connection, dashboard preferences, app-level alert thresholds, and security status"
    >
      {/* Device Settings */}
      <section className="panel space-y-4 p-6">
        <div className="flex items-center gap-2">
          <Wifi className="h-5 w-5 text-solar-green" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-solar-white">Device Connection</h2>
        </div>
        <ConnectionConfigForm
          initialSettings={settings}
          onSave={(next) => {
            updateSettings(next);
            addToast({ title: 'Saved', message: 'Device settings updated.', type: 'success' });
          }}
        />
      </section>

      {/* Dashboard Preferences */}
      <section className="panel space-y-5 p-6">
        <div className="flex items-center gap-2">
          <Sliders className="h-5 w-5 text-solar-cyan" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-solar-white">
            Dashboard &amp; Chart Preferences
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="set-unit" label="Temperature Display Unit">
            <select
              id="set-unit"
              value={settings.tempUnit}
              onChange={(e) => updateSettings({ tempUnit: e.target.value })}
              className="input-field"
            >
              <option value="C">Celsius (°C)</option>
              <option value="F">Fahrenheit (°F)</option>
            </select>
          </FormField>

          <FormField id="set-view" label="Default Dashboard View">
            <select
              id="set-view"
              value={settings.dashboardView || 'simple'}
              onChange={(e) => updateSettings({ dashboardView: e.target.value })}
              className="input-field"
            >
              <option value="simple">Simple View (Beginner-Friendly)</option>
              <option value="technical">Technical View (Full Hardware Details)</option>
            </select>
          </FormField>

          <FormField id="set-t1" label="Temperature Sensor 1 Label">
            <input
              id="set-t1"
              type="text"
              value={settings.temp1Label || 'Temperature Sensor 1'}
              onChange={(e) => updateSettings({ temp1Label: e.target.value })}
              placeholder="Temperature Sensor 1"
              className="input-field"
            />
          </FormField>

          <FormField id="set-t2" label="Temperature Sensor 2 Label">
            <input
              id="set-t2"
              type="text"
              value={settings.temp2Label || 'Temperature Sensor 2'}
              onChange={(e) => updateSettings({ temp2Label: e.target.value })}
              placeholder="Temperature Sensor 2"
              className="input-field"
            />
          </FormField>

          <div className="space-y-2">
            <p className="text-xs font-medium text-solar-white">Visible Electrical Chart Series</p>
            <div className="flex flex-wrap gap-4 pt-1 text-sm text-solar-muted">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settings.chartShowVoltage}
                  onChange={(e) => updateSettings({ chartShowVoltage: e.target.checked })}
                  className="accent-solar-cyan"
                />
                Voltage
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settings.chartShowCurrent}
                  onChange={(e) => updateSettings({ chartShowCurrent: e.target.checked })}
                  className="accent-solar-amber"
                />
                Current
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settings.chartShowPower}
                  onChange={(e) => updateSettings({ chartShowPower: e.target.checked })}
                  className="accent-solar-green"
                />
                Power
              </label>
            </div>
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-sm text-solar-muted">
          <input
            type="checkbox"
            checked={settings.logToSupabase}
            disabled={!isConfigured || !user}
            onChange={(e) => updateSettings({ logToSupabase: e.target.checked })}
            className="h-4 w-4 accent-solar-green"
          />
          <span>
            Log live telemetry to Supabase (max 1 write / 10s){' '}
            {!isConfigured || !user ? '— requires Supabase configuration & sign-in' : ''}
          </span>
        </label>
      </section>

      {/* Alerts */}
      <section className="panel space-y-4 p-6">
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-solar-amber" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-solar-white">
            Thermal Alerts (Application Settings)
          </h2>
        </div>
        <p className="text-xs text-solar-muted">
          These thresholds drive dashboard warnings and optional browser alerts only. They do{' '}
          <strong className="text-solar-white">not</strong> modify ESP32 firmware behavior or
          trigger automatic pump switching.
        </p>

        <form onSubmit={saveThresholds} className="grid items-end gap-4 sm:grid-cols-3">
          <FormField id="set-warn" label="Warning Threshold (°C)">
            <input
              id="set-warn"
              type="number"
              value={warnC}
              onChange={(e) => setWarnC(e.target.value)}
              className="input-field tabular-nums"
            />
          </FormField>
          <FormField id="set-crit" label="Critical Threshold (°C)">
            <input
              id="set-crit"
              type="number"
              value={critC}
              onChange={(e) => setCritC(e.target.value)}
              className="input-field tabular-nums"
            />
          </FormField>
          <button type="submit" className="btn-primary h-[42px]">
            Save Thresholds
          </button>
        </form>

        <label className="flex items-center gap-2.5 pt-2 text-sm text-solar-muted">
          <input
            type="checkbox"
            checked={settings.browserNotifications}
            onChange={(e) => toggleBrowserNotif(e.target.checked)}
            className="h-4 w-4 accent-solar-green"
          />
          Enable browser desktop notifications on critical temperature alerts
        </label>
      </section>

      {/* Appearance */}
      <section className="panel space-y-4 p-6">
        <div className="flex items-center gap-2">
          <Palette className="h-5 w-5 text-solar-green" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-solar-white">Appearance</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-4 text-xs">
            <p className="font-semibold text-solar-white">Theme &amp; Accent</p>
            <p className="mt-1 text-solar-muted">
              Industrial Dark (<span className="font-mono">#080B0A</span>) with Neon Green accent (
              <span className="font-mono text-solar-green">#39FF88</span>)
            </p>
          </div>
          <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-4 text-xs">
            <p className="font-semibold text-solar-white">Dashboard Density</p>
            <div className="mt-2 inline-flex rounded-lg border border-solar-border bg-solar-bg p-0.5">
              <button
                type="button"
                onClick={() => updateSettings({ compactLayout: false })}
                className={`rounded-md px-3 py-1 font-medium transition ${
                  !settings.compactLayout
                    ? 'bg-solar-green/15 text-solar-green'
                    : 'text-solar-muted hover:text-solar-white'
                }`}
              >
                Comfortable
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ compactLayout: true })}
                className={`rounded-md px-3 py-1 font-medium transition ${
                  settings.compactLayout
                    ? 'bg-solar-green/15 text-solar-green'
                    : 'text-solar-muted hover:text-solar-white'
                }`}
              >
                Compact
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Security & Legal Anchors */}
      <section className="panel space-y-4 p-6">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-solar-cyan" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-solar-white">Security &amp; Session</h2>
        </div>

        <div className="grid gap-3 text-xs sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-xl border border-solar-border bg-solar-bgSecondary px-4 py-3">
            <span className="text-solar-muted">Supabase Auth Config</span>
            <StatusPill variant={isConfigured ? 'green' : 'amber'}>
              {isConfigured ? 'Configured' : 'Not Configured'}
            </StatusPill>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-solar-border bg-solar-bgSecondary px-4 py-3">
            <span className="text-solar-muted">Session Status</span>
            <StatusPill variant={user ? 'green' : 'neutral'}>
              {user ? `Signed in (${user.email})` : 'Guest'}
            </StatusPill>
          </div>
        </div>

        {user && (
          <button type="button" onClick={handleSignOut} className="btn-danger">
            <LogOut className="h-4 w-4" aria-hidden="true" /> Sign Out
          </button>
        )}

        <div className="grid gap-4 border-t border-solar-border pt-4 text-xs leading-relaxed text-solar-muted sm:grid-cols-2">
          <div id="privacy">
            <h3 className="font-semibold text-solar-white">Privacy Policy Summary</h3>
            <p className="mt-1">
              Device preferences (IP URL, polling interval, alert thresholds) are stored locally in
              your browser&apos;s <code className="font-mono">localStorage</code>. Privileged
              credentials and Wi-Fi passwords are never stored in browser storage.
            </p>
          </div>
          <div id="terms">
            <h3 className="font-semibold text-solar-white">Terms of Use Summary</h3>
            <p className="mt-1">
              This engineering dashboard operates local hardware actuators via your ESP32 API.
              Always verify electrical ratings, water availability, and network security before
              operating physical solar or pump hardware.
            </p>
          </div>
        </div>
      </section>
    </DashboardLayout>
  );
}
