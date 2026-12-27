import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Utensils,
} from 'lucide-react';
import { CITIES, type City, type DishDto, type RestaurantDto } from '@twiggy/shared';
import { api } from '../api/client.js';
import { CinematicVideo } from '../components/CinematicVideo.js';
import { GenieShowcasePanel } from '../components/GenieShowcasePanel.js';
import { usePageTitle } from '../components/Layout.js';
import { ScrollPlatingShowcase } from '../components/ScrollPlatingShowcase.js';
import { ScrollReveal } from '../components/ScrollReveal.js';
import { getDishImage, getRestaurantImage } from '../lib/foodImages.js';
import { useCart } from '../state/CartContext.js';

type DishWithRestaurant = DishDto & { restaurant: RestaurantDto };

const ORDER_JOURNEY = [
  {
    step: '01',
    title: 'Discover restaurants',
    description: 'Browse verified kitchens across 6 Indian cities with live open/closed status and cuisines.',
    to: '/restaurants',
    cta: 'Open Discover',
    icon: Compass,
  },
  {
    step: '02',
    title: 'Explore menus',
    description: 'Inspect dish pricing, spice levels, vegetarian/Jain tags, and partial allergen disclosures.',
    to: '/search',
    cta: 'Browse Dishes',
    icon: Search,
  },
  {
    step: '03',
    title: 'Ask Genie for recommendations',
    description: 'Chat in English, Tamil, Tanglish, Hindi, or Hinglish powered by real MCP commerce tools.',
    to: '/genie',
    cta: 'Meet Your Genie',
    icon: Sparkles,
  },
  {
    step: '04',
    title: 'Add dishes to cart',
    description: 'Every cart addition enforces single-restaurant integrity, dietary rules, and kitchen status.',
    to: '/cart',
    cta: 'View Cart',
    icon: ShoppingBag,
  },
  {
    step: '05',
    title: 'Review the order',
    description: 'Generate an authoritative server quote with expiring token binding and hard budget checks.',
    to: '/checkout',
    cta: 'Checkout Preview',
    icon: ShieldCheck,
  },
  {
    step: '06',
    title: 'Confirm the order',
    description: 'No order is ever placed without explicit user confirmation and idempotency protection.',
    to: '/orders',
    cta: 'Track Orders',
    icon: Lock,
  },
] as const;

