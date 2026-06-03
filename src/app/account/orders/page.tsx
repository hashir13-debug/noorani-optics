'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';

interface Order {
  _id: string;
  createdAt: string;
  total: number;
  status: string;
  items: { name: string; quantity: number; price: number }[];
}

export default function OrdersPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { router.push('/auth/login'); return; }
    fetch('/api/orders?mine=1')
      .then(r => r.json())
      .then(d => { setOrders(d.orders || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [user, router]);

  if (!user) return null;

  const statusColor = (s: string) => {
    if (s === 'delivered') return '#16a34a';
    if (s === 'cancelled') return '#dc2626';
    if (s === 'processing') return '#2563eb';
    return '#d97706';
  };

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '32px 16px 60px' }}>
      <nav style={{ fontSize: 13, color: '#888', marginBottom: 24, display: 'flex', gap: 6 }}>
        <Link href="/" style={{ color: '#888', textDecoration: 'none' }}>Home</Link>
        <span>›</span>
        <Link href="/account" style={{ color: '#888', textDecoration: 'none' }}>My Account</Link>
        <span>›</span>
        <span style={{ color: 'rgb(33,37,41)' }}>My Orders</span>
      </nav>

      <div className="section-heading" style={{ marginBottom: 32 }}>
        <h1><strong>My Orders</strong></h1>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: 100, borderRadius: 8 }} />)}
        </div>
      ) : orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 16px', background: '#f9f9f9', borderRadius: 10, border: '1px solid #f0f0f0' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📦</div>
          <h3 style={{ fontWeight: 700, marginBottom: 8, color: 'rgb(33,37,41)' }}>No orders yet</h3>
          <p style={{ fontSize: 14, color: '#777', marginBottom: 20 }}>Start shopping and your orders will appear here.</p>
          <Link href="/shop" style={{ background: '#ba252f', color: '#fff', padding: '11px 28px', borderRadius: 4, textDecoration: 'none', fontWeight: 700, fontSize: 14 }}>
            Browse Products
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {orders.map(order => (
            <div key={order._id} style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 8, overflow: 'hidden' }}>
              <div style={{ padding: '14px 18px', background: '#f9f9f9', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 700, margin: '0 0 2px', color: 'rgb(33,37,41)' }}>Order #{order._id.slice(-8).toUpperCase()}</p>
                  <p style={{ fontSize: 12, color: '#888', margin: 0 }}>{new Date(order.createdAt).toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span style={{ background: statusColor(order.status), color: '#fff', fontSize: 12, fontWeight: 700, padding: '3px 10px', borderRadius: 20, textTransform: 'capitalize' }}>
                    {order.status || 'Pending'}
                  </span>
                  <strong style={{ fontSize: 15, fontWeight: 900, color: 'rgb(33,37,41)' }}>Rs {order.total?.toLocaleString()}</strong>
                </div>
              </div>
              <div style={{ padding: '14px 18px' }}>
                {(order.items || []).slice(0, 3).map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#555', padding: '3px 0' }}>
                    <span>{item.name} × {item.quantity}</span>
                    <span style={{ fontWeight: 600 }}>Rs {(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
                {(order.items || []).length > 3 && (
                  <p style={{ fontSize: 12, color: '#aaa', margin: '4px 0 0' }}>+{order.items.length - 3} more items</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
