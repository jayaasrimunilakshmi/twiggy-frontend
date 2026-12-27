import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { usePageTitle } from '../components/Layout.js';
import { HERO_FEAST_IMAGE } from '../lib/foodImages.js';

export function NotFoundPage() {
  usePageTitle('Page Not Found');

  return (
    <div className="w-full py-6">
      <div className="grid overflow-hidden rounded-3xl border border-[#E8DFD5] bg-white shadow-xs md:grid-cols-12">
        <div className="relative h-56 bg-[#F4EDE5] md:col-span-5 md:h-auto md:min-h-[22rem]">
          <img
            src={HERO_FEAST_IMAGE}
            alt="Warm Indian food table inviting you back to explore Twiggy Genie"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex flex-col items-center justify-center p-8 text-center md:col-span-7 md:items-start md:p-12 md:text-left">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FCECE6] text-[#C8431F]">
            <Compass className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 id="main-heading" tabIndex={-1} className="mt-4 text-3xl font-extrabold text-[#1F1915]">
            404 · Page not found
          </h1>
          <p className="mt-2 max-w-md text-sm text-[#5C524B]">
            We couldn&apos;t find the kitchen or page you requested. Explore open restaurants or chat
            with Twiggy Genie instead.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
            <Link
              to="/restaurants"
              className="inline-flex min-h-12 items-center rounded-xl bg-[#C8431F] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#A63314]"
            >
              Discover Restaurants
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-12 items-center rounded-xl border border-[#D4C7BA] bg-white px-5 py-2.5 text-sm font-bold text-[#1F1915] hover:bg-[#F7F1EA]"
            >
              Go Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
