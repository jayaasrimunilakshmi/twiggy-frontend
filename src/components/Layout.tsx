import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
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
  const location = useLocation();

  const isCinematicHome = location.pathname === '/';
  const itemCount = cart?.items.reduce((sum, i) => sum + i.quantity, 0) ?? 0;

  async function handleLogout() {
    await logout();
    setMobileMenuOpen(false);
    navigate('/');
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    isCinematicHome
      ? `inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
          isActive
            ? 'bg-[#F4B942]/18 text-[#F4B942]'
            : 'text-[#E5DDD2] hover:bg-white/10 hover:text-white'
        }`
      : `inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
          isActive
            ? 'bg-[#FCECE6] text-[#9E2F12]'
            : 'text-[#49403A] hover:bg-[#F3ECE4] hover:text-[#1F1915]'
        }`;

  return (
    <div
      className={`flex min-h-screen flex-col ${
        isCinematicHome ? 'bg-[#0F0E0D] text-[#F6F2EC]' : 'bg-[#FDFBF7] text-[#1F1915]'
      }`}
    >
      <a
        href="#main-heading"
        className="visually-hidden fixed top-3 left-3 z-50 rounded-xl bg-[#1F1915] px-4 py-3 text-sm font-semibold text-white shadow-lg"
      >
        Skip to main content
      </a>

      <header
        className={`sticky top-0 z-30 backdrop-blur-md ${
          isCinematicHome
            ? 'border-b border-white/10 bg-[#0F0E0D]/80'
            : 'border-b border-[#E8DFD5] bg-[#FDFBF7]/95'
        }`}
      >
        <div className="flex w-full items-center justify-between gap-4 px-3 py-3 sm:px-5 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className={`flex items-center gap-2.5 rounded-xl px-1 py-1 text-lg font-extrabold tracking-tight ${
                isCinematicHome ? 'text-[#F6F2EC]' : 'text-[#1F1915]'
              }`}
            >
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-xs ${
                  isCinematicHome ? 'bg-[#F4B942] text-[#141210]' : 'bg-[#C8431F] text-white'
                }`}
              >
                <ChefHat className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                Twiggy{' '}
                <span className={isCinematicHome ? 'text-[#F4B942]' : 'text-[#C8431F]'}>
                  Genie
                </span>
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
                  className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold ${
                    isCinematicHome
                      ? 'border-white/20 bg-white/[0.06] text-[#F6F2EC] hover:border-[#F4B942]'
                      : 'border-[#D4C7BA] bg-white text-[#1F1915] hover:bg-[#F7F1EA]'
                  }`}
                >
                  <ShoppingBag
                    className={`h-4 w-4 ${isCinematicHome ? 'text-[#F4B942]' : 'text-[#C8431F]'}`}
                    aria-hidden="true"
                  />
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
                  className={`hidden min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold md:inline-flex ${
                    isCinematicHome
                      ? 'text-[#CFC5B8] hover:bg-white/10 hover:text-white'
                      : 'text-[#5C524B] hover:bg-[#F3ECE4]'
                  }`}
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Logout
                </button>
              </>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  to="/login"
                  className={`inline-flex min-h-11 items-center rounded-xl border px-4 py-2 text-sm font-semibold ${
                    isCinematicHome
                      ? 'border-white/20 bg-white/[0.06] text-[#F6F2EC] hover:bg-white/12'
                      : 'border-[#D4C7BA] bg-white text-[#1F1915] hover:bg-[#F7F1EA]'
                  }`}
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className={`inline-flex min-h-11 items-center rounded-xl px-4 py-2 text-sm font-bold ${
                    isCinematicHome
                      ? 'bg-[#F4B942] text-[#141210] hover:bg-[#F7C965]'
                      : 'bg-[#C8431F] text-white hover:bg-[#A63314]'
                  }`}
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
              className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border md:hidden ${
                isCinematicHome
                  ? 'border-white/20 bg-white/[0.06] text-[#F6F2EC]'
                  : 'border-[#D4C7BA] bg-white text-[#1F1915]'
              }`}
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
            className={`border-t px-4 py-3 md:hidden ${
              isCinematicHome
                ? 'border-white/10 bg-[#161412] text-[#F6F2EC]'
                : 'border-[#E8DFD5] bg-white'
            }`}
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
                    className={`mt-1 inline-flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold ${
                      isCinematicHome
                        ? 'text-red-300 hover:bg-red-500/15'
                        : 'text-[#B42318] hover:bg-[#FEF2F2]'
                    }`}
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
                    className={`inline-flex min-h-12 flex-1 items-center justify-center rounded-xl border px-4 py-2 text-sm font-semibold ${
                      isCinematicHome ? 'border-white/20 text-[#F6F2EC]' : 'border-[#D4C7BA]'
                    }`}
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`inline-flex min-h-12 flex-1 items-center justify-center rounded-xl px-4 py-2 text-sm font-bold ${
                      isCinematicHome ? 'bg-[#F4B942] text-[#141210]' : 'bg-[#C8431F] text-white'
                    }`}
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
          className="border-b border-[#FECACA] bg-[#FEF2F2] px-3 py-3 text-sm text-[#991B1B] sm:px-5 lg:px-6"
        >
          <div className="flex w-full items-center justify-between gap-3">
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

      <main
        id="main-content"
        className={
          isCinematicHome
            ? 'w-full flex-1'
            : 'w-full flex-1 px-3 py-5 sm:px-5 sm:py-6 lg:px-6'
        }
      >
        {children}
      </main>

      <footer
        className={`py-8 text-xs ${
          isCinematicHome
            ? 'border-t border-white/10 bg-[#0B0A09] text-[#A99E91]'
            : 'border-t border-[#E8DFD5] bg-[#FAF6F1] text-[#5C524B]'
        }`}
      >
        <div className="flex w-full flex-col gap-3 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <div>
            <p
              className={`font-semibold ${
                isCinematicHome ? 'text-[#F6F2EC]' : 'text-[#1F1915]'
              }`}
            >
              Twiggy Genie · Safe MCP Food Ordering
            </p>
            <p className="mt-1 max-w-3xl leading-relaxed">{ALLERGEN_SAFETY_DISCLAIMER}</p>
          </div>
          <div className="flex flex-wrap gap-4 font-semibold">
            <Link
              to="/restaurants"
              className={isCinematicHome ? 'hover:text-[#F4B942]' : 'hover:text-[#C8431F]'}
            >
              Restaurants
            </Link>
            <Link
              to="/search"
              className={isCinematicHome ? 'hover:text-[#F4B942]' : 'hover:text-[#C8431F]'}
            >
              Dishes
            </Link>
            <Link
              to="/genie"
              className={isCinematicHome ? 'hover:text-[#F4B942]' : 'hover:text-[#C8431F]'}
            >
              Genie AI
            </Link>
          </div>
        </div>
      </footer>

      <CartDrawer />
    </div>
  );
}
