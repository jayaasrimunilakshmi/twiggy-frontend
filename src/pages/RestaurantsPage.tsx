import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Clock, MapPin, Search, Star, UtensilsCrossed } from 'lucide-react';
import { CITIES, CUISINES, type City, type Cuisine, type RestaurantDto } from '@twiggy/shared';
import { api } from '../api/client.js';
import { usePageTitle } from '../components/Layout.js';
import { getRestaurantImage } from '../lib/foodImages.js';

function priceBandSymbols(band: number): string {
  return '₹'.repeat(Math.max(1, Math.min(4, band)));
}

export function RestaurantsPage() {
  usePageTitle('Discover Restaurants');
  const [searchParams, setSearchParams] = useSearchParams();

  const [city, setCity] = useState<string>(searchParams.get('city') ?? '');
  const [cuisine, setCuisine] = useState<string>(searchParams.get('cuisine') ?? '');
  const [q, setQ] = useState<string>(searchParams.get('q') ?? '');
  const [openOnly, setOpenOnly] = useState<boolean>(searchParams.get('openOnly') === 'true');
  const [priceBand, setPriceBand] = useState<string>(searchParams.get('priceBand') ?? '');

  const [restaurants, setRestaurants] = useState<RestaurantDto[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const paramCity = searchParams.get('city') ?? '';
    const paramCuisine = searchParams.get('cuisine') ?? '';
    const paramQ = searchParams.get('q') ?? '';
    const paramOpen = searchParams.get('openOnly') === 'true';
    const paramBand = searchParams.get('priceBand') ?? '';
    setCity(paramCity);
    setCuisine(paramCuisine);
    setQ(paramQ);
    setOpenOnly(paramOpen);
    setPriceBand(paramBand);

    let cancelled = false;
    setLoading(true);
    setError(null);

    api
      .searchRestaurants({
        ...(paramCity ? { city: paramCity as City } : {}),
        ...(paramCuisine ? { cuisine: paramCuisine as Cuisine } : {}),
        ...(paramQ ? { q: paramQ } : {}),
        ...(paramOpen ? { openOnly: true } : {}),
        ...(paramBand ? { priceBand: Number(paramBand) } : {}),
        limit: 40,
        offset: 0,
      })
      .then((res) => {
        if (!cancelled) {
          setRestaurants(res.restaurants);
          setTotal(res.total);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load restaurants.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  function applyFilters(e: FormEvent) {
    e.preventDefault();
    const next = new URLSearchParams();
    if (city) next.set('city', city);
    if (cuisine) next.set('cuisine', cuisine);
    if (q.trim()) next.set('q', q.trim());
    if (openOnly) next.set('openOnly', 'true');
    if (priceBand) next.set('priceBand', priceBand);
    setSearchParams(next);
  }

  function resetFilters() {
    setCity('');
    setCuisine('');
    setQ('');
    setOpenOnly(false);
    setPriceBand('');
    setSearchParams(new URLSearchParams());
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="main-heading" tabIndex={-1} className="text-3xl font-extrabold text-[#1F1915]">
            Discover Restaurants
          </h1>
          <p className="mt-1 text-sm text-[#5C524B]">
            Showing verified restaurant records across Bengaluru, Mumbai, Delhi, Hyderabad, Pune, and Chennai.
          </p>
        </div>
        <Link
          to="/search"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#D4C7BA] bg-white px-4 py-2 text-sm font-semibold text-[#1F1915] hover:bg-[#F7F1EA]"
        >
          <Search className="h-4 w-4 text-[#C8431F]" aria-hidden="true" />
          Search Dishes Directly
        </Link>
      </div>

      <form
        role="search"
        onSubmit={applyFilters}
        className="grid gap-4 rounded-2xl border border-[#E8DFD5] bg-white p-5 shadow-xs sm:grid-cols-2 lg:grid-cols-6"
      >
        <div className="lg:col-span-2">
          <label htmlFor="rest-q" className="block text-xs font-bold text-[#5C524B] uppercase">
            Search kitchen name
          </label>
          <input
            id="rest-q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="e.g. Udupi, Biryani, Coastal"
            className="mt-1 block min-h-11 w-full rounded-xl border border-[#D4C7BA] px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="rest-city" className="block text-xs font-bold text-[#5C524B] uppercase">
            City
          </label>
          <select
            id="rest-city"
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
          <label htmlFor="rest-cuisine" className="block text-xs font-bold text-[#5C524B] uppercase">
            Cuisine
          </label>
          <select
            id="rest-cuisine"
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
          <label htmlFor="rest-band" className="block text-xs font-bold text-[#5C524B] uppercase">
            Price band
          </label>
          <select
            id="rest-band"
            value={priceBand}
            onChange={(e) => setPriceBand(e.target.value)}
            className="mt-1 block min-h-11 w-full rounded-xl border border-[#D4C7BA] bg-white px-3 py-2 text-sm"
          >
            <option value="">Any price band</option>
            <option value="1">Budget (₹)</option>
            <option value="2">Moderate (₹₹)</option>
            <option value="3">Premium (₹₹₹)</option>
          </select>
        </div>

        <div className="flex flex-col justify-end gap-2">
          <label htmlFor="rest-open" className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm font-semibold">
            <input
              id="rest-open"
              type="checkbox"
              checked={openOnly}
              onChange={(e) => setOpenOnly(e.target.checked)}
              className="h-4 w-4 accent-[#C8431F]"
            />
            Open right now only
          </label>
          <button
            type="submit"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#C8431F] px-4 py-2 text-sm font-bold text-white hover:bg-[#A63314]"
          >
            Apply filters
          </button>
        </div>
      </form>

      {error && (
        <div role="alert" className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#B42318]">
          {error}
        </div>
      )}

      {!loading && !error && (
        <p className="text-sm font-medium text-[#5C524B]" role="status">
          Showing {restaurants.length} of {total} restaurants
        </p>
      )}

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="h-72 animate-pulse rounded-2xl border border-[#E8DFD5] bg-[#F4EDE5]" />
          ))}
        </div>
      ) : restaurants.length === 0 ? (
        <div className="rounded-3xl border border-[#E8DFD5] bg-white p-12 text-center">
          <UtensilsCrossed className="mx-auto h-10 w-10 text-[#C8B9AA]" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-bold">No restaurants match your filters</h2>
          <p className="mt-1 text-sm text-[#5C524B]">
            Try broadening the city or cuisine selection, or ask Genie AI for alternatives.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-[#C8431F] px-5 py-2 text-sm font-bold text-white hover:bg-[#A63314]"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {restaurants.map((r) => (
            <li
              key={r.id}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E8DFD5] bg-white shadow-xs transition-shadow hover:shadow-md"
            >
              <div>
                <div className="relative aspect-[16/10] overflow-hidden bg-[#F4EDE5]">
                  <img
                    src={getRestaurantImage(r.id, r.cuisine)}
                    alt={`${r.cuisine} spread for ${r.name}`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1F1915]/50 via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 rounded-lg bg-[#FDFBF7]/92 px-2 py-0.5 text-[11px] font-bold tracking-wide text-[#1F1915] backdrop-blur-xs">
                    {r.id}
                  </span>
                  <span
                    className={`absolute top-3 right-3 shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold shadow-xs ${
                      r.isOpen
                        ? 'bg-[#ECFDF3] text-[#1D6A46]'
                        : 'bg-[#FEF2F2] text-[#B42318]'
                    }`}
                  >
                    {r.isOpen ? 'Open' : 'Closed'}
                  </span>
                  <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-full bg-[#1F1915]/75 px-2.5 py-0.5 text-xs font-bold text-white backdrop-blur-xs">
                    <Star className="h-3 w-3 fill-[#E68A1E] text-[#E68A1E]" aria-hidden="true" />
                    {r.rating.toFixed(1)}
                  </span>
                </div>

                <div className="p-4">
                  <h2 className="text-lg font-bold text-[#1F1915]">{r.name}</h2>

                  <div className="mt-1.5 flex flex-wrap items-center gap-2.5 text-xs font-medium text-[#5C524B]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#C8431F]" aria-hidden="true" />
                      {r.city}
                    </span>
                    <span>{r.cuisine}</span>
                    <span>{priceBandSymbols(r.priceBand)}</span>
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#5C524B]">
                    {r.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#F4EDE5] px-4 py-3">
                <span className="inline-flex items-center gap-1 text-xs text-[#73675E]">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {r.openHours}
                </span>
                <div className="flex gap-2">
                  <Link
                    to={`/restaurants/${r.id}`}
                    className="inline-flex min-h-10 items-center rounded-xl border border-[#D4C7BA] px-3 py-1.5 text-xs font-bold text-[#1F1915] hover:bg-[#F7F1EA]"
                  >
                    Details
                  </Link>
                  <Link
                    to={`/restaurants/${r.id}/menu`}
                    className="inline-flex min-h-10 items-center rounded-xl bg-[#C8431F] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#A63314]"
                  >
                    View Menu
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
