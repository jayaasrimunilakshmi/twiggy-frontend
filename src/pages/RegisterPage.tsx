import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import {
  CITIES,
  TRACKED_ALLERGENS,
  USER_DIETS,
  type City,
  type UserDiet,
} from '@twiggy/shared';
import { ApiClientError } from '../api/client.js';
import { usePageTitle } from '../components/Layout.js';
import { AllergenSafetyBanner } from '../components/SafetyBadges.js';
import { AUTH_SPREAD_IMAGE } from '../lib/foodImages.js';
import { useAuth } from '../state/AuthContext.js';

export function RegisterPage() {
  usePageTitle('Create Account');
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [city, setCity] = useState<City>('Bengaluru');
  const [diet, setDiet] = useState<UserDiet>('nonveg');
  const [selectedAllergens, setSelectedAllergens] = useState<string[]>([]);
  const [customAllergens, setCustomAllergens] = useState('');
  const [budgetLimit, setBudgetLimit] = useState('');
  const [defaultAddress, setDefaultAddress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function toggleAllergen(allergen: string) {
    setSelectedAllergens((prev) =>
      prev.includes(allergen) ? prev.filter((a) => a !== allergen) : [...prev, allergen],
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const extra = customAllergens
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.length > 0);
    const allAllergens = Array.from(new Set([...selectedAllergens, ...extra]));
    const parsedBudget = budgetLimit.trim() ? Number(budgetLimit.trim()) : undefined;

    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        city,
        diet,
        allergens: allAllergens,
        ...(parsedBudget !== undefined && Number.isInteger(parsedBudget) && parsedBudget > 0
          ? { budgetLimitInr: parsedBudget }
          : {}),
        ...(defaultAddress.trim().length >= 3 ? { defaultAddress: defaultAddress.trim() } : {}),
      });
      navigate('/restaurants', { replace: true });
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError('Unable to create account right now. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full py-2">
      <div className="grid overflow-hidden rounded-3xl border border-[#E8DFD5] bg-white shadow-sm lg:grid-cols-12">
        <div className="relative hidden min-h-[38rem] bg-[#F4EDE5] lg:col-span-5 lg:block">
          <img
            src={AUTH_SPREAD_IMAGE}
            alt="Warm cream dining table featuring dal makhani, garlic naan, saffron rice, and masala chai"
            decoding="async"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1F1915]/80 via-[#1F1915]/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-8 text-white">
            <p className="text-xs font-bold tracking-wider text-[#F5CBB9] uppercase">
              Personalized Safety Profile
            </p>
            <h2 className="mt-2 text-2xl font-extrabold leading-snug">
              Your diet, allergies, and hard budget stay locked on the server.
            </h2>
            <p className="mt-2 text-sm text-[#F4EDE5]">
              Every menu search, cart update, and Genie MCP tool call honors your preferences automatically.
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8 lg:col-span-7 xl:p-10">
          <div className="flex items-center gap-2.5 text-[#C8431F]">
            <UserPlus className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-bold tracking-wider uppercase">Get Started</span>
          </div>
          <h1 id="main-heading" tabIndex={-1} className="mt-2 text-2xl font-extrabold text-[#1F1915]">
            Create your Twiggy Genie account
          </h1>
          <p className="mt-1 text-sm text-[#5C524B]">
            Your dietary preferences, allergies, and budget limit enforce safety automatically across the API and MCP tools.
          </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#B42318]"
          >
            {error}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-name" className="block text-sm font-semibold text-[#1F1915]">
                Full name <span aria-hidden="true">*</span>
              </label>
              <input
                id="reg-name"
                name="name"
                type="text"
                required
                autoComplete="name"
                enterKeyHint="next"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 block min-h-12 w-full rounded-xl border border-[#D4C7BA] bg-white px-4 py-2.5"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-semibold text-[#1F1915]">
                Email address <span aria-hidden="true">*</span>
              </label>
              <input
                id="reg-email"
                name="email"
                type="email"
                required
                autoComplete="username"
                spellCheck={false}
                enterKeyHint="next"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 block min-h-12 w-full rounded-xl border border-[#D4C7BA] bg-white px-4 py-2.5"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="reg-password" className="block text-sm font-semibold text-[#1F1915]">
                Password <span aria-hidden="true">*</span>
              </label>
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-[#5C524B] hover:bg-[#F7F1EA]"
              >
                {showPassword ? <EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> : <Eye className="h-3.5 w-3.5" aria-hidden="true" />}
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <p id="reg-pwd-hint" className="mt-1 text-xs text-[#5C524B]">
              Minimum 8 characters. Password managers and pasting are supported.
            </p>
            <input
              id="reg-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              autoComplete="new-password"
              aria-describedby="reg-pwd-hint"
              enterKeyHint="next"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 block min-h-12 w-full rounded-xl border border-[#D4C7BA] bg-white px-4 py-2.5"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-city" className="block text-sm font-semibold text-[#1F1915]">
                Preferred city
              </label>
              <select
                id="reg-city"
                name="city"
                value={city}
                onChange={(e) => setCity(e.target.value as City)}
                className="mt-1.5 block min-h-12 w-full rounded-xl border border-[#D4C7BA] bg-white px-4 py-2.5"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="reg-budget" className="block text-sm font-semibold text-[#1F1915]">
                Hard order budget limit (INR, optional)
              </label>
              <input
                id="reg-budget"
                name="budgetLimitInr"
                type="text"
                inputMode="numeric"
                pattern="\d*"
                value={budgetLimit}
                onChange={(e) => setBudgetLimit(e.target.value)}
                placeholder="e.g. 600"
                className="mt-1.5 block min-h-12 w-full rounded-xl border border-[#D4C7BA] bg-white px-4 py-2.5"
              />
            </div>
          </div>

          <fieldset className="rounded-2xl border border-[#E8DFD5] bg-[#FAF6F1] p-4">
            <legend className="px-1 text-sm font-bold text-[#1F1915]">Dietary preference</legend>
            <div className="mt-2 flex flex-wrap gap-4">
              {USER_DIETS.map((option) => (
                <label
                  key={option}
                  htmlFor={`reg-diet-${option}`}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#E8DFD5] bg-white px-4 py-2 text-sm font-semibold"
                >
                  <input
                    id={`reg-diet-${option}`}
                    type="radio"
                    name="diet"
                    value={option}
                    checked={diet === option}
                    onChange={() => setDiet(option)}
                    className="h-4 w-4 accent-[#C8431F]"
                  />
                  <span>
                    {option === 'nonveg'
                      ? 'All / Non-Veg'
                      : option === 'veg'
                        ? 'Vegetarian'
                        : 'Strict Jain'}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="rounded-2xl border border-[#E8DFD5] bg-[#FAF6F1] p-4">
            <legend className="px-1 text-sm font-bold text-[#1F1915]">
              Allergens to exclude
            </legend>
            <div className="mt-2 flex flex-wrap gap-2.5">
              {TRACKED_ALLERGENS.map((allergen) => {
                const checked = selectedAllergens.includes(allergen);
                return (
                  <label
                    key={allergen}
                    htmlFor={`reg-allergen-${allergen}`}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#E8DFD5] bg-white px-3.5 py-2 text-sm font-medium"
                  >
                    <input
                      id={`reg-allergen-${allergen}`}
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAllergen(allergen)}
                      className="h-4 w-4 accent-[#C8431F]"
                    />
                    <span className="capitalize">{allergen.replace('_', ' ')}</span>
                  </label>
                );
              })}
            </div>
            <div className="mt-4">
              <label htmlFor="reg-custom-allergens" className="block text-xs font-semibold text-[#5C524B]">
                Other allergens (comma-separated, e.g. fish, sesame)
              </label>
              <input
                id="reg-custom-allergens"
                type="text"
                value={customAllergens}
                onChange={(e) => setCustomAllergens(e.target.value)}
                placeholder="fish, sesame"
                className="mt-1 block min-h-11 w-full rounded-xl border border-[#D4C7BA] bg-white px-3.5 py-2 text-sm"
              />
            </div>
          </fieldset>

          <AllergenSafetyBanner />

          <div>
            <label htmlFor="reg-address" className="block text-sm font-semibold text-[#1F1915]">
              Default delivery address (optional)
            </label>
            <textarea
              id="reg-address"
              name="defaultAddress"
              autoComplete="street-address"
              rows={2}
              value={defaultAddress}
              onChange={(e) => setDefaultAddress(e.target.value)}
              placeholder="House/Flat, Street, Neighborhood"
              className="mt-1.5 block w-full rounded-xl border border-[#D4C7BA] bg-white px-4 py-2.5"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#C8431F] px-5 py-3 text-sm font-bold text-white hover:bg-[#A63314] disabled:opacity-60"
          >
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

          <p className="mt-6 text-center text-sm text-[#5C524B]">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-[#C8431F] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
