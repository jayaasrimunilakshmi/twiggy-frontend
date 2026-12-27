import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, RefreshCw } from 'lucide-react';
import type { OrderDto, ProvisionalOrderStatus } from '@twiggy/shared';
import { api } from '../api/client.js';
import { usePageTitle } from '../components/Layout.js';
import { DietBadge } from '../components/SafetyBadges.js';
import { getDishImage } from '../lib/foodImages.js';

const STEPS: ReadonlyArray<{ status: ProvisionalOrderStatus; label: string }> = [
  { status: 'PLACED', label: 'Order Placed' },
  { status: 'CONFIRMED', label: 'Restaurant Confirmed' },
  { status: 'PREPARING', label: 'Kitchen Preparing' },
  { status: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { status: 'DELIVERED', label: 'Delivered' },
];

export function OrderTrackingPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  usePageTitle(order ? `Track Order ${order.status}` : 'Track Order');

  const fetchOrder = useCallback(async () => {
    if (!id) return;
    try {
      const res = await api.getOrder(id);
      setOrder(res.order);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load order.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void fetchOrder();
  }, [fetchOrder]);

  useEffect(() => {
    if (!order || order.status === 'DELIVERED' || order.status === 'CANCELLED') {
      return;
    }
    const timer = window.setInterval(() => {
      void fetchOrder();
    }, 8000);
    return () => window.clearInterval(timer);
  }, [order, fetchOrder]);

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
          Order History
        </Link>
      </div>
    );
  }

  const activeIdx = STEPS.findIndex((s) => s.status === order.status);

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/orders"
          className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[#5C524B] hover:text-[#C8431F]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Order History
        </Link>
        <button
          type="button"
          onClick={() => void fetchOrder()}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#D4C7BA] bg-white px-3.5 py-1.5 text-xs font-bold hover:bg-[#F7F1EA]"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Refresh status
        </button>
      </div>

      <section className="overflow-hidden rounded-3xl border border-[#E8DFD5] bg-white shadow-xs">
        <div className="relative h-40 w-full overflow-hidden bg-[#1F1915] sm:h-48">
          <img
            src={getDishImage(order.items[0]?.dishNameSnapshot ?? '', null)}
            alt={`Order from ${order.restaurantName ?? order.restaurantId}`}
            decoding="async"
            className="h-full w-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1F1915]/85 via-[#1F1915]/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-5 sm:p-7">
            <div>
              <span className="rounded-full bg-[#FCECE6] px-3 py-1 text-xs font-bold text-[#9E2F12]">
                {order.status} (Provisional lifecycle)
              </span>
              <h1 id="main-heading" tabIndex={-1} className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
                {order.restaurantName ?? order.restaurantId}
              </h1>
              <p className="mt-1 text-xs text-[#F4EDE5]">Order ID: {order.id}</p>
            </div>
            <div className="text-right text-white">
              <p className="text-xs font-semibold text-[#F4EDE5]">Total</p>
              <p className="text-2xl font-extrabold tabular-nums">₹{order.totalInr}</p>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5" aria-label="Order progress steps">
          {STEPS.map((step, index) => {
            const reached = order.status !== 'CANCELLED' && activeIdx >= index;
            const current = order.status === step.status;
            return (
              <li
                key={step.status}
                aria-current={current ? 'step' : undefined}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold ${
                  reached
                    ? 'border-[#B6E2C8] bg-[#ECFDF3] text-[#1D6A46]'
                    : 'border-[#E8DFD5] bg-[#FAF6F1] text-[#73675E]'
                }`}
              >
                <CheckCircle2
                  className={`h-5 w-5 shrink-0 ${reached ? 'text-[#1D6A46]' : 'text-[#C8B9AA]'}`}
                  aria-hidden="true"
                />
                <span>{step.label}</span>
              </li>
            );
          })}
        </ol>

        <div className="mt-5 flex items-center gap-2 rounded-xl bg-[#FAF6F1] p-3 text-xs text-[#5C524B]">
          <Clock className="h-4 w-4 text-[#C8431F]" aria-hidden="true" />
          <span>
            Kitchen prep max {order.prepMinutesMax} min ·{' '}
            {order.estimatedEtaMinutes !== null
              ? `ETA ~${order.estimatedEtaMinutes} min`
              : 'Delivery ETA unavailable'}
          </span>
        </div>

        <h2 className="mt-6 text-base font-bold">Itemized Price &amp; Safety Snapshots</h2>
        <ul className="mt-3 divide-y divide-[#F4EDE5] text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-3">
              <div className="flex items-center gap-3.5">
                <img
                  src={getDishImage(item.dishNameSnapshot, null)}
                  alt={item.dishNameSnapshot}
                  loading="lazy"
                  decoding="async"
                  className="h-12 w-16 shrink-0 rounded-xl object-cover"
                />
                <div>
                  <p className="font-semibold">
                    {item.quantity} × {item.dishNameSnapshot}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <DietBadge
                      vegType={item.vegTypeSnapshot}
                      jainFriendly={item.jainFriendlySnapshot}
                    />
                    <span className="text-xs text-[#73675E]">
                      {item.allergenMetadataStatusSnapshot}
                    </span>
                  </div>
                </div>
              </div>
              <span className="font-bold tabular-nums">₹{item.lineTotalInr}</span>
            </li>
          ))}
        </ul>
        </div>
      </section>
    </div>
  );
}
