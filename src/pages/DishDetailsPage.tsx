import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, Plus, ShieldAlert, Star, Utensils } from 'lucide-react';
import type { DishDto, RestaurantDto } from '@twiggy/shared';
import { api } from '../api/client.js';
import { usePageTitle } from '../components/Layout.js';
import { getDishImage } from '../lib/foodImages.js';
import {
  AllergenMetadataChips,
  AllergenSafetyBanner,
  DietBadge,
  SpiceBadge,
  UntrustedDescriptionNotice,
} from '../components/SafetyBadges.js';
import { useAuth } from '../state/AuthContext.js';
import { useCart } from '../state/CartContext.js';

export function DishDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { addDishToCart, openDrawer } = useCart();
  const navigate = useNavigate();

  const [dish, setDish] = useState<DishDto | null>(null);
  const [restaurant, setRestaurant] = useState<RestaurantDto | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  usePageTitle(dish ? `${dish.name} (${dish.id})` : 'Dish Details');

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    api
      .getDish(id)
      .then((res) => {
        if (!cancelled) {
          setDish(res.dish);
          setRestaurant(res.restaurant);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load dish details.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleAddToCart(e: FormEvent) {
    e.preventDefault();
    if (!dish || !restaurant) return;
    if (!user) {
      navigate('/login', { state: { from: `/dishes/${dish.id}` } });
      return;
    }
    setAdding(true);
    const qty = Math.max(1, Math.min(50, Math.floor(quantity)));
    const added = await addDishToCart(dish.id, dish.name, qty);
    setAdding(false);
    if (added) {
      openDrawer();
    }
  }

  if (loading) {
    return (
      <div className="w-full space-y-4" aria-busy="true">
        <div className="h-10 w-44 animate-pulse rounded-xl bg-[#F4EDE5]" />
        <div className="h-80 animate-pulse rounded-3xl bg-[#F4EDE5]" />
      </div>
    );
  }

  if (error || !dish || !restaurant) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-xl rounded-3xl border border-[#FECACA] bg-[#FEF2F2] p-8 text-center"
      >
        <h1 id="main-heading" tabIndex={-1} className="text-xl font-bold text-[#B42318]">
          {error ?? 'Dish not found'}
        </h1>
        <p className="mt-2 text-sm text-[#7F1D1D]">
          Verify the dish ID (e.g. D0001) or browse open restaurants and dishes.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link
            to="/search"
            className="inline-flex min-h-11 items-center rounded-xl bg-[#C8431F] px-5 py-2 text-sm font-bold text-white"
          >
            Search Dishes
          </Link>
          <Link
            to="/restaurants"
            className="inline-flex min-h-11 items-center rounded-xl border border-[#D4C7BA] bg-white px-5 py-2 text-sm font-bold text-[#1F1915]"
          >
            Discover Restaurants
          </Link>
        </div>
      </div>
    );
  }

  const clampedQty = Math.max(1, Math.min(50, Math.floor(quantity || 1)));
  const estimatedSubtotal = dish.price * clampedQty;

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/restaurants/${restaurant.id}/menu`}
          className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[#5C524B] hover:text-[#C8431F]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to {restaurant.name} Menu
        </Link>
        <Link
          to={`/restaurants/${restaurant.id}`}
          className="text-xs font-bold text-[#C8431F] hover:underline"
        >
          View Restaurant Info ({restaurant.id})
        </Link>
      </div>

      <section className="overflow-hidden rounded-3xl border border-[#E8DFD5] bg-white shadow-xs">
        <div className="grid lg:grid-cols-12">
          <div className="relative min-h-64 overflow-hidden bg-[#F4EDE5] lg:col-span-5">
            <img
              src={getDishImage(dish.name, restaurant.cuisine)}
              alt={`${dish.name} prepared by ${restaurant.name}`}
              decoding="async"
              className="h-full w-full object-cover"
            />
            <span className="absolute top-4 left-4 rounded-lg bg-[#FDFBF7]/92 px-2.5 py-1 text-xs font-bold text-[#1F1915]">
              {dish.id}
            </span>
          </div>

          <div className="p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                      restaurant.isOpen
                        ? 'bg-[#ECFDF3] text-[#1D6A46]'
                        : 'bg-[#FEF2F2] text-[#B42318]'
                    }`}
                  >
                    {restaurant.isOpen ? 'Kitchen Open' : 'Kitchen Closed'}
                  </span>
                </div>

                <h1 id="main-heading" tabIndex={-1} className="mt-2.5 text-3xl font-extrabold text-[#1F1915]">
                  {dish.name}
                </h1>

                <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-[#5C524B]">
                  <Link
                    to={`/restaurants/${restaurant.id}/menu`}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#C8431F] hover:underline"
                  >
                    <Utensils className="h-4 w-4" aria-hidden="true" />
                    {restaurant.name} ({restaurant.cuisine})
                  </Link>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-[#C8431F]" aria-hidden="true" />
                    {restaurant.city}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-[#C8431F]" aria-hidden="true" />
                    Prep {dish.prepMinutes} min (excl. travel ETA)
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#1F1915]">
                    <Star className="h-4 w-4 fill-[#E68A1E] text-[#E68A1E]" aria-hidden="true" />
                    {dish.rating.toFixed(1)}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs font-semibold tracking-wide text-[#73675E] uppercase">
                  Authoritative Dish Price
                </p>
                <p className="mt-0.5 text-3xl font-extrabold tabular-nums text-[#1F1915]">
                  ₹{dish.price}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <DietBadge vegType={dish.vegType} jainFriendly={dish.jainFriendly} />
              <SpiceBadge spiceLevel={dish.spiceLevel} />
            </div>

            <div className="mt-5 rounded-2xl border border-[#E8DFD5] bg-[#FAF6F1] p-4">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-[#73675E] uppercase">
                <ShieldAlert className="h-4 w-4 text-[#9A5804]" aria-hidden="true" />
                Allergen &amp; Ingredient Disclosure ({dish.allergenMetadataStatus})
              </div>
              <AllergenMetadataChips
                allergens={dish.allergens}
                ingredientsAvailable={dish.ingredientsAvailable}
                allergenMetadataStatus={dish.allergenMetadataStatus}
              />
              <p className="mt-2.5 text-xs leading-relaxed text-[#5C524B]">
                {dish.allergenDisclaimer}
              </p>
            </div>

            {!restaurant.isOpen && (
              <div
                role="status"
                className="mt-5 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm font-medium text-[#B42318]"
              >
                {restaurant.name} is currently closed ({restaurant.openHours}) and cannot accept new cart items.
              </div>
            )}

            <form onSubmit={(e) => void handleAddToCart(e)} className="mt-6 flex flex-wrap items-end gap-4 border-t border-[#F4EDE5] pt-5">
              <div>
                <label htmlFor="dish-qty" className="block text-xs font-bold text-[#5C524B] uppercase">
                  Quantity (1–50)
                </label>
                <input
                  id="dish-qty"
                  name="quantity"
                  type="number"
                  min={1}
                  max={50}
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value) || 1)}
                  className="mt-1 min-h-11 w-28 rounded-xl border border-[#D4C7BA] bg-white px-3.5 py-2 text-sm font-semibold tabular-nums"
                />
              </div>

              <button
                type="submit"
                disabled={!restaurant.isOpen || adding}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#C8431F] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#A63314] disabled:cursor-not-allowed disabled:bg-[#D4C7BA]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {!restaurant.isOpen
                  ? 'Kitchen Closed'
                  : adding
                    ? 'Adding...'
                    : user
                      ? `Add ${clampedQty} to Cart (₹${estimatedSubtotal})`
                      : 'Sign in to Order'}
              </button>

              <Link
                to="/genie"
                className="inline-flex min-h-11 items-center rounded-xl border border-[#D4C7BA] bg-white px-4 py-2.5 text-sm font-bold text-[#1F1915] hover:bg-[#F7F1EA]"
              >
                Ask Genie about this dish
              </Link>
            </form>

            <div className="mt-6">
              <UntrustedDescriptionNotice description={restaurant.description} />
            </div>
          </div>
        </div>
      </section>

      <AllergenSafetyBanner />
    </div>
  );
}
