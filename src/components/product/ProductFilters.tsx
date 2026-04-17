import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchCategories } from '../../api/products';
import { cn } from '../../lib/utils';

interface ProductFiltersProps {
  onFilter: (filters: { search: string; category: string; minPrice: string; maxPrice: string }) => void;
}

export function ProductFilters({ onFilter }: ProductFiltersProps) {
  const [params] = useSearchParams();
  const [categories, setCategories] = useState<string[]>([]);
  const [search, setSearch] = useState(params.get('search') ?? '');
  const [category, setCategory] = useState(params.get('category') ?? 'all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    fetchCategories().then((c) => setCategories(['all', ...c]));
  }, []);

  useEffect(() => {
    const t = setTimeout(() => onFilter({ search, category, minPrice, maxPrice }), 300);
    return () => clearTimeout(t);
  }, [search, category, minPrice, maxPrice, onFilter]);

  return (
    <aside className="space-y-6" aria-label="Product filters">
      {/* Search */}
      <div>
        <label htmlFor="product-search" className="block text-sm font-semibold text-gray-700 mb-1.5">Search</label>
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            id="product-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            className="input-field pl-9"
            aria-label="Search products"
          />
        </div>
      </div>

      {/* Category */}
      <div>
        <p className="text-sm font-semibold text-gray-700 mb-2">Category</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium capitalize transition',
                category === c
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-gray-200 text-gray-600 hover:border-gray-400'
              )}
              aria-pressed={category === c}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <p className="text-sm font-semibold text-gray-700 mb-2">Price Range (₹)</p>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="input-field"
            aria-label="Minimum price"
            min="0"
          />
          <input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="input-field"
            aria-label="Maximum price"
            min="0"
          />
        </div>
      </div>
    </aside>
  );
}