export function LandingPage() {
  usePageTitle('Your Cravings. Your Genie.');
  const { cart } = useCart();

  const [selectedCity, setSelectedCity] = useState<City | ''>('');
  const [restaurants, setRestaurants] = useState<RestaurantDto[]>([]);
  const [restLoading, setRestLoading] = useState(true);
  const [restError, setRestError] = useState<string | null>(null);

  const [featuredDishes, setFeaturedDishes] = useState<DishWithRestaurant[]>([]);
  const [dishLoading, setDishLoading] = useState(true);
  const [dishError, setDishError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setRestLoading(true);
    setRestError(null);
    api
      .searchRestaurants({
        ...(selectedCity ? { city: selectedCity } : {}),
        limit: 8,
        offset: 0,
      })
      .then((res) => {
        if (!cancelled) setRestaurants(res.restaurants);
      })
      .catch((err) => {
        if (!cancelled) {
          setRestError(err instanceof Error ? err.message : 'Unable to load restaurants.');
        }
      })
      .finally(() => {
        if (!cancelled) setRestLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedCity]);

  useEffect(() => {
    let cancelled = false;
    setDishLoading(true);
    setDishError(null);
    api
      .searchDishes({ openOnly: true, limit: 6, offset: 0 })
      .then((res) => {
        if (!cancelled) setFeaturedDishes(res.dishes);
      })
      .catch((err) => {
        if (!cancelled) {
          setDishError(err instanceof Error ? err.message : 'Unable to load dishes.');
        }
      })
      .finally(() => {
        if (!cancelled) setDishLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const cartItemCount = cart?.items.reduce((sum, i) => sum + i.quantity, 0) ?? 0;

  return (
    <div className="bg-[#0F0E0D] text-[#F6F2EC]">
      {/* SECTION 1 — HERO: THE WORLD OF FOOD */}
      <section className="relative flex min-h-[calc(100svh-4.5rem)] w-full items-end overflow-hidden bg-[#0F0E0D]">
        <CinematicVideo
          src="/assets/videos/video-1-food-world.mp4"
          expectedFilename="video-1-food-world.mp4"
          poster="/images/hero-feast.jpg"
          alt="Cinematic Indian feast featuring saffron biryani, crispy masala dosa, paneer curry, and fresh herbs"
          lazy={false}
          priority
          parallaxStrength={36}
          overlayClassName="bg-gradient-to-t from-[#0F0E0D] via-[#0F0E0D]/55 to-[#0F0E0D]/40"
          className="absolute inset-0 h-full w-full"
        />

        <div className="relative z-10 w-full px-4 pt-24 pb-14 sm:px-8 sm:pb-20 lg:px-14">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#F4B942]/35 bg-[#0F0E0D]/65 px-4 py-1.5 text-xs font-bold tracking-widest text-[#F4B942] uppercase backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              AI-Powered Indian Food Discovery
            </div>

            <h1
              id="main-heading"
              tabIndex={-1}
              className="font-editorial text-5xl leading-[1.03] font-bold tracking-tight text-[#F6F2EC] sm:text-6xl lg:text-7xl"
            >
              Your Cravings.{' '}
              <span className="text-[#F4B942]">Your Genie.</span>
            </h1>

            <p className="max-w-xl text-lg leading-relaxed text-[#E3DBD0] sm:text-xl">
              Discover amazing food. Find your favourites. Let AI make every choice easier.
            </p>

            <p className="max-w-xl text-sm leading-relaxed text-[#B9AFA3]">
              Twiggy Genie brings food discovery and intelligent recommendations together — uniting
              verified restaurant menus with Groq-powered conversational guidance and safe
              two-phase ordering.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/genie"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#F4B942] px-7 py-3 text-sm font-bold text-[#141210] shadow-lg transition-colors hover:bg-[#F7C965]"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Meet Your Genie
              </Link>
              <Link
                to="/restaurants"
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 bg-[#0F0E0D]/55 px-7 py-3 text-sm font-semibold text-[#F6F2EC] backdrop-blur-md transition-colors hover:border-[#F4B942] hover:text-[#F4B942]"
              >
                Explore Restaurants
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-5 text-xs text-[#CFC5B8]">
            <div className="flex flex-wrap items-center gap-6">
              <span>
                <strong className="text-[#F6F2EC]">120</strong> verified kitchens
              </span>
              <span>
                <strong className="text-[#F6F2EC]">3,000</strong> menu items
              </span>
              <span>
                <strong className="text-[#34D399]">Live MCP</strong> ordering tools
              </span>
            </div>
            <a
              href="#food-experience"
              className="inline-flex items-center gap-1.5 font-semibold text-[#F4B942] hover:underline"
            >
              Scroll to explore
              <ArrowDown className="h-3.5 w-3.5 animate-bounce" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 2 — THE FOOD EXPERIENCE */}
      <section id="food-experience" className="w-full bg-[#0F0E0D] pt-16 sm:pt-24">
        <div className="relative overflow-hidden">
          <CinematicVideo
            src="/assets/videos/video-2-perfect-dish.mp4"
            expectedFilename="video-2-perfect-dish.mp4"
            poster="/images/cuisine-south-indian.jpg"
            alt="Crispy golden masala dosa served warm on a banana leaf"
            lazy
            parallaxStrength={28}
            overlayClassName="bg-gradient-to-r from-[#0F0E0D]/92 via-[#0F0E0D]/62 to-[#0F0E0D]/25"
            className="min-h-[28rem] w-full sm:min-h-[34rem]"
          />
          <div className="absolute inset-0 z-10 flex items-center px-4 sm:px-8 lg:px-14">
            <ScrollReveal className="max-w-2xl space-y-5">
              <p className="text-xs font-bold tracking-[0.22em] text-[#34D399] uppercase">
                02 · The Food Experience
              </p>
              <h2 className="font-editorial text-4xl leading-tight font-bold text-[#F6F2EC] sm:text-5xl">
                Every Craving <span className="text-[#F4B942]">Has a Story.</span>
              </h2>
              <p className="max-w-xl text-base leading-relaxed text-[#E3DBD0] sm:text-lg">
                From crispy dosas to your favourite comfort food, discover dishes worth coming back
                for.
              </p>
              <Link
                to="/search"
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#F4B942]/50 bg-[#F4B942]/12 px-6 py-2.5 text-sm font-bold text-[#F4B942] backdrop-blur-md hover:bg-[#F4B942] hover:text-[#141210]"
              >
                <Utensils className="h-4 w-4" aria-hidden="true" />
                Explore Dishes
              </Link>
            </ScrollReveal>
          </div>
        </div>

        {/* Real dish showcase from live API */}
        <div className="px-4 py-14 sm:px-8 lg:px-14">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-widest text-[#F4B942] uppercase">
                Live From The Menu API
              </p>
              <h3 className="font-editorial mt-1 text-2xl font-bold text-[#F6F2EC] sm:text-3xl">
                Dishes currently available to browse
              </h3>
            </div>
            <Link
              to="/search"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F4B942] hover:underline"
            >
              Filter all dishes
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {dishError && (
            <div role="alert" className="rounded-2xl border border-red-400/35 bg-red-500/10 p-4 text-sm text-red-200">
              {dishError}
            </div>
          )}

          {dishLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-60 animate-pulse rounded-2xl bg-white/5" />
              ))}
            </div>
          ) : (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {featuredDishes.map((dish, idx) => (
                <li key={dish.id}>
                  <ScrollReveal delayMs={idx * 45}>
                    <Link
                      to={`/dishes/${dish.id}`}
                      className="group block overflow-hidden rounded-2xl border border-white/10 bg-[#171513] transition-colors hover:border-[#F4B942]/50"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-[#221E1A]">
                        <img
                          src={getDishImage(dish.name, dish.restaurant.cuisine)}
                          alt={dish.name}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="absolute right-2.5 bottom-2.5 rounded-full bg-[#0F0E0D]/85 px-2.5 py-0.5 text-xs font-bold tabular-nums text-[#F4B942] backdrop-blur-xs">
                          ₹{dish.price}
                        </span>
                      </div>
                      <div className="p-3.5">
                        <p className="truncate text-sm font-bold text-[#F6F2EC]">{dish.name}</p>
                        <p className="mt-0.5 truncate text-xs text-[#A99E91]">
                          {dish.restaurant.name}
                        </p>
                        <div className="mt-2 flex items-center justify-between text-[11px] text-[#CFC5B8]">
                          <span className={dish.vegType === 'veg' ? 'text-[#34D399]' : 'text-[#F4B942]'}>
                            {dish.vegType === 'veg'
                              ? dish.jainFriendly
                                ? 'Veg · Jain'
                                : 'Veg'
                              : dish.vegType === 'egg'
                                ? 'Egg'
                                : 'Non-veg'}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {dish.prepMinutes}m prep
                          </span>
                        </div>
                      </div>
                    </Link>
                  </ScrollReveal>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Preserved 3D scroll plating moment re-themed in deep charcoal + warm gold */}
        <ScrollPlatingShowcase />
      </section>

      {/* SECTION 3 — MEET YOUR AI GENIE */}
      <section className="relative w-full overflow-hidden bg-[#12100E] py-20 sm:py-28">
        <CinematicVideo
          src="/assets/videos/video-3-meet-genie.mp4"
          expectedFilename="video-3-meet-genie.mp4"
          poster="/images/cuisine-biryani.jpg"
          alt="Aromatic saffron dum biryani in handcrafted terracotta handi"
          lazy
          parallaxStrength={22}
          overlayClassName="bg-gradient-to-b from-[#0F0E0D]/92 via-[#0F0E0D]/86 to-[#0F0E0D]"
          className="absolute inset-0 h-full w-full"
        />

        <div className="relative z-10 w-full px-4 sm:px-8 lg:px-14">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <ScrollReveal className="space-y-6 lg:col-span-5">
              <p className="text-xs font-bold tracking-[0.22em] text-[#F4B942] uppercase">
                03 · Meet Your AI Genie
              </p>
              <h2 className="font-editorial text-4xl leading-tight font-bold text-[#F6F2EC] sm:text-5xl">
                Not Just Search.{' '}
                <span className="text-[#34D399]">Smart Food Discovery.</span>
              </h2>
              <p className="text-base leading-relaxed text-[#E3DBD0]">
                Tell Genie what you&apos;re craving. Get intelligent dish recommendations based on
                your preferences and available menu information.
              </p>
              <ul className="space-y-3 text-sm text-[#CFC5B8]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#34D399]" aria-hidden="true" />
                  Understands Tamil, Tanglish, Hindi, Hinglish, and English requests.
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#34D399]" aria-hidden="true" />
                  Queries live PostgreSQL menus exclusively through authenticated MCP tools.
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#34D399]" aria-hidden="true" />
                  Never guesses missing ingredients or exceeds hard budgets silently.
                </li>
              </ul>
            </ScrollReveal>

            <ScrollReveal delayMs={120} className="lg:col-span-7">
              <GenieShowcasePanel />
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* SECTION 4 — DISCOVER RESTAURANTS (LIVE API) */}
      <section className="w-full border-t border-white/10 bg-[#0F0E0D] px-4 py-20 sm:px-8 sm:py-24 lg:px-14">
        <ScrollReveal className="flex flex-wrap items-end justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-bold tracking-[0.22em] text-[#34D399] uppercase">
              04 · Discover Restaurants
            </p>
            <h2 className="font-editorial text-4xl font-bold text-[#F6F2EC] sm:text-5xl">
              Real kitchens. <span className="text-[#F4B942]">Live availability.</span>
            </h2>
            <p className="max-w-xl text-sm text-[#B9AFA3] sm:text-base">
              Every card below comes directly from your Commerce API with real ratings, cuisines,
              and open/closed status.
            </p>
          </div>

          <Link
            to="/restaurants"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-5 py-2 text-sm font-semibold text-[#F6F2EC] hover:border-[#F4B942] hover:text-[#F4B942]"
          >
            View All Restaurants
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </ScrollReveal>

        {/* Interactive city filter + direct city links */}
        <div className="mt-8 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCity('')}
            aria-pressed={selectedCity === ''}
            className={`min-h-10 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
              selectedCity === ''
                ? 'bg-[#F4B942] text-[#141210]'
                : 'border border-white/15 bg-white/[0.04] text-[#E3DBD0] hover:border-[#F4B942]'
            }`}
          >
            All Cities
          </button>
          {CITIES.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => setSelectedCity(city)}
              aria-pressed={selectedCity === city}
              className={`min-h-10 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                selectedCity === city
                  ? 'bg-[#F4B942] text-[#141210]'
                  : 'border border-white/15 bg-white/[0.04] text-[#E3DBD0] hover:border-[#F4B942]'
              }`}
            >
              {city}
            </button>
          ))}
        </div>

        {/* Direct semantic city navigation links */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#A99E91]">
          <span className="font-semibold text-[#CFC5B8]">Jump to city directory:</span>
          {CITIES.map((city) => (
            <Link
              key={city}
              to={`/restaurants?city=${encodeURIComponent(city)}`}
              className="hover:text-[#F4B942] hover:underline"
            >
              {city}
            </Link>
          ))}
        </div>

        {restError && (
          <div role="alert" className="mt-6 rounded-2xl border border-red-400/35 bg-red-500/10 p-4 text-sm text-red-200">
            {restError}
          </div>
        )}

        {restLoading ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse rounded-2xl bg-white/5" />
            ))}
          </div>
        ) : (
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {restaurants.map((r, idx) => (
              <li key={r.id}>
                <ScrollReveal delayMs={idx * 40}>
                  <article className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#171513] transition-colors hover:border-[#F4B942]/45">
                    <div>
                      <div className="relative aspect-[16/10] overflow-hidden bg-[#221E1A]">
                        <img
                          src={getRestaurantImage(r.id, r.cuisine)}
                          alt={`${r.cuisine} dishes at ${r.name}`}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#171513]/75 via-transparent to-transparent" />
                        <span
                          className={`absolute top-3 right-3 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            r.isOpen
                              ? 'bg-[#10B981]/90 text-[#052E16]'
                              : 'bg-red-500/85 text-white'
                          }`}
                        >
                          {r.isOpen ? 'Open' : 'Closed'}
                        </span>
                        <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-full bg-[#0F0E0D]/80 px-2.5 py-0.5 text-xs font-bold text-[#F4B942] backdrop-blur-xs">
                          <Star className="h-3 w-3 fill-[#F4B942]" aria-hidden="true" />
                          {r.rating.toFixed(1)}
                        </span>
                      </div>

                      <div className="p-4">
                        <h3 className="text-lg font-bold text-[#F6F2EC]">{r.name}</h3>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2.5 text-xs text-[#B9AFA3]">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-[#F4B942]" aria-hidden="true" />
                            {r.city}
                          </span>
                          <span>{r.cuisine}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-white/10 px-4 py-3">
                      <Link
                        to={`/restaurants/${r.id}`}
                        className="inline-flex min-h-9 items-center rounded-xl border border-white/15 px-3 py-1 text-xs font-semibold text-[#E3DBD0] hover:border-white/40"
                      >
                        Details
                      </Link>
                      <Link
                        to={`/restaurants/${r.id}/menu`}
                        className="inline-flex min-h-9 items-center rounded-xl bg-[#F4B942] px-3.5 py-1 text-xs font-bold text-[#141210] hover:bg-[#F7C965]"
                      >
                        View Menu
                      </Link>
                    </div>
                  </article>
                </ScrollReveal>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* SECTION 5 — YOUR ORDER JOURNEY */}
      <section className="w-full border-t border-white/10 bg-[#141210] px-4 py-20 sm:px-8 sm:py-24 lg:px-14">
        <ScrollReveal className="flex flex-wrap items-end justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-bold tracking-[0.22em] text-[#F4B942] uppercase">
              05 · Your Order Journey
            </p>
            <h2 className="font-editorial text-4xl font-bold text-[#F6F2EC] sm:text-5xl">
              From craving to <span className="text-[#34D399]">confirmed order.</span>
            </h2>
            <p className="max-w-2xl text-sm text-[#B9AFA3] sm:text-base">
              Built on your existing cart, server-side checkout preview, and explicit confirmation
              workflow. Orders are never placed without your approval.
            </p>
          </div>
          {cartItemCount > 0 && (
            <Link
              to="/checkout"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#34D399] px-5 py-2 text-sm font-bold text-[#052E16]"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              Continue Checkout ({cartItemCount} in cart)
            </Link>
          )}
        </ScrollReveal>

        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ORDER_JOURNEY.map((item, idx) => {
            const Icon = item.icon;
            return (
              <li key={item.step}>
                <ScrollReveal delayMs={idx * 55}>
                  <div className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#1B1815] p-6">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold tracking-wider text-[#F4B942]">
                          STEP {item.step}
                        </span>
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] text-[#34D399]">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                      </div>
                      <h3 className="mt-4 text-xl font-bold text-[#F6F2EC]">{item.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#B9AFA3]">
                        {item.description}
                      </p>
                    </div>
                    <Link
                      to={item.to}
                      className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#F4B942] hover:underline"
                    >
                      {item.cta}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </ScrollReveal>
              </li>
            );
          })}
        </ol>
      </section>

      {/* SECTION 6 — THE FINAL MOMENT */}
      <section className="relative flex min-h-[32rem] w-full items-center overflow-hidden bg-[#0F0E0D] sm:min-h-[38rem]">
        <CinematicVideo
          src="/assets/videos/video-4-order-arrives.mp4"
          expectedFilename="video-4-order-arrives.mp4"
          poster="/images/cuisine-desserts.jpg"
          alt="Warm gulab jamun dessert in handcrafted terracotta bowl on cream linen"
          lazy
          parallaxStrength={30}
          overlayClassName="bg-gradient-to-t from-[#0F0E0D] via-[#0F0E0D]/72 to-[#0F0E0D]/50"
          className="absolute inset-0 h-full w-full"
        />

        <div className="relative z-10 w-full px-4 py-20 text-center sm:px-8 lg:px-14">
          <ScrollReveal className="mx-auto max-w-2xl space-y-6">
            <p className="text-xs font-bold tracking-[0.22em] text-[#F4B942] uppercase">
              06 · The Final Moment
            </p>
            <h2 className="font-editorial text-4xl leading-tight font-bold text-[#F6F2EC] sm:text-6xl">
              Good Food.{' '}
              <span className="text-[#F4B942]">Smarter Choices.</span>
            </h2>
            <p className="text-lg leading-relaxed text-[#E3DBD0]">
              Your next favourite meal is just a conversation away.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/restaurants"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#F4B942] px-8 py-3 text-sm font-bold text-[#141210] shadow-lg hover:bg-[#F7C965]"
              >
                Start Exploring
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/genie"
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 bg-[#0F0E0D]/55 px-7 py-3 text-sm font-semibold text-[#F6F2EC] backdrop-blur-md hover:border-[#34D399] hover:text-[#34D399]"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Meet Your Genie
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
