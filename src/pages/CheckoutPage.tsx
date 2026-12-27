import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, Lock, ShieldAlert } from 'lucide-react';
import type { CheckoutPreviewOutput } from '@twiggy/shared';
import { api, ApiClientError } from '../api/client.js';
import { usePageTitle } from '../components/Layout.js';
import { AllergenSafetyBanner } from '../components/SafetyBadges.js';
import { getDishImage, getRestaurantImage } from '../lib/foodImages.js';
import { useAuth } from '../state/AuthContext.js';
import { useCart } from '../state/CartContext.js';

export function CheckoutPage() {
  usePageTitle('Checkout Preview & Confirmation');
  const { user } = useAuth();
  const { cart, refreshCart } = useCart();
  const navigate = useNavigate();

  const [deliveryAddress, setDeliveryAddress] = useState(user?.defaultAddress ?? '');
  const [deliveryLat, setDeliveryLat] = useState(
    user?.defaultLat !== null && user?.defaultLat !== undefined ? String(user.defaultLat) : '',
  );
  const [deliveryLng, setDeliveryLng] = useState(
    user?.defaultLng !== null && user?.defaultLng !== undefined ? String(user.defaultLng) : '',
  );
  const [hardBudgetInr, setHardBudgetInr] = useState(
    user?.budgetLimitInr !== null && user?.budgetLimitInr !== undefined
      ? String(user.budgetLimitInr)
      : '',
  );

  const [preview, setPreview] = useState<CheckoutPreviewOutput | null>(null);
  const [highValueChecked, setHighValueChecked] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generatePreview(forceHighValueReconfirm = false): Promise<CheckoutPreviewOutput | null> {
    setError(null);
    setLoadingPreview(true);
    const latNum = deliveryLat.trim() ? Number(deliveryLat.trim()) : undefined;
    const lngNum = deliveryLng.trim() ? Number(deliveryLng.trim()) : undefined;
    const budgetNum = hardBudgetInr.trim() ? Number(hardBudgetInr.trim()) : undefined;

    if ((latNum !== undefined) !== (lngNum !== undefined)) {
      setError('Provide both delivery latitude and longitude, or leave both blank.');
      setLoadingPreview(false);
      return null;
    }

    try {
      const nextPreview = await api.previewCheckout({
        delivery_address: deliveryAddress.trim(),
        ...(latNum !== undefined && lngNum !== undefined
          ? { delivery_lat: latNum, delivery_lng: lngNum }
          : {}),
        ...(budgetNum !== undefined && Number.isInteger(budgetNum) && budgetNum > 0
          ? { hard_budget_inr: budgetNum }
          : {}),
        ...(forceHighValueReconfirm ? { high_value_reconfirmed: true } : {}),
      });
      setPreview(nextPreview);
      setIdempotencyKey(crypto.randomUUID());
      return nextPreview;
    } catch (err) {
      setPreview(null);
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to generate checkout preview.',
      );
      return null;
    } finally {
      setLoadingPreview(false);
    }
  }

  async function handlePreviewSubmit(e: FormEvent) {
    e.preventDefault();
    setHighValueChecked(false);
    await generatePreview(false);
  }

  async function handleConfirmOrder() {
    if (!preview) return;
    setError(null);
    setConfirming(true);

    try {
      let activePreview = preview;
      if (preview.requiresHighValueReconfirmation) {
        if (!highValueChecked) {
          setError(
            `Orders exceeding ₹${preview.highValueThresholdInr} require checking the explicit high-value reconfirmation box before placing.`,
          );
          setConfirming(false);
          return;
        }
        const refreshed = await generatePreview(true);
        if (!refreshed) {
          setConfirming(false);
          return;
        }
        activePreview = refreshed;
      }

      const budgetNum = hardBudgetInr.trim() ? Number(hardBudgetInr.trim()) : undefined;
      const result = await api.confirmOrder({
        confirmation_token: activePreview.confirmationToken,
        idempotency_key: idempotencyKey,
        ...(budgetNum !== undefined && Number.isInteger(budgetNum) && budgetNum > 0
          ? { hard_budget_inr: budgetNum }
          : {}),
      });

      await refreshCart();
      navigate(`/orders/${result.order.id}/confirmed`, {
        replace: true,
        state: { order: result.order },
      });
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : 'Order confirmation failed.',
      );
      setPreview(null);
    } finally {
      setConfirming(false);
    }
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-[#E8DFD5] bg-white p-10 text-center">
        <h1 id="main-heading" tabIndex={-1} className="text-2xl font-extrabold">
          Nothing to check out
        </h1>
        <p className="mt-2 text-sm text-[#5C524B]">
          Your active cart is empty. Select dishes before requesting a checkout quote.
        </p>
        <Link
          to="/restaurants"
          className="mt-6 inline-flex min-h-12 items-center rounded-xl bg-[#C8431F] px-5 py-2.5 text-sm font-bold text-white"
        >
          Browse Restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="relative overflow-hidden rounded-3xl border border-[#E8DFD5] bg-[#1F1915]">
        <img
          src={getRestaurantImage(cart.restaurant?.id, cart.restaurant?.cuisine)}
          alt={`${cart.restaurant?.name ?? 'Restaurant'} checkout banner`}
          decoding="async"
          className="h-32 w-full object-cover opacity-75 sm:h-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1F1915]/88 via-[#1F1915]/60 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-8">
          <h1 id="main-heading" tabIndex={-1} className="text-2xl font-extrabold text-white sm:text-3xl">
            Two-Phase Checkout Preview
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#F4EDE5]">
            Orders require an authoritative server quote and expiring single-use confirmation token bound to your cart and budget.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm font-medium text-[#B42318]"
        >
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={(e) => void handlePreviewSubmit(e)}
          className="space-y-5 rounded-3xl border border-[#E8DFD5] bg-white p-6 shadow-xs lg:col-span-6"
        >
          <h2 className="text-lg font-bold">Step 1 · Delivery Details &amp; Hard Budget</h2>

          <div>
            <label htmlFor="co-addr" className="block text-sm font-semibold text-[#1F1915]">
              Delivery address <span aria-hidden="true">*</span>
            </label>
            <textarea
              id="co-addr"
              required
              minLength={3}
              autoComplete="street-address"
              rows={2}
              value={deliveryAddress}
              onChange={(e) => {
                setDeliveryAddress(e.target.value);
                setPreview(null);
              }}
              placeholder="House/Flat no., street, landmark, city"
              className="mt-1.5 block w-full rounded-xl border border-[#D4C7BA] px-4 py-2.5"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="co-lat" className="block text-xs font-semibold text-[#5C524B]">
                Delivery latitude (optional)
              </label>
              <input
                id="co-lat"
                type="text"
                inputMode="decimal"
                value={deliveryLat}
                onChange={(e) => {
                  setDeliveryLat(e.target.value);
                  setPreview(null);
                }}
                placeholder="12.9719"
                className="mt-1 block min-h-11 w-full rounded-xl border border-[#D4C7BA] px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="co-lng" className="block text-xs font-semibold text-[#5C524B]">
                Delivery longitude (optional)
              </label>
              <input
                id="co-lng"
                type="text"
                inputMode="decimal"
                value={deliveryLng}
                onChange={(e) => {
                  setDeliveryLng(e.target.value);
                  setPreview(null);
                }}
                placeholder="77.6412"
                className="mt-1 block min-h-11 w-full rounded-xl border border-[#D4C7BA] px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="co-budget" className="block text-sm font-semibold text-[#1F1915]">
              Hard budget ceiling for this order (INR)
            </label>
            <p id="co-budget-hint" className="mt-0.5 text-xs text-[#5C524B]">
              Order preview and confirmation strictly fail if server total exceeds this limit.
            </p>
            <input
              id="co-budget"
              type="text"
              inputMode="numeric"
              pattern="\d*"
              aria-describedby="co-budget-hint"
              value={hardBudgetInr}
              onChange={(e) => {
                setHardBudgetInr(e.target.value);
                setPreview(null);
              }}
              placeholder="Optional budget cap (INR)"
              className="mt-1.5 block min-h-12 w-full rounded-xl border border-[#D4C7BA] px-4 py-2.5"
            />
          </div>

          <button
            type="submit"
            disabled={loadingPreview}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#1F1915] px-5 py-3 text-sm font-bold text-white hover:bg-[#3A302A] disabled:opacity-60"
          >
            {loadingPreview ? 'Validating Cart & Generating Quote...' : 'Generate Checkout Preview'}
          </button>
        </form>

        <section
          aria-labelledby="co-step2-title"
          className="space-y-4 rounded-3xl border border-[#E8DFD5] bg-white p-6 shadow-xs lg:col-span-6"
        >
          <h2 id="co-step2-title" className="text-lg font-bold">
            Step 2 · Authoritative Quote &amp; Explicit Confirm
          </h2>

          {!preview ? (
            <div className="rounded-2xl border border-dashed border-[#D4C7BA] bg-[#FAF6F1] p-6 text-sm text-[#5C524B]">
              Generate a preview quote on the left to lock your itemized total, delivery ETA status,
              and expiring confirmation token.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2 rounded-xl bg-[#ECFDF3] px-3.5 py-2.5 text-xs font-bold text-[#1D6A46]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Confirmation token issued (expires{' '}
                  {new Date(preview.confirmationExpiresAt).toLocaleTimeString()})
                </span>
              </div>

              <ul className="divide-y divide-[#F4EDE5] text-sm">
                {preview.items.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={getDishImage(item.dishName, preview.restaurant.cuisine)}
                        alt={item.dishName}
                        loading="lazy"
                        decoding="async"
                        className="h-11 w-14 shrink-0 rounded-lg object-cover"
                      />
                      <span>
                        {item.quantity} × {item.dishName}
                      </span>
                    </div>
                    <span className="font-semibold tabular-nums">₹{item.lineTotalInr}</span>
                  </li>
                ))}
              </ul>

              <dl className="space-y-1.5 border-t border-[#E8DFD5] pt-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#5C524B]">Subtotal</dt>
                  <dd className="tabular-nums">₹{preview.quote.subtotalInr}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#5C524B]">Delivery &amp; packaging</dt>
                  <dd className="tabular-nums">₹{preview.quote.deliveryFeeInr}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#5C524B]">Tax</dt>
                  <dd className="tabular-nums">₹{preview.quote.taxInr}</dd>
                </div>
                <div className="flex justify-between border-t border-[#E8DFD5] pt-2 text-base font-extrabold">
                  <dt>Authoritative Total</dt>
                  <dd className="tabular-nums text-[#C8431F]">₹{preview.quote.totalInr}</dd>
                </div>
              </dl>

              <div className="flex items-start gap-2 rounded-xl bg-[#FAF6F1] p-3 text-xs text-[#5C524B]">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C8431F]" aria-hidden="true" />
                <span>{preview.quote.etaNote}</span>
              </div>

              {preview.requiresHighValueReconfirmation && (
                <div className="rounded-xl border border-[#F6D48B] bg-[#FEF8EA] p-4 text-sm text-[#6B4206]">
                  <p className="font-bold">
                    High-Value Order Confirmation Required (&gt; ₹{preview.highValueThresholdInr})
                  </p>
                  <label
                    htmlFor="co-highvalue"
                    className="mt-2 inline-flex cursor-pointer items-start gap-2 text-xs font-semibold"
                  >
                    <input
                      id="co-highvalue"
                      type="checkbox"
                      checked={highValueChecked}
                      onChange={(e) => setHighValueChecked(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#C8431F]"
                    />
                    <span>
                      I explicitly confirm placing this high-value order totaling ₹{preview.quote.totalInr}.
                    </span>
                  </label>
                </div>
              )}

              <button
                type="button"
                disabled={confirming || (preview.requiresHighValueReconfirmation && !highValueChecked)}
                onClick={() => void handleConfirmOrder()}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#C8431F] px-5 py-3 text-sm font-bold text-white hover:bg-[#A63314] disabled:cursor-not-allowed disabled:bg-[#D4C7BA]"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                {confirming ? 'Placing Order...' : `Confirm & Place Order · ₹${preview.quote.totalInr}`}
              </button>
            </div>
          )}

          <AllergenSafetyBanner />
        </section>
      </div>
    </div>
  );
}
