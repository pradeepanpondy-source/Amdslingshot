import { useAuth } from '../../context/AuthContext';
import { useCartStore } from '../../context/CartContext';
import { formatPrice } from '../../lib/utils';
import { Button } from '../ui/Button';
import type { CartItem as CartItemType } from '../../types';

interface CartItemProps { item: CartItemType }

export function CartItem({ item }: CartItemProps) {
  const { user } = useAuth();
  const { updateQty, remove } = useCartStore();

  function handleQty(delta: number) {
    if (!user) return;
    updateQty(user.uid, item.productId, item.quantity + delta);
  }

  return (
    <li className="flex gap-4 py-4">
      <img
        src={item.imageUrl || 'https://placehold.co/80x80/f3f4f6/9ca3af?text=Item'}
        alt={item.name}
        className="h-20 w-20 rounded-lg object-cover border border-gray-100 flex-shrink-0"
      />
      <div className="flex flex-1 flex-col gap-1 min-w-0">
        <p className="font-medium text-gray-900 truncate">{item.name}</p>
        <p className="text-sm font-bold text-gray-900">{formatPrice(item.price)}</p>

        <div className="mt-auto flex items-center gap-3">
          {/* Quantity stepper */}
          <div className="flex items-center rounded-lg border border-gray-200 overflow-hidden" role="group" aria-label="Quantity">
            <button
              onClick={() => handleQty(-1)}
              className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition"
              aria-label="Decrease quantity"
              disabled={item.quantity <= 1}
            >−</button>
            <span className="w-8 text-center text-sm font-semibold" aria-live="polite">{item.quantity}</span>
            <button
              onClick={() => handleQty(1)}
              className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition"
              aria-label="Increase quantity"
              disabled={item.quantity >= item.stock}
            >+</button>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => user && remove(user.uid, item.productId)}
            aria-label={`Remove ${item.name} from cart`}
            className="text-red-500 hover:bg-red-50 hover:text-red-700"
          >
            Remove
          </Button>
        </div>
      </div>
      <p className="text-sm font-semibold text-gray-900 flex-shrink-0">
        {formatPrice(item.price * item.quantity)}
      </p>
    </li>
  );
}
