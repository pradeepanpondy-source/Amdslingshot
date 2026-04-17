import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCartStore } from '../../context/CartContext';
import { formatPrice, discountPercent, truncate } from '../../lib/utils';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import type { Product } from '../../types';

interface ProductCardProps { product: Product }

export function ProductCard({ product }: ProductCardProps) {
  const { user } = useAuth();
  const { add } = useCartStore();
  const discount = discountPercent(product.price, product.comparePrice);
  const outOfStock = product.stock === 0;

  async function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault();
    if (!user || outOfStock) return;
    await add(user.uid, {
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      quantity: 1,
      stock: product.stock,
    });
  }

  return (
    <article className="group card overflow-hidden transition hover:shadow-md">
      <Link to={`/products/${product.id}`} aria-label={`View ${product.name}`}>
        <div className="relative aspect-square overflow-hidden bg-gray-50">
          <img
            src={product.imageUrl || 'https://placehold.co/400x400/f3f4f6/9ca3af?text=No+Image'}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
          {discount && (
            <span className="absolute top-2 left-2 badge bg-red-100 text-red-700">
              -{discount}%
            </span>
          )}
          {outOfStock && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/70">
              <Badge variant="danger">Out of Stock</Badge>
            </div>
          )}
        </div>
        <div className="p-4">
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">{product.category}</p>
          <h3 className="font-semibold text-gray-900 leading-snug">{truncate(product.name, 55)}</h3>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-lg font-bold text-gray-900">{formatPrice(product.price)}</span>
            {product.comparePrice && (
              <span className="text-sm text-gray-400 line-through">{formatPrice(product.comparePrice)}</span>
            )}
          </div>
        </div>
      </Link>
      <div className="px-4 pb-4">
        <Button
          className="w-full"
          size="sm"
          disabled={outOfStock || !user}
          onClick={handleAddToCart}
          aria-label={`Add ${product.name} to cart`}
        >
          {outOfStock ? 'Out of Stock' : !user ? 'Sign in to buy' : 'Add to Cart'}
        </Button>
      </div>
    </article>
  );
}
