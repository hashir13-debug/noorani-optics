'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';

export default function AccountPage() {
  const { user, logout } = useAuthStore();
  const cartCount = useCartStore(s => s.count());
  const router = useRouter();

  useEffect(() => {
    if (!user) router.push('/auth/login');
  }, [user, router]);

  if (!user) return null;

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '32px 16px 60px' }}>
      <nav style={{ fontSize: 13, color: '#888', marginBottom: 24, display: 'flex', gap: 6 }}>
        <Link href="/" style={{ color: '#888', textDecoration: 'none' }}>Home</Link>
        <span>›</span>
        <span style={{ color: 'rgb(33,37,41)' }}>My Account</span>
      </nav>

      <div className="section-heading" style={{ marginBottom: 32 }}>
        <h1><strong>My Account</strong></h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: 32 }}>
        {/* Sidebar */}
        <div>
          {/* Profile card */}
          <div style={{ background: '#ba252f', borderRadius: 10, padding: '24px 16px', textAlign: 'center', marginBottom: 16, color: '#fff' }}>
            <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', border: '3px solid rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', fontSize: 24, fontWeight: 700 }}>
              {user.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <p style={{ fontWeight: 700, fontSize: 15, margin: '0 0 2px' }}>{user.name}</p>
            <p style={{ fontSize: 12, opacity: 0.8, margin: 0 }}>{user.email}</p>
          </div>

          {/* Nav links */}
          <div style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 8, overflow: 'hidden' }}>
            {[
              { href: '/account', label: 'My Account', icon: '👤' },
              { href: '/account/orders', label: 'My Orders', icon: '📦' },
              { href: '/cart', label: `Cart (${cartCount})`, icon: '🛒' },
              { href: '/tryon', label: 'Virtual Try-On', icon: '👓' },
            ].map((item, i) => (
              <Link key={item.href} href={item.href}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', textDecoration: 'none', color: 'rgb(33,37,41)', borderTop: i > 0 ? '1px solid #f5f5f5' : 'none', fontSize: 14, fontWeight: 500 }}>
                <span>{item.icon}</span>
                {item.label}
              </Link>
            ))}
            <button onClick={logout}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', width: '100%', textAlign: 'left', background: 'none', border: 'none', borderTop: '1px solid #f5f5f5', cursor: 'pointer', color: '#ba252f', fontSize: 14, fontWeight: 600, fontFamily: 'inherit' }}>
              <span>🚪</span>
              Logout
            </button>
          </div>
        </div>

        {/* Main content */}
        <div>
          {/* Welcome */}
          <div style={{ background: '#fff8f8', border: '1px solid #ffe0e0', borderRadius: 8, padding: '20px', marginBottom: 20 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 6px', color: 'rgb(33,37,41)' }}>Welcome back, {user.name}! 👋</h2>
            <p style={{ fontSize: 13, color: '#777', margin: 0 }}>Manage your account, track orders, and try on glasses virtually.</p>
          </div>

          {/* Quick actions */}
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: 'rgb(33,37,41)' }}>Quick Actions</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 14, marginBottom: 28 }}>
            {[
              { href: '/shop', icon: '🛍️', title: 'Browse Products', desc: 'Explore our full collection' },
              { href: '/tryon', icon: '👓', title: 'Virtual Try-On', desc: 'Try glasses using AI camera' },
              { href: '/cart', icon: '🛒', title: 'View Cart', desc: `${cartCount} item(s) in cart` },
              { href: '/checkout', icon: '💳', title: 'Checkout', desc: 'Complete your purchase' },
            ].map(item => (
              <Link key={item.href} href={item.href}
                style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '16px', background: '#f9f9f9', borderRadius: 8, border: '1px solid #f0f0f0', textDecoration: 'none' }}>
                <span style={{ fontSize: 28 }}>{item.icon}</span>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 700, margin: '0 0 2px', color: 'rgb(33,37,41)' }}>{item.title}</p>
                  <p style={{ fontSize: 12, color: '#888', margin: 0 }}>{item.desc}</p>
                </div>
              </Link>
            ))}
          </div>

          {/* Account details */}
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: 'rgb(33,37,41)' }}>Account Details</h3>
          <div style={{ background: '#f9f9f9', borderRadius: 8, border: '1px solid #f0f0f0', overflow: 'hidden' }}>
            {[
              { label: 'Full Name', value: user.name },
              { label: 'Email Address', value: user.email },
              { label: 'Account Type', value: user.role === 'admin' ? 'Administrator' : 'Customer' },
            ].map((row, i) => (
              <div key={row.label} style={{ display: 'flex', padding: '12px 16px', borderTop: i > 0 ? '1px solid #eee' : 'none' }}>
                <span style={{ width: 140, fontSize: 13, fontWeight: 600, color: '#888', flexShrink: 0 }}>{row.label}</span>
                <span style={{ fontSize: 14, color: 'rgb(33,37,41)' }}>{row.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
