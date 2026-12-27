import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import type { OrderDto } from '@twiggy/shared';
import { api } from '../api/client.js';
import { usePageTitle } from '../components/Layout.js';
import { getDishImage, HERO_FEAST_IMAGE } from '../lib/foodImages.js';

export function OrderHistoryPage() {
  usePageTitle('Order History');
  const [orders, setOrders] = useState<OrderDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .listOrders(30, 0)
      .then((res) => {
        if (!cancelled) setOrders(res.orders);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Unable to load orders.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 id="main-heading" tabIndex={-1} className="text-3xl font-extrabold text-[#1F1915]">
          Order History
        </h1>
        <p className="mt-1 text-sm text-[#5C524B]">
          Only orders belonging to your authenticated account are accessible.
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#B42318]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-28 animate-pulse rounded-2xl bg-[#F4EDE5]" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="overflow-hidden rounded-3xl border border-[#E8DFD5] bg-white shadow-xs">
          <div className="grid items-center md:grid-cols-12">
            <div className="relative h-56 bg-[#F4EDE5] md:col-span-5 md:h-full">
              <img
                src={HERO_FEAST_IMAGE}
                alt="Freshly cooked Indian dishes ready for your first order"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-10 text-center md:col-span-7 md:text-left">
              <Package className="mx-auto h-10 w-10 text-[#C8431F] md:mx-0" aria-hidden="true" />
              <h2 className="mt-4 text-xl font-bold">No orders placed yet</h2>
              <p className="mt-1 text-sm text-[#5C524B]">
                Explore dishes or start a conversation with Twiggy Genie to place your first order.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3 md:justify-start">
                <Link
                  to="/restaurants"
                  className="inline-flex min-h-11 items-center rounded-xl bg-[#C8431F] px-5 py-2 text-sm font-bold text-white"
                >
                  Discover Restaurants
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {orders.map((order) => (
            <li
              key={order.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E8DFD5] bg-white p-5 shadow-xs"
            >
              <div className="flex items-center gap-3.5">
                <img
                  src={getDishImage(order.items[0]?.dishNameSnapshot ?? '', null)}
                  alt={order.items[0]?.dishNameSnapshot ?? order.restaurantName ?? 'Order dishes'}
                  loading="lazy"
                  decoding="async"
                  className="h-16 w-20 shrink-0 rounded-xl object-cover"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#FCECE6] px-2.5 py-0.5 text-xs font-bold text-[#9E2F12]">
                      {order.status}
                    </span>
                    <span className="text-xs text-[#73675E]">
                      {new Date(order.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <h2 className="mt-1 text-lg font-bold text-[#1F1915]">
                    {order.restaurantName ?? order.restaurantId}
                  </h2>
                  <p className="text-xs text-[#5C524B]">
                    {order.items.map((i) => `${i.quantity}× ${i.dishNameSnapshot}`).join(', ')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-lg font-extrabold tabular-nums">₹{order.totalInr}</span>
                <Link
                  to={`/orders/${order.id}`}
                  className="inline-flex min-h-11 items-center rounded-xl border border-[#D4C7BA] px-4 py-2 text-sm font-bold hover:bg-[#F7F1EA]"
                >
                  Track / Details
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
