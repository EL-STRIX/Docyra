import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Mail,
  Lock,
  ShieldCheck,
  KeyRound,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import useAuth from '../../context/useAuth.js';

export function LoginPage() {
  const { user, login, login2FA } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from
    ? typeof location.state.from === 'object'
      ? `${location.state.from.pathname}${location.state.from.search || ''}`
      : location.state.from
    : '/dashboard';

  useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
  }, [user, navigate, from]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [twoFactorData, setTwoFactorData] = useState(null);
  const [totpCode, setTotpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const operationsPortalUrl =
    import.meta.env.VITE_PORTAL_URL ||
    (typeof window !== 'undefined' && window.location.hostname === 'localhost'
      ? 'http://localhost:4200/login'
      : 'https://docyra-portal.vercel.app/login');

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await login({ email, password });
      if (res.requires2FA) {
        setTwoFactorData({ tempToken: res.tempToken, user: res.user });
      } else {
        navigate(from, { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handle2FASubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login2FA({
        tempToken: twoFactorData.tempToken,
        code: totpCode,
      });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.error?.message || err.message || 'Invalid 2FA code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-neutral-bg min-h-[calc(100svh-5rem)] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-6">
        {/* Clean Header */}
        <div className="hero-enter text-center space-y-2">
          <p className="text-xs font-medium text-brand-primary">
            Patient portal
          </p>
          <h1 className="text-3xl font-medium text-neutral-text-primary tracking-[-0.02em]">
            {twoFactorData ? 'Two-factor verification' : 'Sign in to Docyra'}
          </h1>
          <p className="text-sm text-neutral-text-secondary">
            {twoFactorData
              ? 'Enter the 6-digit code from your authenticator app.'
              : 'Manage appointments, family dependents, and medical visits.'}
          </p>
        </div>

        {/* Single Centered Card */}
        <div className="hero-enter hero-enter-delay-1 bg-white rounded-2xl border border-neutral-border p-6 sm:p-8 shadow-[0_8px_24px_rgba(26,46,46,0.06)] space-y-6">
          {error && (
            <div
              role="alert"
              className="hero-enter p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              <span>{error}</span>
            </div>
          )}

          {twoFactorData ? (
            /* 2FA Challenge Form */
            <form onSubmit={handle2FASubmit} className="hero-enter space-y-5">
              <div className="p-3 rounded-lg bg-neutral-bg border border-neutral-border text-xs text-neutral-text-secondary flex items-center gap-3">
                <ShieldCheck className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />
                <span>Two-factor authentication is enabled for your account.</span>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-neutral-text-primary block">
                  6-digit TOTP code
                </label>
                <div className="flex items-center rounded-lg border border-neutral-border bg-white px-3 h-11 gap-2 focus-within:border-brand-primary focus-within:ring-2 focus-within:ring-brand-primary/15 transition-[border-color,box-shadow] duration-150">
                  <KeyRound className="w-4 h-4 text-neutral-text-secondary shrink-0" strokeWidth={1.5} />
                  <input
                    type="text"
                    required
                    maxLength={6}
                    autoFocus
                    inputMode="numeric"
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    className="w-full bg-transparent text-center text-lg font-mono tracking-widest tabular-nums text-neutral-text-primary placeholder:text-[#9AA6A6] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || totpCode.length !== 6}
                className="group w-full h-11 px-5 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary font-medium text-sm inline-flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px active:scale-[0.985] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>{loading ? 'Verifying code...' : 'Authenticate and sign in'}</span>
                {!loading && (
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    strokeWidth={1.5}
                  />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setTwoFactorData(null);
                  setTotpCode('');
                  setError(null);
                }}
                className="inline-flex items-center justify-center gap-2 text-xs font-medium text-neutral-text-secondary hover:text-brand-primary w-full py-1 transition-colors duration-150 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                <span>Back to password sign in</span>
              </button>
            </form>
          ) : (
            /* Standard Password Form */
            <form onSubmit={handlePasswordLogin} className="space-y-5">
              {/* Email */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-neutral-text-primary block">
                  Email address
                </label>
                <div className="flex items-center rounded-lg border border-neutral-border bg-white px-3 h-11 gap-2 focus-within:border-brand-primary focus-within:ring-2 focus-within:ring-brand-primary/15 transition-[border-color,box-shadow] duration-150">
                  <Mail className="w-4 h-4 text-neutral-text-secondary shrink-0" strokeWidth={1.5} />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="aarav@example.in"
                    className="w-full bg-transparent text-sm text-neutral-text-primary placeholder:text-[#9AA6A6] focus:outline-none"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-neutral-text-primary">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-medium text-brand-primary hover:text-brand-primary-hover transition-colors duration-150"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="flex items-center rounded-lg border border-neutral-border bg-white px-3 h-11 gap-2 focus-within:border-brand-primary focus-within:ring-2 focus-within:ring-brand-primary/15 transition-[border-color,box-shadow] duration-150">
                  <Lock className="w-4 h-4 text-neutral-text-secondary shrink-0" strokeWidth={1.5} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full bg-transparent text-sm text-neutral-text-primary placeholder:text-[#9AA6A6] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="p-1 rounded-md text-neutral-text-secondary hover:text-neutral-text-primary hover:bg-neutral-bg transition-colors duration-150 cursor-pointer shrink-0"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                    ) : (
                      <Eye className="w-4 h-4" strokeWidth={1.5} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="group w-full h-11 px-5 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary font-medium text-sm inline-flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px active:scale-[0.985] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>{loading ? 'Signing in...' : 'Sign in'}</span>
                {!loading && (
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    strokeWidth={1.5}
                  />
                )}
              </button>
            </form>
          )}

          <div className="pt-5 border-t border-neutral-border flex items-center justify-between text-xs text-neutral-text-secondary">
            <span>New to Docyra?</span>
            <Link
              to="/register"
              className="font-medium text-brand-primary hover:text-brand-primary-hover transition-colors duration-150"
            >
              Create patient account
            </Link>
          </div>
        </div>

        {/* Quiet Staff Portal Link */}
        <p className="hero-enter hero-enter-delay-2 text-center text-xs text-neutral-text-secondary">
          Doctor or clinic admin?{' '}
          <a
            href={operationsPortalUrl}
            className="group font-medium text-brand-primary hover:text-brand-primary-hover inline-flex items-center gap-1 transition-colors duration-150"
          >
            <span>Operations portal</span>
            <ArrowRight
              className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
              strokeWidth={1.5}
            />
          </a>
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
