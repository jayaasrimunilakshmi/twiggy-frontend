import { Link } from 'react-router-dom';
import { Clock, IndianRupee, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { usePageTitle } from '../components/Layout.js';
import { AllergenMetadataChips, AllergenSafetyBanner } from '../components/SafetyBadges.js';
import { getDishImage, getRestaurantImage, HERO_FEAST_IMAGE } from '../lib/foodImages.js';
import { useAuth } from '../state/AuthContext.js';
import { useCart } from '../state/CartContext.js';

export function CartPage() {
  usePageTitle('Cart');
  const { user } = useAuth();
  const { cart, loading, updateQuantity, removeItem, abandonCart } = useCart();

  if (loading && !cart) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-12 w-56 animate-pulse rounded-xl bg-[#F4EDE5]" />
        <div className="h-64 animate-pulse rounded-3xl bg-[#F4EDE5]" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 id="main-heading" tabIndex={-1} className="text-3xl font-extrabold text-[#1F1915]">
            Active Cart
          </h1>
          <p className="mt-1 text-sm text-[#5C524B]">
            Single active restaurant cart backed by transactional checkout checks.
          </p>
        </div>
        {cart && cart.items.length > 0 && (
          <button
            type="button"
            onClick={() => void abandonCart()}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#FECACA] bg-white px-4 py-2 text-sm font-semibold text-[#B42318] hover:bg-[#FEF2F2]"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Abandon Cart
          </button>
        )}
      </div>

      {!cart || cart.items.length === 0 ? (
        <div className="overflow-hidden rounded-3xl border border-[#E8DFD5] bg-white shadow-xs">
          <div className="grid items-center md:grid-cols-12">
            <div className="relative h-56 bg-[#F4EDE5] md:col-span-5 md:h-full">
              <img
                src={HERO_FEAST_IMAGE}
                alt="Freshly plated Indian dishes waiting to be ordered"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-10 text-center md:col-span-7 md:text-left">
              <ShoppingBag className="mx-auto h-10 w-10 text-[#C8431F] md:mx-0" aria-hidden="true" />
              <h2 className="mt-4 text-xl font-bold">Your cart is empty</h2>
              <p className="mt-1 text-sm text-[#5C524B]">
                Add dishes from an open restaurant or let Genie AI assemble a meal within your constraints.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
                <Link
                  to="/restaurants"
                  className="inline-flex min-h-12 items-center rounded-xl bg-[#C8431F] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#A63314]"
                >
                  Browse Restaurants
                </Link>
                <Link
                  to="/genie"
                  className="inline-flex min-h-12 items-center rounded-xl border border-[#D4C7BA] bg-white px-5 py-2.5 text-sm font-bold text-[#1F1915] hover:bg-[#F7F1EA]"
                >
                  Ask Genie AI
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {cart.restaurant && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8DFD5] bg-white p-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src={getRestaurantImage(cart.restaurant.id, cart.restaurant.cuisine)}
                    alt={`${cart.restaurant.name} cuisine`}
                    loading="lazy"
                    decoding="async"
                    className="h-14 w-20 rounded-xl object-cover"
                  />
                  <div>
                    <p className="text-xs font-bold tracking-wider text-[#73675E] uppercase">
                      Selected Kitchen
                    </p>
                    <Link
                      to={`/restaurants/${cart.restaurant.id}/menu`}
                      className="text-lg font-bold text-[#C8431F] hover:underline"
                    >
                      {cart.restaurant.name}
                    </Link>
                    <p className="text-xs text-[#5C524B]">
                      {cart.restaurant.cuisine} · {cart.restaurant.city}
                    </p>
                  </div>
                </div>
                <Link
                  to={`/restaurants/${cart.restaurant.id}/menu`}
                  className="inline-flex min-h-10 items-center rounded-xl border border-[#D4C7BA] px-3.5 py-1.5 text-xs font-bold hover:bg-[#F7F1EA]"
                >
                  + Add more items
                </Link>
              </div>
            )}

            <ul className="space-y-3">
              {cart.items.map((item) => (
                <li
                  key={item.id}
                  className="rounded-2xl border border-[#E8DFD5] bg-white p-5 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <img
                        src={getDishImage(item.dishName, cart.restaurant?.cuisine)}
                        alt={item.dishName}
                        loading="lazy"
                        decoding="async"
                        className="h-16 w-24 shrink-0 rounded-xl object-cover"
                      />
                      <div>
                        <h2 className="text-base font-bold text-[#1F1915]">{item.dishName}</h2>
                        <p className="mt-0.5 text-sm text-[#5C524B] tabular-nums">
                          ₹{item.unitPriceInr} each · Prep {item.prepMinutes} min
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void removeItem(item.dishId)}
                      aria-label={`Remove ${item.dishName}`}
                      className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg text-[#73675E] hover:bg-[#FEF2F2] hover:text-[#B42318]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <AllergenMetadataChips
                    allergens={item.allergens}
                    ingredientsAvailable={item.ingredientsAvailable}
                    allergenMetadataStatus={item.allergenMetadataStatus}
                  />

                  <div className="mt-4 flex items-center justify-between border-t border-[#F4EDE5] pt-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void updateQuantity(item.dishId, item.quantity - 1)}
                        aria-label={`Decrease ${item.dishName} quantity`}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[#D4C7BA] hover:bg-[#F7F1EA]"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span className="min-w-8 text-center font-bold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => void updateQuantity(item.dishId, item.quantity + 1)}
                        aria-label={`Increase ${item.dishName} quantity`}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[#D4C7BA] hover:bg-[#F7F1EA]"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    <span className="text-base font-extrabold tabular-nums">
                      ₹{item.lineTotalInr}
                    </span>
                  </div>
                </li>
              ))}
            </ul>

            <AllergenSafetyBanner customText={cart.allergenDisclaimer} />
          </div>

          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-3xl border border-[#E8DFD5] bg-white p-6 shadow-xs">
              <h2 className="text-lg font-bold">Order Summary</h2>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#5C524B]">Subtotal</dt>
                  <dd className="font-semibold tabular-nums">₹{cart.quote.subtotalInr}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#5C524B]">Delivery &amp; packaging</dt>
                  <dd className="font-semibold tabular-nums">₹{cart.quote.deliveryFeeInr}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#5C524B]">Tax</dt>
                  <dd className="font-semibold tabular-nums">₹{cart.quote.taxInr}</dd>
                </div>
                <div className="flex justify-between border-t border-[#E8DFD5] pt-3 text-base font-extrabold">
                  <dt>Estimated Total</dt>
                  <dd className="tabular-nums text-[#C8431F]">₹{cart.quote.totalInr}</dd>
                </div>
              </dl>

              {user?.budgetLimitInr !== null && user?.budgetLimitInr !== undefined && (
                <div
                  className={`mt-4 flex items-center gap-2 rounded-xl p-3 text-xs font-semibold ${
                    cart.quote.totalInr > user.budgetLimitInr
                      ? 'bg-[#FEF2F2] text-[#B42318]'
                      : 'bg-[#ECFDF3] text-[#1D6A46]'
                  }`}
                >
                  <IndianRupee className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Profile budget ceiling: ₹{user.budgetLimitInr}{' '}
                    {cart.quote.totalInr > user.budgetLimitInr ? '(Exceeded)' : '(Within budget)'}
                  </span>
                </div>
              )}

              <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#FAF6F1] p-3 text-xs text-[#5C524B]">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C8431F]" aria-hidden="true" />
                <span>{cart.quote.etaNote}</span>
              </div>

              <Link
                to="/checkout"
                className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#C8431F] px-5 py-3 text-sm font-bold text-white hover:bg-[#A63314]"
              >
                Proceed to Checkout Preview
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
