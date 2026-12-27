import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { usePageTitle } from '../components/Layout.js';

export function NotFoundPage() {
  usePageTitle('Page Not Found');

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FCECE6] text-[#C8431F]">
        <Compass className="h-8 w-8" aria-hidden="true" />
      </div>
      <h1 id="main-heading" tabIndex={-1} className="mt-5 text-3xl font-extrabold text-[#1F1915]">
        404 · Page not found
      </h1>
      <p className="mt-2 text-sm text-[#5C524B]">
        We couldn&apos;t find the kitchen or page you requested. Explore open restaurants or chat
        with Twiggy Genie instead.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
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
  );
}
