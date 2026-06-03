'use client';
import { useState } from 'react';
import { useCartStore } from '@/store/cartStore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';

const PROVINCES = ['Punjab', 'Sindh', 'KPK', 'Balochistan', 'Gilgit-Baltistan', 'AJK', 'Islamabad'];

export default function CheckoutPage() {
  const { items, total, clearCart } = useCartStore();
  const router = useRouter();
  const subtotal = total();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    fullName: '', phone: '', email: '', address: '', city: '', province: '',
    paymentMethod: 'cod', notes: '',
  });

  function set(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.fullName || !form.phone || !form.address || !form.city || !form.province) {
      toast.error('Please fill all required fields');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(i => ({ name: i.name, image: i.image, price: i.salePrice ?? i.price, quantity: i.quantity })),
          shippingAddress: { fullName: form.fullName, phone: form.phone, address: form.address, city: form.city, province: form.province },
          subtotal,
          shippingFee: 0,
          total: subtotal,
          paymentMethod: form.paymentMethod,
          guestEmail: form.email,
          notes: form.notes,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        clearCart();
        toast.success('Order placed successfully!');
        router.push(`/order-success?order=${data.orderNumber}`);
      } else {
        toast.error(data.error || 'Failed to place order');
      }
    } catch {
      toast.error('Something went wrong. Please try again.');
    }
    setLoading(false);
  }

  if (items.length === 0) {
    router.push('/cart');
    return null;
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', border: '1px solid #ddd', borderRadius: 4, padding: '10px 12px',
    fontSize: 14, fontFamily: 'Outfit, sans-serif', boxSizing: 'border-box',
  };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 16px 60px' }}>
      <nav style={{ fontSize: 13, color: '#888', marginBottom: 20, display: 'flex', gap: 6 }}>
        <Link href="/" style={{ color: '#888', textDecoration: 'none' }}>Home</Link>
        <span>›</span>
        <Link href="/cart" style={{ color: '#888', textDecoration: 'none' }}>Cart</Link>
        <span>›</span>
        <span style={{ color: 'rgb(33,37,41)' }}>Checkout</span>
      </nav>

      <h1 style={{ fontSize: 22, fontWeight: 900, color: 'rgb(33,37,41)', marginBottom: 24 }}>Checkout</h1>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24 }}>
          {/* Left: form */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Shipping */}
            <div style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 6, padding: '20px' }}>
              <h2 style={{ fontSize: 15, fontWeight: 700, color: 'rgb(33,37,41)', marginBottom: 16, paddingBottom: 10, borderBottom: '1px solid #f5f5f5' }}>Shipping Information</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 5, color: '#555' }}>Full Name *</label>
                  <input name="fullName" type="text" required value={form.fullName} onChange={set} style={inputStyle} placeholder="Enter your full name" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 5, color: '#555' }}>Phone Number *</label>
                  <input name="phone" type="tel" required value={form.phone} onChange={set} style={inputStyle} placeholder="03xx-xxxxxxx" />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 5, color: '#555' }}>Email (optional)</label>
                  <input name="email" type="email" value={form.email} onChange={set} style={inputStyle} placeholder="your@email.com" />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 5, color: '#555' }}>Full Address *</label>
                  <input name="address" type="text" required value={form.address} onChange={set} style={inputStyle} placeholder="House no., Street, Area, Mohalla" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 5, color: '#555' }}>City *</label>
                  <input name="city" type="text" required value={form.city} onChange={set} style={inputStyle} placeholder="e.g. Lahore" />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 5, color: '#555' }}>Province *</label>
                  <select name="province" required value={form.province} onChange={set} style={inputStyle}>
                    <option value="">Select Province</option>
                    {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Payment */}
            <div style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 6, padding: '20px' }}>
              <h2 style={{ fontSize: 15, fontWeight: 700, color: 'rgb(33,37,41)', marginBottom: 16, paddingBottom: 10, borderBottom: '1px solid #f5f5f5' }}>Payment Method</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { v: 'cod', l: 'Cash on Delivery', icon: '💵', desc: 'Pay when you receive your order' },
                  { v: 'bank_transfer', l: 'Bank Transfer (15% Off)', icon: '🏦', desc: 'Transfer to our bank account and get 15% discount' },
                ].map(m => (
                  <label key={m.v} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 6, border: `2px solid ${form.paymentMethod === m.v ? '#ba252f' : '#e0e0e0'}`, cursor: 'pointer', background: form.paymentMethod === m.v ? '#fff8f8' : '#fff', transition: 'all 0.15s' }}>
                    <input type="radio" name="paymentMethod" value={m.v} checked={form.paymentMethod === m.v} onChange={set} style={{ accentColor: '#ba252f' }} />
                    <span style={{ fontSize: 20 }}>{m.icon}</span>
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 700, margin: 0, color: 'rgb(33,37,41)' }}>{m.l}</p>
                      <p style={{ fontSize: 12, color: '#888', margin: 0 }}>{m.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 6, padding: '20px' }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 5, color: '#555' }}>Order Notes (optional)</label>
              <textarea name="notes" value={form.notes} onChange={set} rows={3}
                placeholder="Any special instructions for your order..."
                style={{ ...inputStyle, resize: 'vertical' }} />
            </div>
          </div>

          {/* Right: Order summary */}
          <div>
            <div style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 6, padding: '20px', position: 'sticky', top: 24 }}>
              <h2 style={{ fontSize: 15, fontWeight: 700, color: 'rgb(33,37,41)', marginBottom: 16, paddingBottom: 10, borderBottom: '1px solid #f5f5f5' }}>Order Summary</h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                {items.map(item => (
                  <div key={item.id} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <div style={{ width: 48, height: 48, background: '#f5f5f5', borderRadius: 4, overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 2 }} onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 11, fontWeight: 600, margin: 0, color: 'rgb(33,37,41)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textTransform: 'uppercase' }}>{item.name}</p>
                      <p style={{ fontSize: 11, color: '#888', margin: 0 }}>Qty: {item.quantity}</p>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, flexShrink: 0 }}>Rs {((item.salePrice ?? item.price) * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: '#777' }}>Subtotal</span>
                  <span style={{ fontWeight: 600 }}>Rs {subtotal.toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: '#777' }}>Delivery</span>
                  <span style={{ color: '#16a34a', fontWeight: 600 }}>FREE</span>
                </div>
                {form.paymentMethod === 'bank_transfer' && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#16a34a' }}>
                    <span>Bank Transfer Discount (15%)</span>
                    <span style={{ fontWeight: 600 }}>-Rs {Math.round(subtotal * 0.15).toLocaleString()}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid #f0f0f0', paddingTop: 10, marginTop: 4 }}>
                  <span style={{ fontSize: 16, fontWeight: 700 }}>Total</span>
                  <strong style={{ fontSize: 18, fontWeight: 900, color: 'rgb(33,37,41)' }}>
                    Rs {(form.paymentMethod === 'bank_transfer' ? Math.round(subtotal * 0.85) : subtotal).toLocaleString()}
                  </strong>
                </div>
              </div>

              <button type="submit" disabled={loading}
                style={{ width: '100%', marginTop: 16, background: loading ? '#ccc' : '#ba252f', color: '#fff', border: 'none', padding: '14px', borderRadius: 4, fontSize: 15, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit' }}>
                {loading ? 'Placing Order...' : 'Place Order'}
              </button>

              <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                {[['🔒', 'Secure'], ['🔄', '7-Day Return'], ['✅', '100% Authentic']].map(([icon, label]) => (
                  <div key={label} style={{ textAlign: 'center', padding: '6px 4px', background: '#f9f9f9', borderRadius: 4, border: '1px solid #f0f0f0' }}>
                    <div style={{ fontSize: 14 }}>{icon}</div>
                    <p style={{ fontSize: 9, fontWeight: 600, margin: '2px 0 0', color: '#777' }}>{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
