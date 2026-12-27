import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Settings } from 'lucide-react';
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
import { useCart } from '../state/CartContext.js';

export function ProfilePage() {
  usePageTitle('Profile & Safety Preferences');
  const { user, updateProfile } = useAuth();
  const { refreshCart } = useCart();

  const [name, setName] = useState(user?.name ?? '');
  const [city, setCity] = useState<City | ''>(user?.city ?? '');
  const [diet, setDiet] = useState<UserDiet>(user?.diet ?? 'nonveg');
  const [trackedAllergens, setTrackedAllergens] = useState<string[]>(
    user?.allergens.filter((a) => (TRACKED_ALLERGENS as readonly string[]).includes(a)) ?? [],
  );
  const [untrackedAllergensText, setUntrackedAllergensText] = useState(
    user?.allergens
      .filter((a) => !(TRACKED_ALLERGENS as readonly string[]).includes(a))
      .join(', ') ?? '',
  );
  const [budgetLimit, setBudgetLimit] = useState(
    user?.budgetLimitInr !== null && user?.budgetLimitInr !== undefined
      ? String(user.budgetLimitInr)
      : '',
  );
  const [defaultAddress, setDefaultAddress] = useState(user?.defaultAddress ?? '');
  const [defaultLat, setDefaultLat] = useState(
    user?.defaultLat !== null && user?.defaultLat !== undefined ? String(user.defaultLat) : '',
  );
  const [defaultLng, setDefaultLng] = useState(
    user?.defaultLng !== null && user?.defaultLng !== undefined ? String(user.defaultLng) : '',
  );

  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setCity(user.city ?? '');
    setDiet(user.diet ?? 'nonveg');
    setTrackedAllergens(
      user.allergens.filter((a) => (TRACKED_ALLERGENS as readonly string[]).includes(a)),
    );
    setUntrackedAllergensText(
      user.allergens.filter((a) => !(TRACKED_ALLERGENS as readonly string[]).includes(a)).join(', '),
    );
    setBudgetLimit(user.budgetLimitInr !== null ? String(user.budgetLimitInr) : '');
    setDefaultAddress(user.defaultAddress ?? '');
    setDefaultLat(user.defaultLat !== null ? String(user.defaultLat) : '');
    setDefaultLng(user.defaultLng !== null ? String(user.defaultLng) : '');
  }, [user]);

  function toggleTracked(a: string) {
    setTrackedAllergens((prev) =>
      prev.includes(a) ? prev.filter((item) => item !== a) : [...prev, a],
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setErrorMsg(null);

    const extra = untrackedAllergensText
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.length > 0);
    const mergedAllergens = Array.from(new Set([...trackedAllergens, ...extra]));

    const latVal = defaultLat.trim() ? Number(defaultLat.trim()) : null;
    const lngVal = defaultLng.trim() ? Number(defaultLng.trim()) : null;
    if ((latVal === null) !== (lngVal === null)) {
      setErrorMsg('Provide both latitude and longitude together, or leave both blank.');
      setSaving(false);
      return;
    }

    try {
      await updateProfile({
        name: name.trim(),
        city: city ? (city as City) : null,
        diet,
        allergens: mergedAllergens,
        budgetLimitInr: budgetLimit.trim() ? Number(budgetLimit.trim()) : null,
        defaultAddress: defaultAddress.trim() || null,
        defaultLat: latVal,
        defaultLng: lngVal,
      });
      await refreshCart();
      setSavedMsg(
        'Profile preferences saved. Any pending checkout confirmation token was invalidated for quote accuracy.',
      );
    } catch (err) {
      setErrorMsg(
        err instanceof ApiClientError ? err.message : 'Could not update profile right now.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="w-full space-y-6">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-6 lg:col-span-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FCECE6] text-[#C8431F]">
              <Settings className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 id="main-heading" tabIndex={-1} className="text-2xl font-extrabold text-[#1F1915]">
                Account &amp; Dietary Safety Settings
              </h1>
              <p className="text-sm text-[#5C524B]">
                Signed in as <strong>{user?.email}</strong>
              </p>
            </div>
          </div>

      {savedMsg && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-[#B6E2C8] bg-[#ECFDF3] p-4 text-sm font-medium text-[#1D6A46]"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{savedMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm font-medium text-[#B42318]"
        >
          {errorMsg}
        </div>
      )}

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="space-y-6 rounded-3xl border border-[#E8DFD5] bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-name" className="block text-sm font-semibold text-[#1F1915]">
              Full name <span aria-hidden="true">*</span>
            </label>
            <input
              id="prof-name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 block min-h-12 w-full rounded-xl border border-[#D4C7BA] px-4 py-2.5"
            />
          </div>

          <div>
            <label htmlFor="prof-city" className="block text-sm font-semibold text-[#1F1915]">
              Default city
            </label>
            <select
              id="prof-city"
              value={city}
              onChange={(e) => setCity(e.target.value as City | '')}
              className="mt-1.5 block min-h-12 w-full rounded-xl border border-[#D4C7BA] bg-white px-4 py-2.5"
            >
              <option value="">No fixed city</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <fieldset className="rounded-2xl border border-[#E8DFD5] bg-[#FAF6F1] p-4">
          <legend className="px-1 text-sm font-bold text-[#1F1915]">Dietary classification</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {USER_DIETS.map((option) => (
              <label
                key={option}
                htmlFor={`prof-diet-${option}`}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#E8DFD5] bg-white px-4 py-2 text-sm font-semibold"
              >
                <input
                  id={`prof-diet-${option}`}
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
                      ? 'Pure Vegetarian'
                      : 'Strict Jain'}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="rounded-2xl border border-[#E8DFD5] bg-[#FAF6F1] p-4">
          <legend className="px-1 text-sm font-bold text-[#1F1915]">Allergen exclusions</legend>
          <div className="mt-2 flex flex-wrap gap-2.5">
            {TRACKED_ALLERGENS.map((allergen) => (
              <label
                key={allergen}
                htmlFor={`prof-alg-${allergen}`}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#E8DFD5] bg-white px-3.5 py-2 text-sm font-medium"
              >
                <input
                  id={`prof-alg-${allergen}`}
                  type="checkbox"
                  checked={trackedAllergens.includes(allergen)}
                  onChange={() => toggleTracked(allergen)}
                  className="h-4 w-4 accent-[#C8431F]"
                />
                <span className="capitalize">{allergen.replace('_', ' ')}</span>
              </label>
            ))}
          </div>

          <div className="mt-4">
            <label htmlFor="prof-untracked" className="block text-xs font-semibold text-[#5C524B]">
              Additional / untracked allergens (comma-separated, triggers conservative refusal)
            </label>
            <input
              id="prof-untracked"
              type="text"
              value={untrackedAllergensText}
              onChange={(e) => setUntrackedAllergensText(e.target.value)}
              placeholder="e.g. fish, sesame"
              className="mt-1 block min-h-11 w-full rounded-xl border border-[#D4C7BA] bg-white px-3.5 py-2 text-sm"
            />
          </div>
        </fieldset>

        <AllergenSafetyBanner />

        <div>
          <label htmlFor="prof-budget" className="block text-sm font-semibold text-[#1F1915]">
            Hard budget ceiling per order (INR)
          </label>
          <input
            id="prof-budget"
            type="text"
            inputMode="numeric"
            pattern="\d*"
            value={budgetLimit}
            onChange={(e) => setBudgetLimit(e.target.value)}
            placeholder="Leave empty for no preset cap"
            className="mt-1.5 block min-h-12 w-full rounded-xl border border-[#D4C7BA] px-4 py-2.5"
          />
        </div>

        <div>
          <label htmlFor="prof-addr" className="block text-sm font-semibold text-[#1F1915]">
            Default delivery address
          </label>
          <textarea
            id="prof-addr"
            rows={2}
            autoComplete="street-address"
            value={defaultAddress}
            onChange={(e) => setDefaultAddress(e.target.value)}
            className="mt-1.5 block w-full rounded-xl border border-[#D4C7BA] px-4 py-2.5"
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-lat" className="block text-sm font-semibold text-[#1F1915]">
              Delivery latitude (optional, for ETA calculation)
            </label>
            <input
              id="prof-lat"
              type="text"
              inputMode="decimal"
              value={defaultLat}
              onChange={(e) => setDefaultLat(e.target.value)}
              placeholder="e.g. 12.9719"
              className="mt-1.5 block min-h-12 w-full rounded-xl border border-[#D4C7BA] px-4 py-2.5"
            />
          </div>
          <div>
            <label htmlFor="prof-lng" className="block text-sm font-semibold text-[#1F1915]">
              Delivery longitude (optional)
            </label>
            <input
              id="prof-lng"
              type="text"
              inputMode="decimal"
              value={defaultLng}
              onChange={(e) => setDefaultLng(e.target.value)}
              placeholder="e.g. 77.6412"
              className="mt-1.5 block min-h-12 w-full rounded-xl border border-[#D4C7BA] px-4 py-2.5"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#C8431F] px-6 py-3 text-sm font-bold text-white hover:bg-[#A63314] disabled:opacity-60"
        >
          {saving ? 'Saving settings...' : 'Save settings'}
        </button>
      </form>
        </div>

        <aside className="hidden overflow-hidden rounded-3xl border border-[#E8DFD5] bg-white shadow-xs lg:sticky lg:top-24 lg:col-span-4 lg:block">
          <div className="relative aspect-[4/5] bg-[#F4EDE5]">
            <img
              src={AUTH_SPREAD_IMAGE}
              alt="Fresh homestyle Indian dishes representing personalized dietary preferences"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1F1915]/82 via-[#1F1915]/15 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 text-white">
              <p className="text-xs font-bold tracking-wider text-[#F5CBB9] uppercase">
                Active Guardrails
              </p>
              <p className="mt-1.5 text-lg font-extrabold leading-snug">
                {user?.diet === 'jain'
                  ? 'Strict Jain Dining'
                  : user?.diet === 'veg'
                    ? 'Pure Vegetarian Dining'
                    : 'All Cuisines'}
              </p>
              <p className="mt-1 text-xs text-[#F4EDE5]">
                Budget cap: {user?.budgetLimitInr ? `₹${user.budgetLimitInr}` : 'Not set'} ·
                Excluded allergens:{' '}
                {user && user.allergens.length > 0 ? user.allergens.join(', ') : 'None'}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
