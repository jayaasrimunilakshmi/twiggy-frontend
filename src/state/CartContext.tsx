import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { CartDto } from '@twiggy/shared';
import { api, ApiClientError } from '../api/client.js';
import { useAuth } from './AuthContext.js';

interface ReplaceCartPromptState {
  dishId: string;
  dishName: string;
  quantity: number;
  message: string;
}

interface CartContextValue {
  cart: CartDto | null;
  loading: boolean;
  drawerOpen: boolean;
  statusAnnouncement: string;
  lastError: string | null;
  replacePrompt: ReplaceCartPromptState | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  clearError: () => void;
  dismissReplacePrompt: () => void;
  confirmReplaceCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
  addDishToCart: (dishId: string, dishName: string, quantity?: number) => Promise<boolean>;
  updateQuantity: (dishId: string, quantity: number) => Promise<void>;
  removeItem: (dishId: string) => Promise<void>;
  abandonCart: () => Promise<void>;
  applyExternalCart: (cart: CartDto) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [cart, setCart] = useState<CartDto | null>(null);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const [statusAnnouncement, setStatusAnnouncement] = useState('');
  const [replacePrompt, setReplacePrompt] = useState<ReplaceCartPromptState | null>(null);
  const replaceDialogRef = useRef<HTMLDialogElement | null>(null);

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCart(null);
      return;
    }
    setLoading(true);
    try {
      const res = await api.getCart();
      setCart(res.cart);
    } catch {
      // ignore if logged out concurrently
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void refreshCart();
  }, [refreshCart]);

  useEffect(() => {
    const dialog = replaceDialogRef.current;
    if (!dialog) return;
    if (replacePrompt && !dialog.open) {
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    } else if (!replacePrompt && dialog.open) {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }
  }, [replacePrompt]);

  const addDishToCart = useCallback(
    async (dishId: string, dishName: string, quantity = 1): Promise<boolean> => {
      setLastError(null);
      try {
        const res = await api.addToCart({ dish_id: dishId, quantity });
        setCart(res.cart);
        setStatusAnnouncement(`Added ${dishName} to cart.`);
        return true;
      } catch (err) {
        if (err instanceof ApiClientError && err.code === 'CART_RESTAURANT_MISMATCH') {
          setReplacePrompt({
            dishId,
            dishName,
            quantity,
            message: err.message,
          });
          return false;
        }
        const message = err instanceof Error ? err.message : 'Could not add dish to cart.';
        setLastError(message);
        setStatusAnnouncement(message);
        return false;
      }
    },
    [],
  );

  const confirmReplaceCart = useCallback(async () => {
    if (!replacePrompt) return;
    setLastError(null);
    try {
      const res = await api.addToCart({
        dish_id: replacePrompt.dishId,
        quantity: replacePrompt.quantity,
        replace_cart: true,
      });
      setCart(res.cart);
      setStatusAnnouncement(`Started fresh cart with ${replacePrompt.dishName}.`);
      setReplacePrompt(null);
    } catch (err) {
      setLastError(err instanceof Error ? err.message : 'Could not replace cart.');
      setReplacePrompt(null);
    }
  }, [replacePrompt]);

  const updateQuantity = useCallback(async (dishId: string, quantity: number) => {
    setLastError(null);
    try {
      const res = await api.updateCartItem({ dish_id: dishId, quantity });
      setCart(res.cart);
      setStatusAnnouncement('Cart quantity updated.');
    } catch (err) {
      setLastError(err instanceof Error ? err.message : 'Failed to update quantity.');
    }
  }, []);

  const removeItem = useCallback(async (dishId: string) => {
    setLastError(null);
    try {
      const res = await api.removeCartItem(dishId);
      setCart(res.cart);
      setStatusAnnouncement('Item removed from cart.');
    } catch (err) {
      setLastError(err instanceof Error ? err.message : 'Failed to remove item.');
    }
  }, []);

  const abandonCart = useCallback(async () => {
    setLastError(null);
    try {
      const res = await api.abandonCart();
      setCart(res.cart);
      setStatusAnnouncement('Cart cleared.');
    } catch (err) {
      setLastError(err instanceof Error ? err.message : 'Failed to clear cart.');
    }
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        drawerOpen,
        statusAnnouncement,
        lastError,
        replacePrompt,
        openDrawer: () => setDrawerOpen(true),
        closeDrawer: () => setDrawerOpen(false),
        clearError: () => setLastError(null),
        dismissReplacePrompt: () => setReplacePrompt(null),
        confirmReplaceCart,
        refreshCart,
        addDishToCart,
        updateQuantity,
        removeItem,
        abandonCart,
        applyExternalCart: (nextCart) => setCart(nextCart),
      }}
    >
      {children}

      {/* Central accessible polite live region */}
      <div className="visually-hidden" aria-live="polite" aria-atomic="true">
        {statusAnnouncement}
      </div>

      {/* Native <dialog> confirming replacing items from another restaurant */}
      <dialog
        ref={replaceDialogRef}
        aria-labelledby="replace-cart-title"
        className="m-auto max-w-md rounded-2xl border border-[#E8DFD5] bg-white p-6 text-[#1F1915] shadow-2xl"
        onCancel={(e) => {
          e.preventDefault();
          setReplacePrompt(null);
        }}
      >
        <h1 id="replace-cart-title" className="text-lg font-bold text-[#1F1915]">
          Replace existing cart?
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#5C524B]">
          {replacePrompt?.message}
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            autoFocus
            onClick={() => setReplacePrompt(null)}
            className="min-h-12 rounded-xl border border-[#D4C7BA] bg-white px-4 py-2 text-sm font-semibold text-[#1F1915] hover:bg-[#F7F1EA]"
          >
            Keep existing cart
          </button>
          <button
            type="button"
            onClick={() => void confirmReplaceCart()}
            className="min-h-12 rounded-xl bg-[#C8431F] px-4 py-2 text-sm font-semibold text-white hover:bg-[#A63314]"
          >
            Start new cart
          </button>
        </div>
      </dialog>
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
