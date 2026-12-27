import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../state/CartContext.js';
import { AllergenMetadataChips } from './SafetyBadges.js';
import { getDishImage } from '../lib/foodImages.js';

export function CartDrawer() {
  const { cart, drawerOpen, closeDrawer, updateQuantity, removeItem, abandonCart } = useCart();
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (drawerOpen && !dialog.open) {
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    } else if (!drawerOpen && dialog.open) {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }
  }, [drawerOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cart-drawer-title"
      className="fixed inset-y-0 right-0 ml-auto h-full max-h-full w-full max-w-md border-l border-[#E8DFD5] bg-[#FDFBF7] p-0 text-[#1F1915] shadow-2xl"
      onCancel={(e) => {
        e.preventDefault();
        closeDrawer();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          closeDrawer();
        }
      }}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-[#E8DFD5] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#C8431F]" aria-hidden="true" />
            <h1 id="cart-drawer-title" className="text-lg font-bold">
              Your Cart
            </h1>
          </div>
          <button
            type="button"
            autoFocus
            onClick={closeDrawer}
            aria-label="Close cart drawer"
            className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl border border-[#E8DFD5] text-[#5C524B] hover:bg-[#F7F1EA]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {!cart || cart.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <ShoppingBag className="h-12 w-12 text-[#C8B9AA]" aria-hidden="true" />
              <p className="mt-4 text-base font-semibold text-[#1F1915]">Your cart is empty</p>
              <p className="mt-1 text-sm text-[#5C524B]">
                Browse restaurants or ask Genie AI for safe, budget-checked recommendations.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  to="/restaurants"
                  onClick={closeDrawer}
                  className="inline-flex min-h-12 items-center rounded-xl bg-[#C8431F] px-4 py-2 text-sm font-semibold text-white hover:bg-[#A63314]"
                >
                  Browse Restaurants
                </Link>
                <Link
                  to="/genie"
                  onClick={closeDrawer}
                  className="inline-flex min-h-12 items-center rounded-xl border border-[#D4C7BA] bg-white px-4 py-2 text-sm font-semibold text-[#1F1915] hover:bg-[#F7F1EA]"
                >
                  Ask Genie AI
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.restaurant && (
                <div className="rounded-xl border border-[#E8DFD5] bg-white p-3.5">
                  <p className="text-xs font-semibold tracking-wide text-[#73675E] uppercase">
                    Ordering from
                  </p>
                  <p className="mt-0.5 text-base font-bold text-[#1F1915]">{cart.restaurant.name}</p>
                  <p className="text-xs text-[#5C524B]">
                    {cart.restaurant.cuisine} · {cart.restaurant.city}
                  </p>
                </div>
              )}

              <ul className="space-y-3">
                {cart.items.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-xl border border-[#E8DFD5] bg-white p-4 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <img
                          src={getDishImage(item.dishName, cart.restaurant?.cuisine)}
                          alt={item.dishName}
                          loading="lazy"
                          decoding="async"
                          className="h-12 w-14 shrink-0 rounded-lg object-cover"
                        />
                        <div>
                          <p className="font-semibold text-[#1F1915]">{item.dishName}</p>
                          <p className="mt-0.5 text-sm font-medium tabular-nums text-[#5C524B]">
                            ₹{item.unitPriceInr} each · Prep {item.prepMinutes} min
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void removeItem(item.dishId)}
                        aria-label={`Remove ${item.dishName} from cart`}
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

                    <div className="mt-3 flex items-center justify-between border-t border-[#F4EDE5] pt-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void updateQuantity(item.dishId, item.quantity - 1)}
                          aria-label={`Decrease quantity of ${item.dishName}`}
                          className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-[#D4C7BA] bg-white text-[#1F1915] hover:bg-[#F7F1EA]"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <span className="min-w-8 text-center text-sm font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => void updateQuantity(item.dishId, item.quantity + 1)}
                          aria-label={`Increase quantity of ${item.dishName}`}
                          className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-[#D4C7BA] bg-white text-[#1F1915] hover:bg-[#F7F1EA]"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <span className="font-bold tabular-nums text-[#1F1915]">
                        ₹{item.lineTotalInr}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="rounded-xl border border-[#E8DFD5] bg-white p-4 text-sm">
                <dl className="space-y-1.5">
                  <div className="flex justify-between">
                    <dt className="text-[#5C524B]">Items subtotal</dt>
                    <dd className="font-medium tabular-nums">₹{cart.quote.subtotalInr}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#5C524B]">
                      Delivery &amp; packaging {!cart.quote.feePolicyConfigured && '(unconfigured ₹0)'}
                    </dt>
                    <dd className="font-medium tabular-nums">₹{cart.quote.deliveryFeeInr}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#5C524B]">Tax</dt>
                    <dd className="font-medium tabular-nums">₹{cart.quote.taxInr}</dd>
                  </div>
                  <div className="flex justify-between border-t border-[#E8DFD5] pt-2 text-base font-bold">
                    <dt>Estimated Total</dt>
                    <dd className="tabular-nums text-[#C8431F]">₹{cart.quote.totalInr}</dd>
                  </div>
                </dl>
                <div className="mt-3 flex items-start gap-2 rounded-lg bg-[#FAF6F1] p-2.5 text-xs text-[#5C524B]">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C8431F]" aria-hidden="true" />
                  <span>{cart.quote.etaNote}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {cart && cart.items.length > 0 && (
          <div className="border-t border-[#E8DFD5] bg-white p-4">
            <div className="flex flex-col gap-2">
              <Link
                to="/checkout"
                onClick={closeDrawer}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#C8431F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#A63314]"
              >
                Review Checkout · ₹{cart.quote.totalInr}
              </Link>
              <div className="flex gap-2">
                <Link
                  to="/cart"
                  onClick={closeDrawer}
                  className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl border border-[#D4C7BA] px-4 py-2 text-sm font-semibold text-[#1F1915] hover:bg-[#F7F1EA]"
                >
                  Full Cart View
                </Link>
                <button
                  type="button"
                  onClick={() => void abandonCart()}
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#FECACA] px-4 py-2 text-sm font-semibold text-[#B42318] hover:bg-[#FEF2F2]"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
