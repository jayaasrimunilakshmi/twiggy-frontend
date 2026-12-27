import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, Plus, Star } from 'lucide-react';
import type { DishDto, RestaurantDto } from '@twiggy/shared';
import { api } from '../api/client.js';
import { usePageTitle } from '../components/Layout.js';
import { getDishImage, getRestaurantImage } from '../lib/foodImages.js';
import {
  AllergenMetadataChips,
  AllergenSafetyBanner,
  DietBadge,
  SpiceBadge,
} from '../components/SafetyBadges.js';
import { useAuth } from '../state/AuthContext.js';
import { useCart } from '../state/CartContext.js';

export function MenuBrowsingPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { addDishToCart, openDrawer } = useCart();
  const navigate = useNavigate();

  const [restaurant, setRestaurant] = useState<RestaurantDto | null>(null);
  const [dishes, setDishes] = useState<DishDto[]>([]);
  const [dietFilter, setDietFilter] = useState<'all' | 'veg' | 'jain'>('all');
  const [queryText, setQueryText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addingDishId, setAddingDishId] = useState<string | null>(null);

  usePageTitle(restaurant ? `${restaurant.name} Menu` : 'Menu');

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    api
      .getMenu(id)
      .then((res) => {
        if (!cancelled) {
          setRestaurant(res.restaurant);
          setDishes(res.dishes);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load menu.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const filteredDishes = dishes.filter((dish) => {
    if (dietFilter === 'veg' && dish.vegType !== 'veg') return false;
    if (dietFilter === 'jain' && !(dish.vegType === 'veg' && dish.jainFriendly)) return false;
    if (queryText.trim() && !dish.name.toLowerCase().includes(queryText.trim().toLowerCase())) {
      return false;
    }
    return true;
  });

  async function handleAdd(dish: DishDto) {
    if (!user) {
      navigate('/login', { state: { from: `/restaurants/${id}/menu` } });
      return;
    }
    setAddingDishId(dish.id);
    const added = await addDishToCart(dish.id, dish.name, 1);
    setAddingDishId(null);
    if (added) {
      openDrawer();
    }
  }

  if (loading) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-28 animate-pulse rounded-2xl bg-[#F4EDE5]" />
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-44 animate-pulse rounded-2xl bg-[#F4EDE5]" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !restaurant) {
    return (
      <div role="alert" className="rounded-3xl border border-[#FECACA] bg-[#FEF2F2] p-8 text-center">
        <h1 id="main-heading" tabIndex={-1} className="text-xl font-bold text-[#B42318]">
          {error ?? 'Menu not found'}
        </h1>
        <Link
          to="/restaurants"
          className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#C8431F] px-5 py-2 text-sm font-bold text-white"
        >
          Discover Restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/restaurants/${restaurant.id}`}
          className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[#5C524B] hover:text-[#C8431F]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to {restaurant.name}
        </Link>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            restaurant.isOpen ? 'bg-[#ECFDF3] text-[#1D6A46]' : 'bg-[#FEF2F2] text-[#B42318]'
          }`}
        >
          {restaurant.isOpen ? `Open · ${restaurant.openHours}` : `Closed · ${restaurant.openHours}`}
        </span>
      </div>

      <div className="relative overflow-hidden rounded-3xl border border-[#E8DFD5] bg-[#1F1915]">
        <img
          src={getRestaurantImage(restaurant.id, restaurant.cuisine)}
          alt={`${restaurant.name} ${restaurant.cuisine} menu`}
          decoding="async"
          className="h-44 w-full object-cover opacity-85 sm:h-52"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1F1915]/85 via-[#1F1915]/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-5 sm:p-6">
          <div>
            <h1 id="main-heading" tabIndex={-1} className="text-2xl font-extrabold text-white sm:text-3xl">
              {restaurant.name} · Full Menu
            </h1>
            <p className="mt-1 text-sm text-[#F4EDE5]">
              {restaurant.cuisine} in {restaurant.city} · {dishes.length} dishes
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              restaurant.isOpen ? 'bg-[#ECFDF3] text-[#1D6A46]' : 'bg-[#FEF2F2] text-[#B42318]'
            }`}
          >
            {restaurant.isOpen ? `Open · ${restaurant.openHours}` : `Closed · ${restaurant.openHours}`}
          </span>
        </div>
      </div>

      {!restaurant.isOpen && (
        <div role="status" className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm font-semibold text-[#B42318]">
          This restaurant is currently closed. Ordering is blocked server-side until it reopens.
        </div>
      )}

      <AllergenSafetyBanner />

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E8DFD5] bg-white p-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Menu dietary filter">
          {(['all', 'veg', 'jain'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setDietFilter(tab)}
              aria-pressed={dietFilter === tab}
              className={`min-h-11 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                dietFilter === tab
                  ? 'bg-[#C8431F] text-white'
                  : 'border border-[#D4C7BA] bg-white text-[#1F1915] hover:bg-[#F7F1EA]'
              }`}
            >
              {tab === 'all' ? 'All Dishes' : tab === 'veg' ? 'Pure Veg Only' : 'Jain Friendly'}
            </button>
          ))}
        </div>

        <div className="w-full sm:w-72">
          <label htmlFor="menu-dish-search" className="visually-hidden">
            Filter dishes on menu
          </label>
          <input
            id="menu-dish-search"
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Filter this menu..."
            className="min-h-11 w-full rounded-xl border border-[#D4C7BA] px-3.5 py-2 text-sm"
          />
        </div>
      </div>

      {filteredDishes.length === 0 ? (
        <div className="rounded-2xl border border-[#E8DFD5] bg-white p-8 text-center">
          <p className="font-bold text-[#1F1915]">No dishes match that menu filter</p>
          <button
            type="button"
            onClick={() => {
              setDietFilter('all');
              setQueryText('');
            }}
            className="mt-3 inline-flex min-h-11 items-center rounded-xl border border-[#D4C7BA] px-4 py-2 text-sm font-semibold"
          >
            Show all dishes
          </button>
        </div>
      ) : (
        <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredDishes.map((dish) => (
            <li
              key={dish.id}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E8DFD5] bg-white shadow-xs transition-shadow hover:shadow-md"
            >
              <div>
                <div className="relative aspect-[16/9] overflow-hidden bg-[#F4EDE5]">
                  <img
                    src={getDishImage(dish.name, restaurant.cuisine)}
                    alt={dish.name}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 rounded-lg bg-[#FDFBF7]/92 px-2 py-0.5 text-[11px] font-bold text-[#1F1915]">
                    {dish.id}
                  </span>
                  <span className="absolute top-3 right-3 rounded-full bg-[#1F1915]/80 px-2.5 py-0.5 text-sm font-extrabold tabular-nums text-white backdrop-blur-xs">
                    ₹{dish.price}
                  </span>
                </div>

                <div className="p-4">
                  <h2 className="text-lg font-bold text-[#1F1915]">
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
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#E8DFD5] px-2.5 py-0.5 text-xs text-[#5C524B]">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      Prep {dish.prepMinutes}m
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1F1915]">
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

              <div className="flex justify-end border-t border-[#F4EDE5] px-4 py-3">
                <button
                  type="button"
                  disabled={!restaurant.isOpen || addingDishId === dish.id}
                  onClick={() => void handleAdd(dish)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#C8431F] px-4 py-2 text-sm font-bold text-white hover:bg-[#A63314] disabled:cursor-not-allowed disabled:bg-[#D4C7BA]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {!restaurant.isOpen
                    ? 'Kitchen Closed'
                    : addingDishId === dish.id
                      ? 'Adding...'
                      : user
                        ? 'Add to Cart'
                        : 'Sign in to Order'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
