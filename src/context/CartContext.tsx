// ============================================================
// Cart Context — Zustand store + Firestore sync
// ============================================================
import { create } from 'zustand';
import { addToCart, updateCartQuantity, removeFromCart, fetchCart, clearCart } from '../api/cart';
import type { CartItem } from '../types';

interface CartStore {
  items: CartItem[];
  loading: boolean;
  // Actions
  loadCart: (uid: string) => Promise<void>;
  add: (uid: string, item: Omit<CartItem, 'addedAt'>) => Promise<void>;
  updateQty: (uid: string, productId: string, qty: number) => Promise<void>;
  remove: (uid: string, productId: string) => Promise<void>;
  clear: (uid: string) => Promise<void>;
  reset: () => void;
  // Derived
  totalItems: () => number;
  totalPrice: () => number;
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  loading: false,

  loadCart: async (uid) => {
    set({ loading: true });
    const items = await fetchCart(uid);
    set({ items, loading: false });
  },

  add: async (uid, newItem) => {
    // Optimistic update
    const existing = get().items.find((i) => i.productId === newItem.productId);
    if (existing) {
      set((s) => ({
        items: s.items.map((i) =>
          i.productId === newItem.productId ? { ...i, quantity: i.quantity + newItem.quantity } : i
        ),
      }));
      await updateCartQuantity(uid, newItem.productId, existing.quantity + newItem.quantity);
    } else {
      const cartItem: CartItem = { ...newItem, addedAt: new Date().toISOString() };
      set((s) => ({ items: [...s.items, cartItem] }));
      await addToCart(uid, newItem);
    }
  },

  updateQty: async (uid, productId, qty) => {
    if (qty < 1) {
      await get().remove(uid, productId);
      return;
    }
    set((s) => ({
      items: s.items.map((i) => (i.productId === productId ? { ...i, quantity: qty } : i)),
    }));
    await updateCartQuantity(uid, productId, qty);
  },

  remove: async (uid, productId) => {
    set((s) => ({ items: s.items.filter((i) => i.productId !== productId) }));
    await removeFromCart(uid, productId);
  },

  clear: async (uid) => {
    set({ items: [] });
    await clearCart(uid);
  },

  reset: () => set({ items: [], loading: false }),

  totalItems: () => get().items.reduce((acc, i) => acc + i.quantity, 0),
  totalPrice: () => get().items.reduce((acc, i) => acc + i.price * i.quantity, 0),
}));
