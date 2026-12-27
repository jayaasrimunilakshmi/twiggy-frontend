import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChefHat,
  Compass,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  UserCircle2,
  X,
} from 'lucide-react';
import { ALLERGEN_SAFETY_DISCLAIMER } from '@twiggy/shared';
import { useAuth } from '../state/AuthContext.js';
import { useCart } from '../state/CartContext.js';
import { CartDrawer } from './CartDrawer.js';

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | Twiggy Genie`;
  }, [title]);
}

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const { cart, openDrawer, lastError, clearError } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const itemCount = cart?.items.reduce((sum, i) => sum + i.quantity, 0) ?? 0;

  async function handleLogout() {
    await logout();
    setMobileMenuOpen(false);
    navigate('/');
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-[#FCECE6] text-[#9E2F12]'
        : 'text-[#49403A] hover:bg-[#F3ECE4] hover:text-[#1F1915]'
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-[#FDFBF7] text-[#1F1915]">
      <a
        href="#main-heading"
        className="visually-hidden fixed top-3 left-3 z-50 rounded-xl bg-[#1F1915] px-4 py-3 text-sm font-semibold text-white shadow-lg"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-30 border-b border-[#E8DFD5] bg-[#FDFBF7]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="flex items-center gap-2.5 rounded-xl px-1 py-1 text-lg font-extrabold tracking-tight text-[#1F1915]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C8431F] text-white shadow-xs">
                <ChefHat className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                Twiggy <span className="text-[#C8431F]">Genie</span>
              </span>
            </Link>
          </div>

          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            <NavLink to="/restaurants" className={navLinkClass}>
              <Compass className="h-4 w-4" aria-hidden="true" />
              Discover
            </NavLink>
            <NavLink to="/search" className={navLinkClass}>
              <Search className="h-4 w-4" aria-hidden="true" />
              Search Dishes
            </NavLink>
            <NavLink to="/genie" className={navLinkClass}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Genie AI
            </NavLink>
            {user && (
              <NavLink to="/orders" className={navLinkClass}>
                <Package className="h-4 w-4" aria-hidden="true" />
                Orders
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={openDrawer}
                  aria-label={`Open cart drawer, ${itemCount} items`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#D4C7BA] bg-white px-3.5 py-2 text-sm font-semibold text-[#1F1915] hover:bg-[#F7F1EA]"
                >
                  <ShoppingBag className="h-4 w-4 text-[#C8431F]" aria-hidden="true" />
                  <span className="tabular-nums">{itemCount}</span>
                </button>
                <NavLink to="/profile" className={navLinkClass} aria-label="Profile settings">
                  <UserCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">{user.name.split(' ')[0]}</span>
                </NavLink>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  aria-label="Sign out"
                  className="hidden min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-[#5C524B] hover:bg-[#F3ECE4] md:inline-flex"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Logout
                </button>
              </>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  to="/login"
                  className="inline-flex min-h-11 items-center rounded-xl border border-[#D4C7BA] bg-white px-4 py-2 text-sm font-semibold text-[#1F1915] hover:bg-[#F7F1EA]"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex min-h-11 items-center rounded-xl bg-[#C8431F] px-4 py-2 text-sm font-semibold text-white hover:bg-[#A63314]"
                >
                  Create account
                </Link>
              </div>
            )}

            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[#D4C7BA] bg-white text-[#1F1915] md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            id="mobile-nav"
            aria-label="Mobile navigation"
            className="border-t border-[#E8DFD5] bg-white px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              <NavLink
                to="/restaurants"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass}
              >
                Discover Restaurants
              </NavLink>
              <NavLink to="/search" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
                Search &amp; Filter Dishes
              </NavLink>
              <NavLink to="/genie" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
                Genie AI Concierge
              </NavLink>
              {user ? (
                <>
                  <NavLink to="/cart" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
                    Cart ({itemCount})
                  </NavLink>
                  <NavLink to="/orders" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
                    Orders
                  </NavLink>
                  <NavLink to="/profile" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
                    Profile Settings
                  </NavLink>
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-[#B42318] hover:bg-[#FEF2F2]"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Sign out
                  </button>
                </>
              ) : (
                <div className="mt-2 flex gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl border border-[#D4C7BA] px-4 py-2 text-sm font-semibold"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl bg-[#C8431F] px-4 py-2 text-sm font-semibold text-white"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </nav>
        )}
      </header>

      {lastError && (
        <div
          role="alert"
          className="border-b border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 sm:px-2">
            <p className="font-medium">{lastError}</p>
            <button
              type="button"
              onClick={clearError}
              aria-label="Dismiss alert"
              className="rounded-lg px-2 py-1 text-xs font-bold hover:bg-[#FEE2E2]"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>

      <footer className="border-t border-[#E8DFD5] bg-[#FAF6F1] py-8 text-xs text-[#5C524B]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="font-semibold text-[#1F1915]">Twiggy Genie · Safe MCP Food Ordering</p>
            <p className="mt-1 max-w-3xl leading-relaxed">{ALLERGEN_SAFETY_DISCLAIMER}</p>
          </div>
          <div className="flex flex-wrap gap-4 font-semibold">
            <Link to="/restaurants" className="hover:text-[#C8431F]">
              Restaurants
            </Link>
            <Link to="/search" className="hover:text-[#C8431F]">
              Dishes
            </Link>
            <Link to="/genie" className="hover:text-[#C8431F]">
              Genie AI
            </Link>
          </div>
        </div>
      </footer>

      <CartDrawer />
    </div>
  );
}
