import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCartStore } from '../context/CartContext';
import { createOrder } from '../api/orders';
import { CheckoutForm } from '../components/checkout/CheckoutForm';
import { formatPrice } from '../lib/utils';
import type { ShippingAddressInput } from '../lib/validators';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, totalPrice } = useCartStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!user) { navigate('/login'); return null; }
  if (!items.length) { navigate('/cart'); return null; }

  async function handleSubmit(address: ShippingAddressInput) {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const orderId = await createOrder(
        user.uid,
        items.map((i) => ({
          productId: i.productId,
          name: i.name,
          price: i.price,
          imageUrl: i.imageUrl,
          quantity: i.quantity,
        })),
        { ...address, line2: address.line2 ?? '' }
      );
      navigate(`/orders?new=${orderId}`);
    } catch (e) {
      setError('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container py-10 page-enter">
      <h1 className="section-title mb-8">Checkout</h1>
      <div className="grid lg:grid-cols-5 gap-8">
        {/* Form */}
        <div className="lg:col-span-3 card p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Shipping Address</h2>
          {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <CheckoutForm onSubmit={handleSubmit} loading={loading} />
        </div>

        {/* Order Review */}
        <aside className="lg:col-span-2 card p-6 h-fit sticky top-20" aria-label="Order review">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Order</h2>
          <ul role="list" className="space-y-3 mb-4 max-h-72 overflow-y-auto">
            {items.map((item) => (
              <li key={item.productId} className="flex items-center gap-3">
                <img src={item.imageUrl} alt={item.name} className="h-12 w-12 rounded-lg object-cover border border-gray-100" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                  <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                </div>
                <p className="text-sm font-semibold text-gray-900">{formatPrice(item.price * item.quantity)}</p>
              </li>
            ))}
          </ul>
          <div className="border-t border-gray-100 pt-4 flex justify-between font-bold text-gray-900">
            <span>Total</span>
            <span>{formatPrice(totalPrice())}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
