import { useEffect, useState } from 'react';
import { adminFetchAllOrders, adminUpdateOrderStatus } from '../../api/admin';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { formatPrice, formatDate, statusColor } from '../../lib/utils';
import type { Order, OrderStatus } from '../../types';

const statuses: OrderStatus[] = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    adminFetchAllOrders().then((o) => { setOrders(o); setLoading(false); });
  }, []);

  async function handleStatusChange(orderId: string, status: OrderStatus) {
    setUpdating(orderId);
    await adminUpdateOrderStatus(orderId, status);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    setUpdating(null);
  }

  return (
    <AdminLayout>
      <div className="page-enter">
        <h1 className="section-title mb-6">Orders</h1>
        {loading ? (
          <div className="flex justify-center py-20"><Spinner className="h-8 w-8 text-blue-600" /></div>
        ) : (
          <div className="space-y-4">
            {orders.length === 0 && <p className="text-gray-400 text-center py-10">No orders yet.</p>}
            {orders.map((order) => (
              <article key={order.id} className="card p-5" aria-label={`Order ${order.id}`}>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div>
                    <p className="text-xs text-gray-400">Order ID</p>
                    <p className="font-mono text-sm font-semibold text-gray-900">{order.id}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400">{formatDate(order.createdAt)}</p>
                    <span className={`badge ${statusColor(order.status)} capitalize mt-1`}>{order.status}</span>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-3 mb-3 text-sm">
                  <div>
                    <p className="text-xs text-gray-400 mb-0.5">Customer</p>
                    <p className="text-gray-800 font-medium">{order.shippingAddress.name}</p>
                    <p className="text-gray-500 text-xs">{order.shippingAddress.city}, {order.shippingAddress.state}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-0.5">Items</p>
                    <p className="text-gray-800">{order.items.length} item(s)</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-0.5">Total</p>
                    <p className="font-bold text-gray-900">{formatPrice(order.total)}</p>
                  </div>
                </div>

                {/* Status update */}
                <div className="flex items-center gap-2 mt-2">
                  <label htmlFor={`status-${order.id}`} className="text-xs font-semibold text-gray-600">Update status:</label>
                  <select
                    id={`status-${order.id}`}
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                    disabled={updating === order.id}
                    className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50"
                    aria-label={`Change order ${order.id} status`}
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    ))}
                  </select>
                  {updating === order.id && <Spinner className="h-4 w-4 text-blue-600" />}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
