import { Link } from 'react-router-dom';
import {
  ChefHat,
  Clock,
  IndianRupee,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { CITIES } from '@twiggy/shared';
import { usePageTitle } from '../components/Layout.js';
import { useAuth } from '../state/AuthContext.js';

export function LandingPage() {
  usePageTitle('AI Food Delivery & Culinary Concierge');
  const { user } = useAuth();

  return (
    <div className="space-y-14 pb-8">
      <section className="relative overflow-hidden rounded-3xl border border-[#E8DFD5] bg-gradient-to-br from-[#FFF9F4] via-[#FFFFFF] to-[#FCEEE5] px-6 py-12 shadow-xs sm:px-12 sm:py-16">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#F5CBB9] bg-[#FFF2EC] px-3.5 py-1 text-xs font-bold tracking-wide text-[#9E2F12] uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Powered by Verified MCP Commerce Tools
            </div>
            <h1
              id="main-heading"
              tabIndex={-1}
              className="mt-4 text-4xl leading-tight font-extrabold tracking-tight text-[#1F1915] sm:text-5xl"
            >
              Order smarter with an AI concierge that{' '}
              <span className="text-[#C8431F]">never guesses</span> on allergies or budgets.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#5C524B] sm:text-lg">
              Explore 120 curated restaurants and 3,000 dishes across 6 Indian cities. Chat naturally
              in English or Tamil with Twiggy Genie, verify partial allergen disclosures transparently,
              lock hard budgets, and confirm every order with cryptographic two-phase checkout.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/genie"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#C8431F] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#A63314]"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Chat with Genie AI
              </Link>
              <Link
                to="/restaurants"
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#D4C7BA] bg-white px-6 py-3 text-sm font-bold text-[#1F1915] hover:bg-[#F7F1EA]"
              >
                <Utensils className="h-4 w-4 text-[#C8431F]" aria-hidden="true" />
                Explore 120 Kitchens
              </Link>
              {!user && (
                <Link
                  to="/register"
                  className="inline-flex min-h-12 items-center rounded-xl px-4 py-3 text-sm font-bold text-[#C8431F] hover:bg-[#FCECE6]"
                >
                  Create free account →
                </Link>
              )}
            </div>

            <div className="mt-8">
              <p className="text-xs font-bold tracking-wider text-[#73675E] uppercase">
                Browse directly by city
              </p>
              <ul className="mt-2.5 flex flex-wrap gap-2">
                {CITIES.map((city) => (
                  <li key={city}>
                    <Link
                      to={`/restaurants?city=${encodeURIComponent(city)}`}
                      className="inline-flex min-h-10 items-center rounded-full border border-[#E8DFD5] bg-white px-4 py-1.5 text-sm font-semibold text-[#1F1915] hover:border-[#C8431F] hover:text-[#C8431F]"
                    >
                      {city}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#E8DFD5] bg-white p-6 shadow-md">
              <div className="flex items-center justify-between border-b border-[#F4EDE5] pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FCECE6] text-[#C8431F]">
                    <ChefHat className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#1F1915]">Safety-First Architecture</p>
                    <p className="text-xs text-[#73675E]">Real Commerce API + Streamable HTTP MCP</p>
                  </div>
                </div>
              </div>
              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex items-start gap-3 rounded-xl bg-[#FAF6F1] p-3">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#9A5804]" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#1F1915]">Conservative Allergen Handling</p>
                    <p className="mt-0.5 text-xs text-[#5C524B]">
                      Tracks 7 dataset allergens and refuses unverified ingredients (`fish`, sesame)
                      instead of making false allergen-free promises.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3 rounded-xl bg-[#FAF6F1] p-3">
                  <IndianRupee className="mt-0.5 h-5 w-5 shrink-0 text-[#1D6A46]" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#1F1915]">Strict Budget &amp; Token Binding</p>
                    <p className="mt-0.5 text-xs text-[#5C524B]">
                      Server-issued confirmation tokens expire, lock to live cart totals, and reject
                      silent overages above your hard budget.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3 rounded-xl bg-[#FAF6F1] p-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#C8431F]" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#1F1915]">Prompt Injection Quarantine</p>
                    <p className="mt-0.5 text-xs text-[#5C524B]">
                      Merchant descriptions are sanitized and sandboxed so untrusted menu text can
                      never hijack addresses or place unauthorized orders.
                    </p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="features-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="features-heading" className="text-2xl font-bold text-[#1F1915]">
              Everything built for real ordering
            </h2>
            <p className="mt-1 text-sm text-[#5C524B]">
              Every view connects to live PostgreSQL/Commerce API validation with zero fabricated fields.
            </p>
          </div>
          <Link to="/search" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C8431F] hover:underline">
            <Search className="h-4 w-4" aria-hidden="true" />
            Filter dishes by spice, Jain &amp; prep time →
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-[#E8DFD5] bg-white p-6">
            <Clock className="h-6 w-6 text-[#C8431F]" aria-hidden="true" />
            <h3 className="mt-3 text-base font-bold">Honest Prep vs Delivery ETA</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5C524B]">
              Kitchen preparation time is always kept separate from travel ETA, reporting{' '}
              <code>ETA_UNAVAILABLE</code> whenever coordinates or travel models are unset.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E8DFD5] bg-white p-6">
            <Utensils className="h-6 w-6 text-[#1D6A46]" aria-hidden="true" />
            <h3 className="mt-3 text-base font-bold">Veg &amp; Jain Diet Guardrails</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5C524B]">
              Server-enforced dietary verification blocks incompatible dishes at add-to-cart and
              checkout, never relying solely on frontend filters.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E8DFD5] bg-white p-6">
            <Sparkles className="h-6 w-6 text-[#E68A1E]" aria-hidden="true" />
            <h3 className="mt-3 text-base font-bold">Live MCP Tool Visibility</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5C524B]">
              Watch Genie invoke real MCP tools over Streamable HTTP with transparent cart summaries
              and explicit order-confirmation controls.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
