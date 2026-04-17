import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchUserOrders } from '../api/orders';
import { formatPrice, formatDate, statusColor } from '../lib/utils';
import { Spinner } from '../components/ui/Spinner';
import { Button } from '../components/ui/Button';
import type { Order } from '../types';

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [params] = useSearchParams();
  const newOrderId = params.get('new');

  useEffect(() => {
    if (!user) return;
    fetchUserOrders(user.uid).then((o) => { setOrders(o); setLoading(false); });
  }, [user]);

  if (!user) return <div className="page-container py-20 text-center"><p>Please <Link to="/login" className="text-blue-600 hover:underline">sign in</Link> to view orders.</p></div>;

  return (
    <div className="page-container py-10 page-enter">
      <h1 className="section-title mb-6">My Orders</h1>

      {newOrderId && (
        <div role="alert" className="mb-6 flex items-center gap-3 rounded-xl bg-green-50 border border-green-200 p-4">
          <span className="text-2xl" aria-hidden="true">✅</span>
          <div>
            <p className="font-semibold text-green-800">Order placed successfully!</p>
            <p className="text-sm text-green-600">Order ID: <code className="font-mono">{newOrderId}</code></p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20" role="status" aria-label="Loading orders"><Spinner className="h-8 w-8 text-blue-600" /></div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500 mb-4">You haven't placed any orders yet.</p>
          <Button to="/products">Start Shopping</Button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article key={order.id} className="card p-6" aria-label={`Order ${order.id}`}>
              <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                <div>
                  <p className="text-xs text-gray-400 mb-1">Order ID</p>
                  <p className="font-mono text-sm font-semibold text-gray-900">{order.id}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400 mb-1">{formatDate(order.createdAt)}</p>
                  <span className={`badge ${statusColor(order.status)} capitalize`}>{order.status}</span>
                </div>
              </div>

              {/* Items */}
              <ul className="divide-y divide-gray-50 mb-4" role="list" aria-label="Order items">
                {order.items.map((item) => (
                  <li key={item.productId} className="flex items-center gap-3 py-2">
                    <img src={item.imageUrl} alt={item.name} className="h-10 w-10 rounded object-cover border border-gray-100" />
                    <p className="flex-1 text-sm text-gray-700">{item.name} × {item.quantity}</p>
                    <p className="text-sm font-semibold text-gray-900">{formatPrice(item.price * item.quantity)}</p>
                  </li>
                ))}
              </ul>

              <div className="flex justify-between text-sm font-bold text-gray-900 border-t border-gray-100 pt-3">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>

              <div className="mt-3 text-xs text-gray-400">
                Ship to: {order.shippingAddress.name}, {order.shippingAddress.city}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
