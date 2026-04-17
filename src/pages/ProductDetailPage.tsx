import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchProductById } from '../api/products';
import { useAuth } from '../context/AuthContext';
import { useCartStore } from '../context/CartContext';
import { formatPrice, discountPercent } from '../lib/utils';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { FullPageSpinner } from '../components/ui/Spinner';
import type { Product } from '../types';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { add } = useCartStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetchProductById(id).then((p) => {
      if (!p) navigate('/products', { replace: true });
      setProduct(p);
      setLoading(false);
    });
  }, [id, navigate]);

  async function handleAddToCart() {
    if (!user || !product) return;
    setAdding(true);
    await add(user.uid, {
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      quantity: qty,
      stock: product.stock,
    });
    setAdding(false);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  if (loading) return <FullPageSpinner />;
  if (!product) return null;

  const discount = discountPercent(product.price, product.comparePrice);
  const outOfStock = product.stock === 0;

  return (
    <div className="page-container py-10 page-enter">
      <button onClick={() => navigate(-1)} className="mb-6 flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition" aria-label="Go back">
        ← Back
      </button>

      <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
        {/* Image */}
        <div className="aspect-square overflow-hidden rounded-2xl bg-gray-50 border border-gray-100">
          <img
            src={product.imageUrl || 'https://placehold.co/600x600/f3f4f6/9ca3af?text=No+Image'}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Details */}
        <div className="flex flex-col gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-blue-600 font-semibold mb-1">{product.category}</p>
            <h1 className="text-2xl font-bold text-gray-900 leading-snug">{product.name}</h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-3xl font-bold text-gray-900">{formatPrice(product.price)}</span>
            {product.comparePrice && (
              <span className="text-lg text-gray-400 line-through">{formatPrice(product.comparePrice)}</span>
            )}
            {discount && <Badge variant="danger">-{discount}%</Badge>}
          </div>

          <div className="rounded-xl bg-gray-50 px-4 py-3 flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${outOfStock ? 'bg-red-500' : 'bg-green-500'}`} aria-hidden="true" />
            <span className="text-sm font-medium text-gray-700">
              {outOfStock ? 'Out of Stock' : `In Stock (${product.stock} available)`}
            </span>
          </div>

          <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>

          {/* Tags */}
          {product.tags.length > 0 && (
            <div className="flex flex-wrap gap-2" aria-label="Product tags">
              {product.tags.map((t) => (
                <span key={t} className="badge bg-gray-100 text-gray-600 capitalize">{t}</span>
              ))}
            </div>
          )}

          {/* Quantity + Cart */}
          {!outOfStock && (
            <div className="flex items-center gap-4 pt-2">
              <div className="flex items-center rounded-lg border border-gray-200" role="group" aria-label="Quantity">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-10 h-10 text-gray-600 hover:bg-gray-50 rounded-l-lg transition" aria-label="Decrease">−</button>
                <span className="w-10 text-center font-semibold" aria-live="polite">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))} className="w-10 h-10 text-gray-600 hover:bg-gray-50 rounded-r-lg transition" aria-label="Increase">+</button>
              </div>
              <Button
                className="flex-1"
                loading={adding}
                disabled={!user}
                onClick={handleAddToCart}
                aria-label="Add to cart"
              >
                {added ? '✓ Added!' : user ? 'Add to Cart' : 'Sign in to buy'}
              </Button>
            </div>
          )}

          <p className="text-xs text-gray-400">SKU: {product.sku}</p>
        </div>
      </div>
    </div>
  );
}
