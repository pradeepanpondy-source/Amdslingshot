import { useEffect, useState } from 'react';
import { fetchAdminStats } from '../../api/admin';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { formatPrice } from '../../lib/utils';
import { Spinner } from '../../components/ui/Spinner';
import type { AdminStats } from '../../types';

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="card p-6" aria-label={`${label}: ${value}`}>
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminStats().then((s) => { setStats(s); setLoading(false); });
  }, []);

  return (
    <AdminLayout>
      <div className="page-enter">
        <h1 className="section-title mb-6">Dashboard</h1>
        {loading ? (
          <div className="flex justify-center py-20" role="status" aria-label="Loading stats"><Spinner className="h-8 w-8 text-blue-600" /></div>
        ) : stats ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatCard label="Total Products" value={String(stats.totalProducts)} />
            <StatCard label="Total Orders" value={String(stats.totalOrders)} />
            <StatCard label="Revenue" value={formatPrice(stats.totalRevenue)} sub="excl. cancelled" />
            <StatCard label="Pending Orders" value={String(stats.pendingOrders)} sub="awaiting confirmation" />
          </div>
        ) : (
          <p className="text-gray-500">Failed to load stats.</p>
        )}
      </div>
    </AdminLayout>
  );
}
