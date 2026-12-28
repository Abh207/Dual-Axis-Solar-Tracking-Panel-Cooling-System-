import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Info, Loader2, LogIn, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { isValidEmail } from '../utils/validators';
import { Logo } from '../components/common/Logo';
import { FormField } from '../components/forms/FormField';
import { AuthShowcasePanel } from '../components/auth/AuthShowcasePanel';

export default function SignIn() {
  const { isConfigured, signIn, resetPassword } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const nextErrors = {};
    if (!isValidEmail(email)) nextErrors.email = 'Enter a valid email address.';
    if (!password) nextErrors.password = 'Enter your password.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (!isConfigured) {
      setFormError(
        'Supabase authentication is not configured. See .env.example to enable sign-in.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await signIn({ email: email.trim(), password });
      addToast({ title: 'Signed In', message: 'Welcome back to SolarSync.', type: 'success' });
      navigate(from, { replace: true });
    } catch (err) {
      setFormError(err.message || 'Sign-in failed. Verify your email and password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgot = async () => {
    setFormError('');
    if (!isValidEmail(email)) {
      setErrors({ email: 'Enter your email address first to send a password reset link.' });
      return;
    }
    if (!isConfigured) {
      setFormError('Password reset requires Supabase configuration.');
      return;
    }
    try {
      await resetPassword(email.trim());
      setResetSent(true);
      addToast({
        title: 'Reset Email Sent',
        message: 'Check your inbox for a password reset link.',
        type: 'info',
      });
    } catch (err) {
      setFormError(err.message || 'Could not send reset email.');
    }
  };

  return (
    <div className="grid min-h-screen bg-solar-bg text-solar-white lg:grid-cols-[45%_55%]">
      {/* Left panel: Authentication form */}
      <div className="flex flex-col justify-between bg-[#080B0A] px-5 py-8 sm:px-10 lg:px-12 xl:px-16">
        <div className="flex items-center justify-between">
          <Logo to="/" size="md" />
          <Link
            to="/dashboard"
            className="text-xs font-medium text-solar-muted transition hover:text-solar-green"
          >
            Dashboard →
          </Link>
        </div>

        <div className="mx-auto my-8 w-full max-w-md space-y-6">
          {/* Compact mobile hardware preview */}
          <div className="lg:hidden">
            <AuthShowcasePanel compact />
          </div>

          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-solar-white sm:text-3xl">
              Welcome Back
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-solar-muted">
              Sign in to monitor your solar system and manage connected devices.
            </p>
          </div>

          {!isConfigured && (
            <div className="flex items-start gap-2.5 rounded-lg border border-solar-amber/35 bg-solar-amber/10 p-3.5 text-xs leading-relaxed text-solar-amber">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>
                <strong>Authentication setup required:</strong> Configure{' '}
                <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
                <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> to enable sign-in. You
                can still use the{' '}
                <Link to="/dashboard" className="underline">
                  live ESP32 dashboard
                </Link>{' '}
                without an account.
              </p>
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-solar-red/40 bg-solar-red/10 p-3 text-xs text-solar-red"
            >
              {formError}
            </div>
          )}

          {resetSent && (
            <div
              role="status"
              className="rounded-lg border border-solar-green/40 bg-solar-green/10 p-3 text-xs text-solar-green"
            >
              Password reset link requested. Please check your email inbox.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <FormField id="signin-email" label="Email Address" error={errors.email}>
              <input
                id="signin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field"
              />
            </FormField>

            <FormField id="signin-password" label="Password" error={errors.password}>
              <div className="relative">
                <input
                  id="signin-password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-field pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-solar-muted hover:text-solar-white"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </FormField>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 text-solar-muted">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-solar-border bg-solar-bgSecondary accent-solar-green"
                />
                Remember me
              </label>
              <button
                type="button"
                onClick={handleForgot}
                className="font-medium text-solar-green hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogIn className="h-4 w-4" aria-hidden="true" />
              )}
              {submitting ? 'Signing In…' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-xs text-solar-muted">
            Don&apos;t have an account?{' '}
            <Link to="/signup" className="font-semibold text-solar-green hover:underline">
              Create one
            </Link>
          </p>
        </div>

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-solar-muted lg:justify-start">
          <ShieldCheck className="h-3.5 w-3.5 text-solar-green" aria-hidden="true" />
          Passwords are never logged or stored in browser localStorage.
        </p>
      </div>

      {/* Right panel: Dynamic electronics showcase */}
      <AuthShowcasePanel />
    </div>
  );
}
