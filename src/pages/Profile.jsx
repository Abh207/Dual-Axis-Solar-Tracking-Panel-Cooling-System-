import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Info, Loader2, Save, Server, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDevice } from '../context/DeviceContext';
import { useToast } from '../context/ToastContext';
import { formatDateTime } from '../utils/formatters';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { FormField } from '../components/forms/FormField';

export default function Profile() {
  const { isConfigured, user, profile, updateProfile } = useAuth();
  const { settings, updateSettings } = useDevice();
  const { addToast } = useToast();

  const [fullName, setFullName] = useState(
    profile?.full_name || user?.user_metadata?.full_name || ''
  );
  const [tempUnit, setTempUnit] = useState(profile?.preferred_temp_unit || settings.tempUnit);
  const [refreshMs, setRefreshMs] = useState(
    String(profile?.preferred_refresh_ms || settings.refreshIntervalMs)
  );
  const [notifications, setNotifications] = useState(
    profile?.notifications_enabled ?? settings.browserNotifications
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFullName(profile?.full_name || user?.user_metadata?.full_name || '');
    if (profile?.preferred_temp_unit) setTempUnit(profile.preferred_temp_unit);
    if (profile?.preferred_refresh_ms) setRefreshMs(String(profile.preferred_refresh_ms));
    if (typeof profile?.notifications_enabled === 'boolean') {
      setNotifications(profile.notifications_enabled);
    }
  }, [profile, user]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user || !isConfigured) return;
    setSaving(true);
    try {
      await updateProfile({
        full_name: fullName.trim(),
        preferred_temp_unit: tempUnit,
        preferred_refresh_ms: Number(refreshMs),
        notifications_enabled: notifications,
      });
      updateSettings({
        tempUnit,
        refreshIntervalMs: Number(refreshMs),
        browserNotifications: notifications,
      });
      addToast({ title: 'Profile Updated', message: 'Your preferences were saved.', type: 'success' });
    } catch (err) {
      addToast({
        title: 'Update Failed',
        message: err.message || 'Unable to save profile.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const displayName = fullName || user?.email || 'Guest Operator';

  return (
    <DashboardLayout
      title="User Profile"
      subtitle="Account details, telemetry preferences, and connected ESP32 node summary"
    >
      {(!isConfigured || !user) && (
        <div className="panel flex flex-col items-start justify-between gap-4 border-solar-amber/35 bg-solar-amber/5 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-solar-amber" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-solar-white">
                {!isConfigured ? 'Authentication Not Configured' : 'Not Signed In'}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-solar-muted">
                {!isConfigured
                  ? 'Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable persistent user accounts and cloud profile syncing.'
                  : 'Sign in to view and edit your account profile. Local device settings remain available under Settings.'}
              </p>
            </div>
          </div>
          {isConfigured && (
            <Link to="/signin" className="btn-primary px-4 py-2 text-xs">
              Sign In
            </Link>
          )}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="panel space-y-5 p-6 lg:col-span-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-solar-green/40 bg-solar-green/10 font-display text-2xl font-bold text-solar-green">
              {user ? displayName.charAt(0).toUpperCase() : <User className="h-7 w-7" />}
            </div>
            <div className="min-w-0">
              <h2 className="truncate font-display text-lg font-semibold text-solar-white">
                {displayName}
              </h2>
              <p className="truncate text-xs text-solar-muted">
                {user?.email || 'No authenticated account'}
              </p>
            </div>
          </div>

          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between rounded-lg border border-solar-border bg-solar-bgSecondary px-3 py-2">
              <dt className="text-solar-muted">Account Created</dt>
              <dd className="text-solar-white">
                {user?.created_at ? formatDateTime(user.created_at) : '—'}
              </dd>
            </div>
            <div className="flex justify-between rounded-lg border border-solar-border bg-solar-bgSecondary px-3 py-2">
              <dt className="text-solar-muted">Preferred Theme</dt>
              <dd className="text-solar-green">Dark / Neon Green</dd>
            </div>
            <div className="flex justify-between rounded-lg border border-solar-border bg-solar-bgSecondary px-3 py-2">
              <dt className="text-solar-muted">Temperature Unit</dt>
              <dd className="text-solar-white">°{settings.tempUnit}</dd>
            </div>
          </dl>

          <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-solar-white">
              <Server className="h-4 w-4 text-solar-cyan" aria-hidden="true" />
              Connected ESP32 Node
            </div>
            <p className="mt-1.5 text-xs text-solar-muted">{settings.deviceName}</p>
            <p className="mt-0.5 font-mono text-xs text-solar-cyan">
              {settings.baseUrl || 'Not configured'}
            </p>
            <Link to="/devices" className="mt-2 inline-block text-xs font-medium text-solar-green hover:underline">
              Manage Connection →
            </Link>
          </div>
        </div>

        <form onSubmit={handleSave} className="panel space-y-5 p-6 lg:col-span-8">
          <h3 className="font-display text-base font-semibold text-solar-white">
            Profile &amp; Preferences
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="pf-name" label="Full Name">
              <input
                id="pf-name"
                type="text"
                disabled={!user || !isConfigured}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="input-field"
              />
            </FormField>

            <FormField id="pf-email" label="Email (read-only)">
              <input
                id="pf-email"
                type="email"
                disabled
                value={user?.email || ''}
                placeholder="Not signed in"
                className="input-field"
              />
            </FormField>

            <FormField id="pf-unit" label="Preferred Temperature Unit">
              <select
                id="pf-unit"
                disabled={!user || !isConfigured}
                value={tempUnit}
                onChange={(e) => setTempUnit(e.target.value)}
                className="input-field"
              >
                <option value="C">Celsius (°C)</option>
                <option value="F">Fahrenheit (°F)</option>
              </select>
            </FormField>

            <FormField id="pf-refresh" label="Dashboard Refresh Interval (ms)">
              <select
                id="pf-refresh"
                disabled={!user || !isConfigured}
                value={refreshMs}
                onChange={(e) => setRefreshMs(e.target.value)}
                className="input-field"
              >
                <option value="1000">1000 ms (1s)</option>
                <option value="1500">1500 ms (1.5s)</option>
                <option value="2000">2000 ms (2s)</option>
                <option value="5000">5000 ms (5s)</option>
              </select>
            </FormField>
          </div>

          <label className="flex items-center gap-2.5 text-sm text-solar-muted">
            <input
              type="checkbox"
              disabled={!user || !isConfigured}
              checked={notifications}
              onChange={(e) => setNotifications(e.target.checked)}
              className="h-4 w-4 rounded border-solar-border bg-solar-bgSecondary accent-solar-green"
            />
            Enable thermal threshold notification preference
          </label>

          <p className="text-xs text-solar-muted">
            For security, SolarSync never stores or displays Wi-Fi passwords, private API keys, or
            hardware secrets inside user profiles.
          </p>

          <button
            type="submit"
            disabled={!user || !isConfigured || saving}
            className="btn-primary"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? 'Saving…' : 'Save Profile'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
