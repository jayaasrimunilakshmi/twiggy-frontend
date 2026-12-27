import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, Star, Utensils } from 'lucide-react';
import type { DishDto, RestaurantDto } from '@twiggy/shared';
import { api } from '../api/client.js';
import { usePageTitle } from '../components/Layout.js';
import { getDishImage, getRestaurantImage } from '../lib/foodImages.js';
import {
  AllergenMetadataChips,
  DietBadge,
  SpiceBadge,
  UntrustedDescriptionNotice,
} from '../components/SafetyBadges.js';

export function RestaurantDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [restaurant, setRestaurant] = useState<RestaurantDto | null>(null);
  const [availabilityReason, setAvailabilityReason] = useState<string | undefined>();
  const [dishes, setDishes] = useState<DishDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  usePageTitle(restaurant ? restaurant.name : 'Restaurant Details');

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([api.getRestaurant(id), api.getMenu(id)])
      .then(([restRes, menuRes]) => {
        if (!cancelled) {
          setRestaurant(restRes.restaurant);
          setAvailabilityReason(restRes.availability.reason);
          setDishes(menuRes.dishes);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load restaurant details.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-40 animate-pulse rounded-3xl bg-[#F4EDE5]" />
        <div className="h-64 animate-pulse rounded-3xl bg-[#F4EDE5]" />
      </div>
    );
  }

  if (error || !restaurant) {
    return (
      <div role="alert" className="rounded-3xl border border-[#FECACA] bg-[#FEF2F2] p-8 text-center">
        <h1 id="main-heading" tabIndex={-1} className="text-xl font-bold text-[#B42318]">
          {error ?? 'Restaurant not found'}
        </h1>
        <Link
          to="/restaurants"
          className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#C8431F] px-5 py-2 text-sm font-bold text-white"
        >
          Back to Discover
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/restaurants"
        className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[#5C524B] hover:text-[#C8431F]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to all restaurants
      </Link>

      <section className="overflow-hidden rounded-3xl border border-[#E8DFD5] bg-white shadow-xs">
        <div className="relative h-52 w-full overflow-hidden bg-[#F4EDE5] sm:h-64">
          <img
            src={getRestaurantImage(restaurant.id, restaurant.cuisine)}
            alt={`${restaurant.cuisine} cuisine served at ${restaurant.name}`}
            decoding="async"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1F1915]/75 via-[#1F1915]/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-5 sm:p-7">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-[#FDFBF7]/92 px-2.5 py-1 text-xs font-bold text-[#1F1915]">
                  {restaurant.id}
                </span>
                <span
                  className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                    restaurant.isOpen
                      ? 'bg-[#ECFDF3] text-[#1D6A46]'
                      : 'bg-[#FEF2F2] text-[#B42318]'
                  }`}
                >
                  {restaurant.isOpen ? 'Open for Orders' : 'Currently Closed'}
                </span>
              </div>
              <h1 id="main-heading" tabIndex={-1} className="mt-2 text-3xl font-extrabold text-white drop-shadow-xs sm:text-4xl">
                {restaurant.name}
              </h1>
            </div>
            <Link
              to={`/restaurants/${restaurant.id}/menu`}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#C8431F] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#A63314]"
            >
              Browse Full Menu ({dishes.length} dishes)
            </Link>
          </div>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-4 text-sm text-[#5C524B]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#C8431F]" aria-hidden="true" />
              {restaurant.city} ({restaurant.lat.toFixed(4)}, {restaurant.lng.toFixed(4)})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Utensils className="h-4 w-4 text-[#C8431F]" aria-hidden="true" />
              {restaurant.cuisine}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[#C8431F]" aria-hidden="true" />
              Hours: {restaurant.openHours}
            </span>
            <span className="inline-flex items-center gap-1 font-bold text-[#1F1915]">
              <Star className="h-4 w-4 fill-[#E68A1E] text-[#E68A1E]" aria-hidden="true" />
              {restaurant.rating.toFixed(1)}
            </span>
          </div>

          {!restaurant.isOpen && (
            <div
              role="status"
              className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm font-medium text-[#B42318]"
            >
              {availabilityReason ?? 'This kitchen is currently closed and cannot accept new cart additions or checkout orders.'}
            </div>
          )}

          <UntrustedDescriptionNotice description={restaurant.description} />
        </div>
      </section>

      <section aria-labelledby="highlights-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 id="highlights-heading" className="text-xl font-bold">
            Popular Menu Highlights
          </h2>
          <Link
            to={`/restaurants/${restaurant.id}/menu`}
            className="text-sm font-bold text-[#C8431F] hover:underline"
          >
            Order on Menu page →
          </Link>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {dishes.slice(0, 8).map((d) => (
            <li key={d.id} className="overflow-hidden rounded-2xl border border-[#E8DFD5] bg-white shadow-xs">
              <div className="relative aspect-[16/10] overflow-hidden bg-[#F4EDE5]">
                <img
                  src={getDishImage(d.name, restaurant.cuisine)}
                  alt={`${d.name} served warm`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-[#1F1915]">
                    <Link to={`/dishes/${d.id}`} className="hover:text-[#C8431F] hover:underline">
                      {d.name}
                    </Link>
                  </h3>
                  <span className="font-extrabold tabular-nums text-[#1F1915]">₹{d.price}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <DietBadge vegType={d.vegType} jainFriendly={d.jainFriendly} />
                  <SpiceBadge spiceLevel={d.spiceLevel} />
                </div>
                <AllergenMetadataChips
                  allergens={d.allergens}
                  ingredientsAvailable={d.ingredientsAvailable}
                  allergenMetadataStatus={d.allergenMetadataStatus}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
