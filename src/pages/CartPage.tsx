import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCartStore } from '../context/CartContext';
import { formatPrice } from '../lib/utils';
import { CartItem } from '../components/cart/CartItem';
import { Button } from '../components/ui/Button';

export default function CartPage() {
  const { user } = useAuth();
  const { items, clear, totalItems, totalPrice } = useCartStore();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="page-container py-20 text-center page-enter">
        <h1 className="section-title mb-3">Your Cart</h1>
        <p className="text-gray-500 mb-6">Please sign in to view your cart.</p>
        <Button onClick={() => navigate('/login')}>Sign In</Button>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="page-container py-20 text-center page-enter">
        <svg className="mx-auto h-16 w-16 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4" />
        </svg>
        <h1 className="section-title mb-3">Your cart is empty</h1>
        <p className="text-gray-500 mb-6">Add some products to get started.</p>
        <Button to="/products">Browse Products</Button>
      </div>
    );
  }

  return (
    <div className="page-container py-10 page-enter">
      <div className="flex items-center justify-between mb-6">
        <h1 className="section-title">
          Shopping Cart <span className="text-gray-400 font-normal text-lg">({totalItems()} items)</span>
        </h1>
        <Button variant="ghost" size="sm" onClick={() => clear(user.uid)} className="text-red-500 hover:text-red-700 hover:bg-red-50">
          Clear Cart
        </Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 card px-4">
          <ul role="list" aria-label="Cart items" className="divide-y divide-gray-100">
            {items.map((item) => <CartItem key={item.productId} item={item} />)}
          </ul>
        </div>

        {/* Summary */}
        <aside className="card p-6 h-fit sticky top-20" aria-label="Order summary">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal ({totalItems()} items)</span>
              <span>{formatPrice(totalPrice())}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Shipping</span>
              <span className="text-green-600 font-medium">Free</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Payment</span>
              <span>Cash on Delivery</span>
            </div>
          </div>
          <div className="mt-4 border-t border-gray-100 pt-4 flex justify-between font-bold text-gray-900">
            <span>Total</span>
            <span>{formatPrice(totalPrice())}</span>
          </div>
          <Button className="w-full mt-6" onClick={() => navigate('/checkout')} aria-label="Proceed to checkout">
            Proceed to Checkout →
          </Button>
          <Link to="/products" className="mt-3 block text-center text-sm text-blue-600 hover:underline">
            Continue Shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
