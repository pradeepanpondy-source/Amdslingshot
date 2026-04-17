import { describe, it, expect, vi, beforeEach } from 'vitest';

// ─── Mock Firebase ──────────────────────────────────────────────────────────
vi.mock('../src/lib/firebase', () => ({
  db: {},
  auth: {},
  storage: {},
}));

// ─── Mock API Layer ─────────────────────────────────────────────────────────
const mockItems = new Map<string, import('../src/types').CartItem>();

vi.mock('../src/api/cart', () => ({
  fetchCart: vi.fn(async () => Array.from(mockItems.values())),
  addToCart: vi.fn(async (_uid: string, item: import('../src/types').CartItem) => {
    mockItems.set(item.productId, { ...item, addedAt: new Date().toISOString() });
  }),
  updateCartQuantity: vi.fn(async (_uid: string, productId: string, quantity: number) => {
    const existing = mockItems.get(productId);
    if (existing) mockItems.set(productId, { ...existing, quantity });
    else mockItems.delete(productId);
  }),
  removeFromCart: vi.fn(async (_uid: string, productId: string) => {
    mockItems.delete(productId);
  }),
  clearCart: vi.fn(async () => { mockItems.clear(); }),
}));

import { useCartStore } from '../src/context/CartContext';

const UID = 'test-user-123';

const ITEM_A: Omit<import('../src/types').CartItem, 'addedAt'> = {
  productId: 'prod-1', name: 'Widget A', price: 999, imageUrl: '', quantity: 1, stock: 10,
};
const ITEM_B: Omit<import('../src/types').CartItem, 'addedAt'> = {
  productId: 'prod-2', name: 'Widget B', price: 1499, imageUrl: '', quantity: 2, stock: 5,
};

beforeEach(() => {
  mockItems.clear();
  useCartStore.setState({ items: [], loading: false });
});

describe('Cart store', () => {
  it('adds a new item to the cart', async () => {
    await useCartStore.getState().add(UID, ITEM_A);
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0].productId).toBe('prod-1');
  });

  it('increments quantity when same product is added again', async () => {
    await useCartStore.getState().add(UID, ITEM_A);
    await useCartStore.getState().add(UID, ITEM_A); // same item
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0].quantity).toBe(2);
  });

  it('handles multiple different products', async () => {
    await useCartStore.getState().add(UID, ITEM_A);
    await useCartStore.getState().add(UID, ITEM_B);
    expect(useCartStore.getState().items).toHaveLength(2);
  });

  it('updates quantity correctly', async () => {
    await useCartStore.getState().add(UID, ITEM_A);
    await useCartStore.getState().updateQty(UID, 'prod-1', 5);
    expect(useCartStore.getState().items[0].quantity).toBe(5);
  });

  it('removes item when quantity set to 0', async () => {
    await useCartStore.getState().add(UID, ITEM_A);
    await useCartStore.getState().updateQty(UID, 'prod-1', 0);
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('removes an item explicitly', async () => {
    await useCartStore.getState().add(UID, ITEM_A);
    await useCartStore.getState().add(UID, ITEM_B);
    await useCartStore.getState().remove(UID, 'prod-1');
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0].productId).toBe('prod-2');
  });

  it('calculates total items correctly', async () => {
    await useCartStore.getState().add(UID, ITEM_A); // qty 1
    await useCartStore.getState().add(UID, ITEM_B); // qty 2
    expect(useCartStore.getState().totalItems()).toBe(3);
  });

  it('calculates total price correctly', async () => {
    await useCartStore.getState().add(UID, ITEM_A); // 999 × 1
    await useCartStore.getState().add(UID, ITEM_B); // 1499 × 2
    expect(useCartStore.getState().totalPrice()).toBe(999 + 2998); // 3997
  });

  it('clears the entire cart', async () => {
    await useCartStore.getState().add(UID, ITEM_A);
    await useCartStore.getState().add(UID, ITEM_B);
    await useCartStore.getState().clear(UID);
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(useCartStore.getState().totalItems()).toBe(0);
  });

  it('resets store state', () => {
    useCartStore.getState().reset();
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(useCartStore.getState().loading).toBe(false);
  });
});
