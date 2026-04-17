// ============================================================
// API — Products (Firestore)
// ============================================================
import {
  collection,
  doc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  type DocumentSnapshot,
  type QueryConstraint,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { Product, ProductFilters, PaginatedResult } from '../types';

const PAGE_SIZE = 12;

function toProduct(snap: DocumentSnapshot): Product {
  const d = snap.data()!;
  return {
    id: snap.id,
    ...d,
    createdAt: d.createdAt?.toDate?.()?.toISOString() ?? new Date().toISOString(),
    updatedAt: d.updatedAt?.toDate?.()?.toISOString() ?? new Date().toISOString(),
  } as Product;
}

export async function fetchProducts(
  filters: Partial<ProductFilters> = {},
  lastDoc: DocumentSnapshot | null = null
): Promise<PaginatedResult<Product>> {
  const constraints: QueryConstraint[] = [where('isActive', '==', true)];

  if (filters.category && filters.category !== 'all') {
    constraints.push(where('category', '==', filters.category));
  }
  if (filters.inStock) {
    constraints.push(where('stock', '>', 0));
  }

  constraints.push(orderBy('createdAt', 'desc'));
  constraints.push(limit(PAGE_SIZE + 1));

  if (lastDoc) constraints.push(startAfter(lastDoc));

  const q = query(collection(db, 'products'), ...constraints);
  const snap = await getDocs(q);
  const docs = snap.docs;
  const hasMore = docs.length > PAGE_SIZE;
  const data = docs.slice(0, PAGE_SIZE).map(toProduct);

  // Client-side price filter (Firestore range queries require composite index)
  const filtered = data.filter((p) => {
    if (filters.minPrice != null && p.price < filters.minPrice) return false;
    if (filters.maxPrice != null && p.price > filters.maxPrice) return false;
    return true;
  });

  return { data: filtered, hasMore, lastVisible: hasMore ? docs[PAGE_SIZE - 1] : null };
}

export async function searchProducts(searchTerm: string): Promise<Product[]> {
  // Firestore doesn't support full-text; we fetch and filter client-side
  const term = searchTerm.toLowerCase().trim();
  if (!term) return [];

  const q = query(
    collection(db, 'products'),
    where('isActive', '==', true),
    orderBy('name'),
    limit(100)
  );
  const snap = await getDocs(q);
  return snap.docs
    .map(toProduct)
    .filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.tags.some((t) => t.toLowerCase().includes(term))
    );
}

export async function fetchProductById(id: string): Promise<Product | null> {
  const snap = await getDoc(doc(db, 'products', id));
  if (!snap.exists()) return null;
  return toProduct(snap);
}

export async function fetchCategories(): Promise<string[]> {
  const q = query(collection(db, 'products'), where('isActive', '==', true));
  const snap = await getDocs(q);
  const categories = new Set(snap.docs.map((d) => d.data().category as string));
  return Array.from(categories).sort();
}
