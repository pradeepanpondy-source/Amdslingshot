// ============================================================
// API — Admin (Firestore + Firebase Storage)
// ============================================================
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
  getCountFromServer,
  where,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '../lib/firebase';
import type { Product, Order, OrderStatus, AdminStats, ProductInput } from '../types';

// ── Products ──────────────────────────────────────────────────

export async function adminFetchAllProducts(): Promise<Product[]> {
  const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: d.data().createdAt?.toDate?.()?.toISOString() ?? '',
    updatedAt: d.data().updatedAt?.toDate?.()?.toISOString() ?? '',
  })) as Product[];
}

export async function uploadProductImage(file: File, productId: string): Promise<string> {
  const ext = file.name.split('.').pop();
  const storageRef = ref(storage, `products/${productId}.${ext}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export async function adminAddProduct(
  data: ProductInput,
  imageFile: File | null
): Promise<string> {
  const docRef = await addDoc(collection(db, 'products'), {
    ...data,
    imageUrl: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  if (imageFile) {
    const imageUrl = await uploadProductImage(imageFile, docRef.id);
    await updateDoc(docRef, { imageUrl });
  }
  return docRef.id;
}

export async function adminUpdateProduct(
  id: string,
  data: Partial<ProductInput>,
  imageFile: File | null
): Promise<void> {
  const updates: Record<string, unknown> = { ...data, updatedAt: serverTimestamp() };
  if (imageFile) {
    updates.imageUrl = await uploadProductImage(imageFile, id);
  }
  await updateDoc(doc(db, 'products', id), updates);
}

export async function adminDeleteProduct(id: string, imageUrl?: string): Promise<void> {
  await deleteDoc(doc(db, 'products', id));
  if (imageUrl) {
    try {
      await deleteObject(ref(storage, imageUrl));
    } catch {
      // Image may already be gone — ignore
    }
  }
}

// ── Orders ────────────────────────────────────────────────────

export async function adminFetchAllOrders(): Promise<Order[]> {
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: d.data().createdAt?.toDate?.()?.toISOString() ?? '',
    updatedAt: d.data().updatedAt?.toDate?.()?.toISOString() ?? '',
  })) as Order[];
}

export async function adminUpdateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  await updateDoc(doc(db, 'orders', orderId), { status, updatedAt: serverTimestamp() });
}

// ── Stats ─────────────────────────────────────────────────────

export async function fetchAdminStats(): Promise<AdminStats> {
  const [products, orders, pendingOrders] = await Promise.all([
    getCountFromServer(collection(db, 'products')),
    getDocs(collection(db, 'orders')),
    getCountFromServer(
      query(collection(db, 'orders'), where('status', '==', 'pending'))
    ),
  ]);

  const totalRevenue = orders.docs
    .filter((d) => d.data().status !== 'cancelled')
    .reduce((sum, d) => sum + (d.data().total as number), 0);

  return {
    totalProducts: products.data().count,
    totalOrders: orders.size,
    totalRevenue,
    pendingOrders: pendingOrders.data().count,
  };
}
