import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { fetchProducts } from '../api/products';
import { ProductGrid } from '../components/product/ProductGrid';
import { Button } from '../components/ui/Button';
import type { Product } from '../types';

export default function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts({}, null).then((res) => {
      setFeatured(res.data.slice(0, 8));
      setLoading(false);
    });
  }, []);

  return (
    <div className="page-enter">
      {/* Hero */}
      <section
        className="relative flex min-h-[480px] flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 px-4 text-center"
        aria-label="Hero banner"
      >
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)', backgroundSize: '40px 40px' }}
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-2xl">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-semibold text-blue-300 uppercase tracking-widest">
            New Arrivals 2024
          </p>
          <h1 className="text-4xl font-bold text-white sm:text-5xl md:text-6xl leading-tight">
            Shop the Future,<br />
            <span className="text-blue-400">Today.</span>
          </h1>
          <p className="mt-4 text-lg text-slate-300">
            Premium products. Fast delivery. Cash on delivery available.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button size="lg" to="/products">Browse Products</Button>
            <Button variant="secondary" size="lg" className="border-slate-600 bg-slate-800/50 text-white hover:bg-slate-700" to="/register">Create Account</Button>
          </div>
        </div>
      </section>

      {/* Features strip */}
      <section className="border-b border-gray-100 bg-white" aria-label="Key features">
        <div className="page-container py-6 grid grid-cols-2 gap-4 sm:grid-cols-4 text-center">
          {[
            { icon: '🚚', title: 'Fast Delivery', desc: 'Pan-India shipping' },
            { icon: '💰', title: 'Cash on Delivery', desc: 'Pay on arrival' },
            { icon: '🔒', title: 'Secure Shopping', desc: 'Your data is safe' },
            { icon: '↩️', title: 'Easy Returns', desc: '7-day return policy' },
          ].map((f) => (
            <div key={f.title} className="py-2">
              <span className="text-2xl" aria-hidden="true">{f.icon}</span>
              <p className="mt-1 text-sm font-semibold text-gray-900">{f.title}</p>
              <p className="text-xs text-gray-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="page-container py-14" aria-labelledby="featured-heading">
        <div className="mb-8 flex items-center justify-between">
          <h2 id="featured-heading" className="section-title">Featured Products</h2>
          <Link to="/products" className="text-sm font-medium text-blue-600 hover:underline">View all →</Link>
        </div>
        <ProductGrid products={featured} loading={loading} />
      </section>
    </div>
  );
}
