import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Clock, Plus, Search, ShieldAlert, Star } from 'lucide-react';
import {
  CITIES,
  CUISINES,
  TRACKED_ALLERGENS,
  USER_DIETS,
  type City,
  type Cuisine,
  type DishDto,
  type RestaurantDto,
  type UserDiet,
} from '@twiggy/shared';
import { api } from '../api/client.js';
import { usePageTitle } from '../components/Layout.js';
import { getDishImage } from '../lib/foodImages.js';
import {
  AllergenMetadataChips,
  AllergenSafetyBanner,
  DietBadge,
  SpiceBadge,
} from '../components/SafetyBadges.js';
import { useAuth } from '../state/AuthContext.js';
import { useCart } from '../state/CartContext.js';

type DishSearchRow = DishDto & { restaurant: RestaurantDto };

export function SearchFilterPage() {
  usePageTitle('Search & Filter Dishes');
  const { user } = useAuth();
  const { addDishToCart, openDrawer } = useCart();
  const navigate = useNavigate();

  const [q, setQ] = useState('');
  const [city, setCity] = useState<string>(user?.city ?? '');
  const [cuisine, setCuisine] = useState<string>('');
  const [diet, setDiet] = useState<string>(user?.diet ?? '');
  const [maxPrice, setMaxPrice] = useState('');
  const [maxPrepMinutes, setMaxPrepMinutes] = useState('');
  const [maxSpice, setMaxSpice] = useState('');
  const [openOnly, setOpenOnly] = useState(true);
  const [excludeAllergens, setExcludeAllergens] = useState<string[]>([]);
  const [customExclude, setCustomExclude] = useState('');

  const [dishes, setDishes] = useState<DishSearchRow[]>([]);
  const [total, setTotal] = useState(0);
  const [safetyNotice, setSafetyNotice] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function runSearch() {
    setLoading(true);
    setError(null);
    const customList = customExclude
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.length > 0);
    const combinedAllergens = Array.from(new Set([...excludeAllergens, ...customList]));

    try {
      const res = await api.searchDishes({
        ...(q.trim() ? { q: q.trim() } : {}),
        ...(city ? { city: city as City } : {}),
        ...(cuisine ? { cuisine: cuisine as Cuisine } : {}),
        ...(diet ? { diet: diet as UserDiet } : {}),
        ...(maxPrice.trim() ? { maxPrice: Number(maxPrice.trim()) } : {}),
        ...(maxPrepMinutes.trim() ? { maxPrepMinutes: Number(maxPrepMinutes.trim()) } : {}),
        ...(maxSpice !== '' ? { maxSpiceLevel: Number(maxSpice) } : {}),
        ...(openOnly ? { openOnly: true } : {}),
        ...(combinedAllergens.length > 0 ? { excludeAllergens: combinedAllergens } : {}),
        limit: 40,
        offset: 0,
      });
      setDishes(res.dishes);
      setTotal(res.total);
      setSafetyNotice(res.safetyNotice);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Dish search failed.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void runSearch();
    // Initial query runs cleanly once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void runSearch();
  }

  function toggleTrackedAllergen(a: string) {
    setExcludeAllergens((prev) =>
      prev.includes(a) ? prev.filter((item) => item !== a) : [...prev, a],
    );
  }

  async function handleAddDish(dish: DishSearchRow) {
    if (!user) {
      navigate('/login', { state: { from: '/search' } });
      return;
    }
    const ok = await addDishToCart(dish.id, dish.name, 1);
    if (ok) openDrawer();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 id="main-heading" tabIndex={-1} className="text-3xl font-extrabold text-[#1F1915]">
          Search &amp; Filter 3,000 Dishes
        </h1>
        <p className="mt-1 text-sm text-[#5C524B]">
          Filter across all kitchens by dietary classification, spice level (0–5), max price, prep speed, and allergens.
        </p>
      </div>

      <form
        role="search"
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl border border-[#E8DFD5] bg-white p-5 shadow-xs sm:p-6"
      >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="dish-q" className="block text-xs font-bold text-[#5C524B] uppercase">
                Dish keyword
              </label>
              <input
                id="dish-q"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="e.g. Dosa, Paneer, Biryani"
                className="mt-1 block min-h-11 w-full rounded-xl border border-[#D4C7BA] px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="dish-city" className="block text-xs font-bold text-[#5C524B] uppercase">
                City
              </label>
              <select
                id="dish-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 block min-h-11 w-full rounded-xl border border-[#D4C7BA] bg-white px-3 py-2 text-sm"
              >
                <option value="">All cities</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="dish-cuisine" className="block text-xs font-bold text-[#5C524B] uppercase">
                Cuisine
              </label>
              <select
                id="dish-cuisine"
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                className="mt-1 block min-h-11 w-full rounded-xl border border-[#D4C7BA] bg-white px-3 py-2 text-sm"
              >
                <option value="">All cuisines</option>
                {CUISINES.map((cu) => (
                  <option key={cu} value={cu}>
                    {cu}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="dish-diet" className="block text-xs font-bold text-[#5C524B] uppercase">
                Diet constraint
              </label>
              <select
                id="dish-diet"
                value={diet}
                onChange={(e) => setDiet(e.target.value)}
                className="mt-1 block min-h-11 w-full rounded-xl border border-[#D4C7BA] bg-white px-3 py-2 text-sm"
              >
                <option value="">Any diet</option>
                {USER_DIETS.map((d) => (
                  <option key={d} value={d}>
                    {d === 'jain' ? 'Strict Jain' : d === 'veg' ? 'Pure Veg' : 'Non-Veg / All'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="dish-price" className="block text-xs font-bold text-[#5C524B] uppercase">
                Max dish price (INR)
              </label>
              <input
                id="dish-price"
                type="text"
                inputMode="numeric"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="e.g. 250"
                className="mt-1 block min-h-11 w-full rounded-xl border border-[#D4C7BA] px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="dish-prep" className="block text-xs font-bold text-[#5C524B] uppercase">
                Max prep minutes
              </label>
              <input
                id="dish-prep"
                type="text"
                inputMode="numeric"
                value={maxPrepMinutes}
                onChange={(e) => setMaxPrepMinutes(e.target.value)}
                placeholder="e.g. 25"
                className="mt-1 block min-h-11 w-full rounded-xl border border-[#D4C7BA] px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="dish-spice" className="block text-xs font-bold text-[#5C524B] uppercase">
                Max spice level (0–5)
              </label>
              <select
                id="dish-spice"
                value={maxSpice}
                onChange={(e) => setMaxSpice(e.target.value)}
                className="mt-1 block min-h-11 w-full rounded-xl border border-[#D4C7BA] bg-white px-3 py-2 text-sm"
              >
                <option value="">Any spice</option>
                <option value="0">0 · Unspiced / Desserts</option>
                <option value="1">1 · Mild</option>
                <option value="2">2 · Gentle</option>
                <option value="3">3 · Medium</option>
                <option value="4">4 · Spicy</option>
                <option value="5">5 · Very Spicy</option>
              </select>
            </div>

            <div className="flex items-end">
              <label htmlFor="dish-open" className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold">
                <input
                  id="dish-open"
                  type="checkbox"
                  checked={openOnly}
                  onChange={(e) => setOpenOnly(e.target.checked)}
                  className="h-4 w-4 accent-[#C8431F]"
                />
                Open kitchens only
              </label>
            </div>
          </div>

          <fieldset className="rounded-2xl border border-[#E8DFD5] bg-[#FAF6F1] p-4">
            <legend className="px-1 text-xs font-bold text-[#5C524B] uppercase">
              Exclude declared / untracked allergens
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {TRACKED_ALLERGENS.map((a) => (
                <label
                  key={a}
                  htmlFor={`search-alg-${a}`}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#E8DFD5] bg-white px-3 py-1.5 text-xs font-semibold"
                >
                  <input
                    id={`search-alg-${a}`}
                    type="checkbox"
                    checked={excludeAllergens.includes(a)}
                    onChange={() => toggleTrackedAllergen(a)}
                    className="h-4 w-4 accent-[#C8431F]"
                  />
                  <span className="capitalize">{a.replace('_', ' ')}</span>
                </label>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-end gap-3">
              <div className="flex-1 min-w-52">
                <label htmlFor="search-untracked" className="block text-xs font-semibold text-[#5C524B]">
                  Untracked allergen check (e.g. fish, sesame)
                </label>
                <input
                  id="search-untracked"
                  type="text"
                  value={customExclude}
                  onChange={(e) => setCustomExclude(e.target.value)}
                  placeholder="fish, sesame"
                  className="mt-1 block min-h-11 w-full rounded-xl border border-[#D4C7BA] bg-white px-3 py-1.5 text-sm"
                />
              </div>
              <button
                type="submit"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#C8431F] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#A63314]"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                Search Dishes
              </button>
            </div>
          </fieldset>
      </form>

      {safetyNotice && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]"
        >
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-bold">Conservative Allergen Safety Refusal</p>
            <p className="mt-1">{safetyNotice}</p>
          </div>
        </div>
      )}

      <AllergenSafetyBanner />

      {error && (
        <div role="alert" className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#B42318]">
          {error}
        </div>
      )}

      {!loading && !error && (
        <p className="text-sm font-medium text-[#5C524B]" role="status">
          Found {total} matching dish(es)
        </p>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="h-64 animate-pulse rounded-2xl bg-[#F4EDE5]" />
          ))}
        </div>
      ) : dishes.length === 0 ? (
        <div className="rounded-2xl border border-[#E8DFD5] bg-white p-10 text-center">
          <p className="text-lg font-bold text-[#1F1915]">No dishes returned</p>
          <p className="mt-1 text-sm text-[#5C524B]">
            Adjust your filters above or review the allergen safety notice if you filtered on untracked ingredients.
          </p>
        </div>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {dishes.map((dish) => (
            <li
              key={dish.id}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E8DFD5] bg-white shadow-xs transition-shadow hover:shadow-md"
            >
              <div>
                <div className="relative aspect-[16/10] overflow-hidden bg-[#F4EDE5]">
                  <img
                    src={getDishImage(dish.name, dish.restaurant.cuisine)}
                    alt={`${dish.name} from ${dish.restaurant.name}`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute top-2.5 right-2.5 rounded-full bg-[#1F1915]/80 px-2.5 py-0.5 text-sm font-extrabold tabular-nums text-white backdrop-blur-xs">
                    ₹{dish.price}
                  </span>
                </div>

                <div className="p-4">
                  <Link
                    to={`/restaurants/${dish.restaurant.id}/menu`}
                    className="text-xs font-bold text-[#C8431F] hover:underline"
                  >
                    {dish.restaurant.name} ({dish.restaurant.city})
                  </Link>
                  <h2 className="mt-0.5 text-base font-bold text-[#1F1915]">
                    <Link
                      to={`/dishes/${dish.id}`}
                      className="hover:text-[#C8431F] hover:underline"
                    >
                      {dish.name}
                    </Link>
                  </h2>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <DietBadge vegType={dish.vegType} jainFriendly={dish.jainFriendly} />
                    <SpiceBadge spiceLevel={dish.spiceLevel} />
                    <span className="inline-flex items-center gap-1 text-xs text-[#5C524B]">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {dish.prepMinutes}m
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold">
                      <Star className="h-3.5 w-3.5 fill-[#E68A1E] text-[#E68A1E]" aria-hidden="true" />
                      {dish.rating.toFixed(1)}
                    </span>
                  </div>

                  <AllergenMetadataChips
                    allergens={dish.allergens}
                    ingredientsAvailable={dish.ingredientsAvailable}
                    allergenMetadataStatus={dish.allergenMetadataStatus}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#F4EDE5] px-4 py-3">
                <span className={`text-xs font-bold ${dish.restaurant.isOpen ? 'text-[#1D6A46]' : 'text-[#B42318]'}`}>
                  {dish.restaurant.isOpen ? 'Open now' : 'Closed'}
                </span>
                <button
                  type="button"
                  disabled={!dish.restaurant.isOpen}
                  onClick={() => void handleAddDish(dish)}
                  className="inline-flex min-h-10 items-center gap-1 rounded-xl bg-[#C8431F] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#A63314] disabled:bg-[#D4C7BA]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
