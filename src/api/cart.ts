// ============================================================
// API — Cart (Firestore subcollection: carts/{uid}/items/{productId})
// ============================================================
import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { CartItem } from '../types';

function cartRef(uid: string) {
  return collection(db, 'carts', uid, 'items');
}

export async function fetchCart(uid: string): Promise<CartItem[]> {
  const snap = await getDocs(cartRef(uid));
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      ...data,
      addedAt: data.addedAt?.toDate?.()?.toISOString() ?? new Date().toISOString(),
    } as CartItem;
  });
}

export async function addToCart(uid: string, item: Omit<CartItem, 'addedAt'>): Promise<void> {
  await setDoc(doc(cartRef(uid), item.productId), {
    ...item,
    addedAt: serverTimestamp(),
  });
}

export async function updateCartQuantity(
  uid: string,
  productId: string,
  quantity: number
): Promise<void> {
  if (quantity < 1) {
    await deleteDoc(doc(cartRef(uid), productId));
    return;
  }
  await setDoc(doc(cartRef(uid), productId), { quantity }, { merge: true });
}

export async function removeFromCart(uid: string, productId: string): Promise<void> {
  await deleteDoc(doc(cartRef(uid), productId));
}

export async function clearCart(uid: string): Promise<void> {
  const snap = await getDocs(cartRef(uid));
  await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
}
