import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Info, Loader2, ShieldCheck, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isValidEmail } from '../utils/validators';
import { Logo } from '../components/common/Logo';
import { FormField } from '../components/forms/FormField';
import { AuthShowcasePanel } from '../components/auth/AuthShowcasePanel';

export default function SignUp() {
  const { isConfigured, signUp } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [registered, setRegistered] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const nextErrors = {};
    if (fullName.trim().length < 2) nextErrors.fullName = 'Please enter your full name.';
    if (!isValidEmail(email)) nextErrors.email = 'Enter a valid email address.';
    if (password.length < 8) nextErrors.password = 'Password must be at least 8 characters.';
    if (confirmPw !== password) nextErrors.confirmPw = 'Passwords do not match.';
    if (!accepted) nextErrors.accepted = 'Please accept the terms of use.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (!isConfigured) {
      setFormError(
        'Account registration requires Supabase configuration (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY).'
      );
      return;
    }

    setSubmitting(true);
    try {
      await signUp({
        email: email.trim(),
        password,
        fullName: fullName.trim(),
      });
      setRegistered(true);
    } catch (err) {
      setFormError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-solar-bg text-solar-white lg:grid-cols-[45%_55%]">
      {/* Left panel: Registration form */}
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

        <div className="mx-auto my-8 w-full max-w-md space-y-5">
          {/* Compact mobile hardware preview */}
          <div className="lg:hidden">
            <AuthShowcasePanel compact />
          </div>

          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-solar-white sm:text-3xl">
              Create Your Account
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-solar-muted">
              Join SolarSync to monitor your solar system through one connected platform.
            </p>
          </div>

          {!isConfigured && (
            <div className="flex items-start gap-2.5 rounded-lg border border-solar-amber/35 bg-solar-amber/10 p-3.5 text-xs leading-relaxed text-solar-amber">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>
                <strong>Supabase setup required:</strong> Registration requires{' '}
                <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
                <code className="font-mono">VITE_SUPABASE_ANON_KEY</code>. No credentials are ever
                stored in plaintext.
              </p>
            </div>
          )}

          {registered ? (
            <div className="space-y-4 rounded-xl border border-solar-green/40 bg-solar-green/10 p-5 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-solar-green" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold text-solar-white">
                Check Your Email
              </h2>
              <p className="text-xs leading-relaxed text-solar-muted">
                Registration was submitted through Supabase Auth. If email verification is enabled,
                follow the verification link sent to{' '}
                <strong className="text-solar-white">{email}</strong> before signing in.
              </p>
              <Link to="/signin" className="btn-primary w-full justify-center">
                Go to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-solar-red/40 bg-solar-red/10 p-3 text-xs text-solar-red"
                >
                  {formError}
                </div>
              )}

              <FormField id="su-name" label="Full Name" error={errors.fullName}>
                <input
                  id="su-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="input-field"
                />
              </FormField>

              <FormField id="su-email" label="Email Address" error={errors.email}>
                <input
                  id="su-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field"
                />
              </FormField>

              <FormField
                id="su-password"
                label="Password"
                error={errors.password}
                hint="Minimum 8 characters."
              >
                <div className="relative">
                  <input
                    id="su-password"
                    type={showPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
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

              <FormField id="su-confirm" label="Confirm Password" error={errors.confirmPw}>
                <input
                  id="su-confirm"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  placeholder="Re-enter your password"
                  className="input-field"
                />
              </FormField>

              <div>
                <label className="flex items-start gap-2 text-xs text-solar-muted">
                  <input
                    type="checkbox"
                    checked={accepted}
                    onChange={(e) => setAccepted(e.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 rounded border-solar-border bg-solar-bgSecondary accent-solar-green"
                  />
                  <span>
                    I understand this app connects to an ESP32 controller over my configured network
                    and agree to the{' '}
                    <Link to="/settings#terms" className="text-solar-green hover:underline">
                      Terms of Use
                    </Link>
                    .
                  </span>
                </label>
                {errors.accepted && (
                  <p className="mt-1 text-xs text-solar-red" role="alert">
                    {errors.accepted}
                  </p>
                )}
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                )}
                {submitting ? 'Creating Account…' : 'Create Account'}
              </button>
            </form>
          )}

          <p className="text-center text-xs text-solar-muted">
            Already have an account?{' '}
            <Link to="/signin" className="font-semibold text-solar-green hover:underline">
              Sign In
            </Link>
          </p>
        </div>

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-solar-muted lg:justify-start">
          <ShieldCheck className="h-3.5 w-3.5 text-solar-green" aria-hidden="true" />
          Authentication handled securely by Supabase Auth when configured.
        </p>
      </div>

      {/* Right panel: Dynamic electronics showcase */}
      <AuthShowcasePanel />
    </div>
  );
}
