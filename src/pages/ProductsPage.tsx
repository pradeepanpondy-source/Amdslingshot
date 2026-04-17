import { useCallback, useEffect, useState } from 'react';
import { fetchProducts, searchProducts } from '../api/products';
import { ProductGrid } from '../components/product/ProductGrid';
import { ProductFilters } from '../components/product/ProductFilters';
import { Button } from '../components/ui/Button';
import type { Product } from '../types';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', category: 'all', minPrice: '', maxPrice: '' });
  const [hasMore, setHasMore] = useState(false);
  const [lastDoc, setLastDoc] = useState<unknown>(null);

  const load = useCallback(async (reset = false) => {
    setLoading(true);
    try {
      if (filters.search) {
        const results = await searchProducts(filters.search);
        setProducts(results);
        setHasMore(false);
      } else {
        const result = await fetchProducts(
          {
            category: filters.category !== 'all' ? filters.category : undefined,
            minPrice: filters.minPrice ? Number(filters.minPrice) : null,
            maxPrice: filters.maxPrice ? Number(filters.maxPrice) : null,
          },
          (reset ? null : lastDoc) as never
        );
        setProducts((p) => (reset ? result.data : [...p, ...result.data]));
        setHasMore(result.hasMore);
        setLastDoc(result.lastVisible);
      }
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  useEffect(() => {
    setLastDoc(null);
    load(true);
  }, [filters, load]);

  return (
    <div className="page-container py-10 page-enter">
      <h1 className="section-title mb-8">All Products</h1>
      <div className="flex flex-col gap-8 md:flex-row">
        {/* Filters sidebar */}
        <div className="w-full md:w-56 flex-shrink-0">
          <ProductFilters onFilter={setFilters} />
        </div>

        {/* Grid + Load more */}
        <div className="flex-1">
          <ProductGrid products={products} loading={loading && products.length === 0} />
          {hasMore && (
            <div className="mt-8 text-center">
              <Button variant="secondary" onClick={() => load(false)} loading={loading}>
                Load More
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
