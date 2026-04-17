import { NavLink, Link } from 'react-router-dom';
import { type ReactNode } from 'react';

interface AdminLayoutProps { children: ReactNode }

const nav = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/orders', label: 'Orders' },
];

export function AdminLayout({ children }: AdminLayoutProps) {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
    }`;

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      {/* Sidebar */}
      <aside className="hidden md:flex w-56 flex-shrink-0 flex-col gap-1 border-r border-gray-100 bg-white px-3 py-6" aria-label="Admin navigation">
        <p className="px-3 mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">Admin Panel</p>
        {nav.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className={linkClass}>{n.label}</NavLink>
        ))}
        <hr className="my-3 border-gray-100" />
        <Link to="/" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-500 hover:bg-gray-50 transition">
          ← Back to Store
        </Link>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden w-full border-b border-gray-100 bg-white px-4 py-2 flex gap-4 overflow-x-auto">
        {nav.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) =>
            `whitespace-nowrap text-sm font-medium pb-1 transition border-b-2 ${isActive ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-600'}`
          }>{n.label}</NavLink>
        ))}
      </div>

      <main className="flex-1 p-6 bg-gray-50" aria-label="Admin content">{children}</main>
    </div>
  );
}
