import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, PackageCheck } from 'lucide-react';
import type { OrderDto } from '@twiggy/shared';
import { api } from '../api/client.js';
import { usePageTitle } from '../components/Layout.js';
import { AllergenSafetyBanner, DietBadge } from '../components/SafetyBadges.js';
import { getDishImage } from '../lib/foodImages.js';

export function OrderConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const initialOrder = (location.state as { order?: OrderDto } | null)?.order ?? null;

  const [order, setOrder] = useState<OrderDto | null>(initialOrder);
  const [loading, setLoading] = useState(!initialOrder);
  const [error, setError] = useState<string | null>(null);

  usePageTitle('Order Confirmed');

  useEffect(() => {
    if (order || !id) return;
    let cancelled = false;
    api
      .getOrder(id)
      .then((res) => {
        if (!cancelled) setOrder(res.order);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Unable to load order.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, order]);

  if (loading) {
    return <div className="h-64 animate-pulse rounded-3xl bg-[#F4EDE5]" aria-busy="true" />;
  }

  if (error || !order) {
    return (
      <div role="alert" className="mx-auto max-w-lg rounded-3xl border border-[#FECACA] bg-[#FEF2F2] p-8 text-center">
        <h1 id="main-heading" tabIndex={-1} className="text-xl font-bold text-[#B42318]">
          {error ?? 'Order not found'}
        </h1>
        <Link to="/orders" className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#C8431F] px-5 py-2 text-sm font-bold text-white">
          View Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="overflow-hidden rounded-3xl border border-[#B6E2C8] bg-[#ECFDF3] text-[#1D6A46]">
        <div className="grid items-center lg:grid-cols-12">
          <div className="p-6 sm:p-8 lg:col-span-8">
            <div className="flex items-start gap-4">
              <CheckCircle2 className="h-9 w-9 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold tracking-wider uppercase">Order Placed Safely</p>
                <h1 id="main-heading" tabIndex={-1} className="mt-1 text-3xl font-extrabold text-[#1F1915]">
                  Thank you! Order confirmed
                </h1>
                <p className="mt-1 text-sm text-[#1D6A46]">
                  Order ID: <code className="font-bold">{order.id}</code> · Restaurant:{' '}
                  <strong>{order.restaurantName ?? order.restaurantId}</strong>
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to={`/orders/${order.id}`}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#1D6A46] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#155235]"
              >
                <PackageCheck className="h-4 w-4" aria-hidden="true" />
                Track Live Order Status
              </Link>
              <Link
                to="/orders"
                className="inline-flex min-h-12 items-center rounded-xl border border-[#B6E2C8] bg-white px-5 py-2.5 text-sm font-bold text-[#1D6A46]"
              >
                All Orders
              </Link>
            </div>
          </div>
          <div className="relative hidden h-full min-h-48 lg:col-span-4 lg:block">
            <img
              src={getDishImage(order.items[0]?.dishNameSnapshot ?? '', null)}
              alt={`Confirmed dishes from ${order.restaurantName ?? order.restaurantId}`}
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      <section className="rounded-3xl border border-[#E8DFD5] bg-white p-6 shadow-xs sm:p-8">
        <h2 className="text-lg font-bold">Order Snapshot Receipt</h2>
        <p className="mt-1 text-sm text-[#5C524B]">Delivering to: {order.deliveryAddress}</p>

        <div className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#FAF6F1] px-3.5 py-2 text-xs font-semibold text-[#5C524B]">
          <Clock className="h-4 w-4 text-[#C8431F]" aria-hidden="true" />
          <span>
            Kitchen prep max {order.prepMinutesMax} min ·{' '}
            {order.estimatedEtaMinutes !== null
              ? `Estimated delivery ETA ~${order.estimatedEtaMinutes} min`
              : 'Delivery ETA unavailable (travel model or coordinates unset)'}
          </span>
        </div>

        <ul className="mt-5 divide-y divide-[#F4EDE5]">
          {order.items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
              <div className="flex items-center gap-3.5">
                <img
                  src={getDishImage(item.dishNameSnapshot, null)}
                  alt={item.dishNameSnapshot}
                  loading="lazy"
                  decoding="async"
                  className="h-12 w-16 shrink-0 rounded-xl object-cover"
                />
                <div>
                  <p className="font-bold text-[#1F1915]">
                    {item.quantity} × {item.dishNameSnapshot}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    <DietBadge
                      vegType={item.vegTypeSnapshot}
                      jainFriendly={item.jainFriendlySnapshot}
                    />
                    <span className="text-xs text-[#73675E]">
                      Snapshot unit price ₹{item.unitPriceInr}
                    </span>
                  </div>
                </div>
              </div>
              <span className="font-bold tabular-nums">₹{item.lineTotalInr}</span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-1.5 border-t border-[#E8DFD5] pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-[#5C524B]">Subtotal</dt>
            <dd className="tabular-nums">₹{order.subtotalInr}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[#5C524B]">Delivery &amp; packaging</dt>
            <dd className="tabular-nums">₹{order.deliveryFeeInr}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[#5C524B]">Tax</dt>
            <dd className="tabular-nums">₹{order.taxInr}</dd>
          </div>
          <div className="flex justify-between border-t border-[#E8DFD5] pt-2 text-base font-extrabold">
            <dt>Total Paid</dt>
            <dd className="tabular-nums text-[#C8431F]">₹{order.totalInr}</dd>
          </div>
        </dl>
      </section>

      <AllergenSafetyBanner customText={order.allergenDisclaimer} />
    </div>
  );
}
