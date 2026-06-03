'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Package, ShoppingBag, Users, DollarSign, TrendingUp, Eye } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

interface Stats {
  totalProducts: number;
  totalOrders: number;
  totalUsers: number;
  totalRevenue: number;
  recentOrders: any[];
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    async function loadStats() {
      try {
        const [products, orders, users] = await Promise.all([
          fetch('/api/products?limit=1').then(r => r.json()),
          fetch('/api/orders?limit=5').then(r => r.json()),
          fetch('/api/users?limit=1').then(r => r.json()).catch(() => ({ total: 0 })),
        ]);
        const revenue = (orders.orders || []).reduce((sum: number, o: any) => sum + (o.total || 0), 0);
        setStats({
          totalProducts: products.total || 0,
          totalOrders: orders.total || 0,
          totalUsers: users.total || 0,
          totalRevenue: revenue,
          recentOrders: orders.orders || [],
        });
      } catch { }
    }
    loadStats();
  }, []);

  const cards = [
    { label: 'Total Products', value: stats?.totalProducts ?? '—', icon: Package, color: 'bg-blue-50 text-blue-600', link: '/admin/products' },
    { label: 'Total Orders', value: stats?.totalOrders ?? '—', icon: ShoppingBag, color: 'bg-green-50 text-green-600', link: '/admin/orders' },
    { label: 'Total Users', value: stats?.totalUsers ?? '—', icon: Users, color: 'bg-purple-50 text-purple-600', link: '/admin/users' },
    { label: 'Revenue', value: stats ? formatPrice(stats.totalRevenue) : '—', icon: DollarSign, color: 'bg-amber-50 text-amber-600', link: '/admin/orders' },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-[#1a1a1a]">Dashboard Overview</h2>
        <Link href="/admin/products/new" className="bg-[#1a1a1a] text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-[#c8a96e] transition-colors">
          + Add Product
        </Link>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map(c => (
          <Link key={c.label} href={c.link} className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow">
            <div className={`w-10 h-10 rounded-lg ${c.color} flex items-center justify-center mb-3`}>
              <c.icon size={20} />
            </div>
            <p className="text-2xl font-black text-[#1a1a1a]">{c.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{c.label}</p>
          </Link>
        ))}
      </div>

      {/* Recent orders */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="font-semibold text-[#1a1a1a]">Recent Orders</h3>
          <Link href="/admin/orders" className="text-xs text-[#c8a96e] hover:underline">View All</Link>
        </div>
        {!stats || stats.recentOrders.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">No orders yet</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {['Order #', 'Customer', 'Total', 'Status', 'Date', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders.map((order: any) => (
                <tr key={order._id} className="border-t border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-xs">{order.orderNumber}</td>
                  <td className="px-4 py-3 text-gray-600">{order.shippingAddress?.fullName}</td>
                  <td className="px-4 py-3 font-semibold text-[#c8a96e]">{formatPrice(order.total)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      order.orderStatus === 'delivered' ? 'bg-green-100 text-green-700' :
                      order.orderStatus === 'shipped' ? 'bg-blue-100 text-blue-700' :
                      order.orderStatus === 'cancelled' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>{order.orderStatus}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{new Date(order.createdAt).toLocaleDateString('en-PK')}</td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/orders/${order._id}`} className="text-[#c8a96e] hover:underline text-xs">View</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
