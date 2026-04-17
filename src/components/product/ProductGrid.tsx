import { ProductCard } from './ProductCard';
import { Spinner } from '../ui/Spinner';
import type { Product } from '../../types';

interface ProductGridProps {
  products: Product[];
  loading: boolean;
  emptyMessage?: string;
}

export function ProductGrid({ products, loading, emptyMessage = 'No products found.' }: ProductGridProps) {
  if (loading) {
    return (
      <div className="flex justify-center py-20" role="status" aria-label="Loading products">
        <Spinner className="h-8 w-8 text-blue-600" />
      </div>
    );
  }
  if (!products.length) {
    return (
      <div className="flex flex-col items-center py-20 text-gray-400" role="status">
        <svg className="h-14 w-14 mb-4 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
        <p className="text-sm">{emptyMessage}</p>
      </div>
    );
  }
  return (
    <section aria-label="Product list">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {products.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}
