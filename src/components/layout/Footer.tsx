import { Link } from 'react-router-dom';

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-gray-100 bg-white mt-16" role="contentinfo">
      <div className="page-container py-10">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <div className="col-span-2 sm:col-span-1">
            <p className="font-bold text-lg text-gray-900">
              <span className="text-blue-600">Shop</span>Sphere
            </p>
            <p className="mt-2 text-sm text-gray-500 leading-relaxed">
              Modern retail for the digital age. Quality products, fast delivery.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Shop</h3>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link to="/products" className="hover:text-gray-700 transition">All Products</Link></li>
              <li><Link to="/products?category=electronics" className="hover:text-gray-700 transition">Electronics</Link></li>
              <li><Link to="/products?category=clothing" className="hover:text-gray-700 transition">Clothing</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Account</h3>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link to="/login" className="hover:text-gray-700 transition">Sign In</Link></li>
              <li><Link to="/register" className="hover:text-gray-700 transition">Register</Link></li>
              <li><Link to="/orders" className="hover:text-gray-700 transition">My Orders</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Info</h3>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><span>Cash on Delivery</span></li>
              <li><span>Free returns</span></li>
              <li><span>Secure checkout</span></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-gray-100 pt-6 text-center text-xs text-gray-400">
          © {year} ShopSphere. Built on Google Cloud.
        </div>
      </div>
    </footer>
  );
}
