import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { usePageTitle } from '../components/Layout.js';
import { ApiClientError } from '../api/client.js';
import { AUTH_SPREAD_IMAGE } from '../lib/foodImages.js';
import { useAuth } from '../state/AuthContext.js';

export function LoginPage() {
  usePageTitle('Sign in');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo =
    (location.state as { from?: string } | null)?.from &&
    typeof (location.state as { from?: string }).from === 'string'
      ? (location.state as { from: string }).from
      : '/restaurants';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError('Unable to sign in right now. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full py-2">
      <div className="grid overflow-hidden rounded-3xl border border-[#E8DFD5] bg-white shadow-sm lg:grid-cols-12">
        <div className="relative hidden min-h-[34rem] bg-[#F4EDE5] lg:col-span-6 lg:block">
          <img
            src={AUTH_SPREAD_IMAGE}
            alt="Sunlit Indian dining table with warm dal, garlic naan, saffron rice, and masala chai in terracotta ceramics"
            decoding="async"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1F1915]/80 via-[#1F1915]/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-8 text-white">
            <p className="text-xs font-bold tracking-wider text-[#F5CBB9] uppercase">
              Twiggy Genie Concierge
            </p>
            <h2 className="mt-2 text-2xl font-extrabold leading-snug">
              Safe, budget-verified dining across 6 Indian cities.
            </h2>
            <p className="mt-2 max-w-md text-sm text-[#F4EDE5]">
              Order in English, Tamil, Tanglish, Hindi, or Hinglish with real MCP commerce tools and transparent allergen metadata.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-6 xl:p-14">
          <div className="mx-auto w-full max-w-md">
            <div className="flex items-center gap-2.5 text-[#C8431F]">
              <LogIn className="h-5 w-5" aria-hidden="true" />
              <span className="text-xs font-bold tracking-wider uppercase">Welcome back</span>
            </div>
            <h1 id="main-heading" tabIndex={-1} className="mt-2 text-2xl font-extrabold text-[#1F1915]">
              Sign in to Twiggy Genie
            </h1>
            <p className="mt-1 text-sm text-[#5C524B]">
              Secure HttpOnly cookie authentication with CSRF protection.
            </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#B42318]"
          >
            {error}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-5">
          <div>
            <label htmlFor="login-email" className="block text-sm font-semibold text-[#1F1915]">
              Email address <span aria-hidden="true">*</span>
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              required
              autoComplete="username"
              spellCheck={false}
              enterKeyHint="next"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 block min-h-12 w-full rounded-xl border border-[#D4C7BA] bg-white px-4 py-2.5 text-[#1F1915]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className="block text-sm font-semibold text-[#1F1915]">
                Password <span aria-hidden="true">*</span>
              </label>
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-[#5C524B] hover:bg-[#F7F1EA]"
              >
                {showPassword ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    Hide
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Show
                  </>
                )}
              </button>
            </div>
            <input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              enterKeyHint="done"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 block min-h-12 w-full rounded-xl border border-[#D4C7BA] bg-white px-4 py-2.5 text-[#1F1915]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#C8431F] px-5 py-3 text-sm font-bold text-white hover:bg-[#A63314] disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

            <p className="mt-6 text-center text-sm text-[#5C524B]">
              New to Twiggy Genie?{' '}
              <Link to="/register" className="font-bold text-[#C8431F] hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
