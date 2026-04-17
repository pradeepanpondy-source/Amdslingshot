// ============================================================
// API — Orders (Firestore)
// ============================================================
import {
  collection,
  doc,
  addDoc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { clearCart } from './cart';
import type { Order, OrderItem, ShippingAddress } from '../types';

function toOrder(id: string, data: Record<string, unknown>): Order {
  return {
    id,
    ...data,
    createdAt:
      (data.createdAt as { toDate?: () => Date })?.toDate?.()?.toISOString() ??
      new Date().toISOString(),
    updatedAt:
      (data.updatedAt as { toDate?: () => Date })?.toDate?.()?.toISOString() ??
      new Date().toISOString(),
  } as Order;
}

export async function createOrder(
  uid: string,
  items: OrderItem[],
  shippingAddress: ShippingAddress
): Promise<string> {
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const ref = await addDoc(collection(db, 'orders'), {
    userId: uid,
    items,
    shippingAddress,
    subtotal,
    total: subtotal, // COD — no extra charges for now
    status: 'pending',
    paymentMethod: 'cod',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  // Clear the cart after successful order
  await clearCart(uid);
  return ref.id;
}

export async function fetchUserOrders(uid: string): Promise<Order[]> {
  const q = query(
    collection(db, 'orders'),
    where('userId', '==', uid),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => toOrder(d.id, d.data() as Record<string, unknown>));
}

export async function fetchOrderById(orderId: string): Promise<Order | null> {
  const snap = await getDoc(doc(db, 'orders', orderId));
  if (!snap.exists()) return null;
  return toOrder(snap.id, snap.data() as Record<string, unknown>);
}
