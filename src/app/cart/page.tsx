'use client';
import { useCartStore } from '@/store/cartStore';
import Link from 'next/link';

export default function CartPage() {
  const { items, removeItem, updateQty, total } = useCartStore();
  const subtotal = total();

  if (items.length === 0) return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: '80px 16px', textAlign: 'center' }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>🛒</div>
      <h2 style={{ fontSize: 20, fontWeight: 700, color: 'rgb(33,37,41)', marginBottom: 8 }}>Your cart is empty</h2>
      <p style={{ fontSize: 14, color: '#888', marginBottom: 24 }}>Add some awesome glasses to your cart!</p>
      <Link href="/shop" style={{ display: 'inline-block', background: '#ba252f', color: '#fff', padding: '12px 32px', borderRadius: 4, textDecoration: 'none', fontWeight: 700, fontSize: 15 }}>
        Continue Shopping
      </Link>
    </div>
  );

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 16px 60px' }}>
      <h1 style={{ fontSize: 22, fontWeight: 900, color: 'rgb(33,37,41)', marginBottom: 24 }}>
        Shopping Cart <span style={{ fontSize: 15, fontWeight: 400, color: '#888' }}>({items.length} item{items.length !== 1 ? 's' : ''})</span>
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24 }}>
        {/* Cart items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {items.map(item => (
            <div key={item.id} style={{ display: 'flex', gap: 14, background: '#fff', border: '1px solid #f0f0f0', borderRadius: 6, padding: '14px', alignItems: 'flex-start' }}>
              <Link href={`/product/${item.slug}`} style={{ flexShrink: 0 }}>
                <div style={{ width: 90, height: 90, background: '#f9f9f9', borderRadius: 6, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 4 }} onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
                </div>
              </Link>
              <div style={{ flex: 1, minWidth: 0 }}>
                <Link href={`/product/${item.slug}`} style={{ fontSize: 14, fontWeight: 600, color: 'rgb(33,37,41)', textDecoration: 'none', display: 'block', textTransform: 'uppercase', lineHeight: 1.3, marginBottom: 5 }}>
                  {item.name}
                </Link>
                <p style={{ fontSize: 16, fontWeight: 900, color: 'rgb(33,37,41)', margin: '0 0 10px' }}>
                  Rs {((item.salePrice ?? item.price)).toLocaleString()}
                  {item.salePrice && item.salePrice < item.price && (
                    <span style={{ fontSize: 12, color: '#bbb', textDecoration: 'line-through', marginLeft: 8, fontWeight: 400 }}>
                      Rs {item.price.toLocaleString()}
                    </span>
                  )}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #ddd', borderRadius: 4, overflow: 'hidden' }}>
                    <button onClick={() => updateQty(item.id, item.quantity - 1)}
                      style={{ width: 32, height: 32, background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, color: '#555', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>−</button>
                    <span style={{ width: 32, textAlign: 'center', fontSize: 14, fontWeight: 600 }}>{item.quantity}</span>
                    <button onClick={() => updateQty(item.id, item.quantity + 1)}
                      style={{ width: 32, height: 32, background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, color: '#555', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: 'rgb(33,37,41)' }}>
                      Rs {((item.salePrice ?? item.price) * item.quantity).toLocaleString()}
                    </span>
                    <button onClick={() => removeItem(item.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#aaa', padding: 4, display: 'flex', alignItems: 'center' }}
                      onMouseEnter={e => (e.currentTarget.style.color = '#ba252f')}
                      onMouseLeave={e => (e.currentTarget.style.color = '#aaa')}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div>
          <div style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 6, padding: '20px', position: 'sticky', top: 24 }}>
            <h2 style={{ fontSize: 15, fontWeight: 700, color: 'rgb(33,37,41)', marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid #f0f0f0' }}>Order Summary</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                <span style={{ color: '#777' }}>Subtotal ({items.length} items)</span>
                <span style={{ fontWeight: 600 }}>Rs {subtotal.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                <span style={{ color: '#777' }}>Delivery</span>
                <span style={{ color: '#16a34a', fontWeight: 600 }}>FREE</span>
              </div>
            </div>

            <div style={{ borderTop: '2px solid #f0f0f0', paddingTop: 14, marginBottom: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 16, fontWeight: 700 }}>Total</span>
              <strong style={{ fontSize: 20, fontWeight: 900, color: 'rgb(33,37,41)' }}>Rs {subtotal.toLocaleString()}</strong>
            </div>

            <Link href="/checkout"
              style={{ display: 'block', width: '100%', background: '#ba252f', color: '#fff', textAlign: 'center', padding: '13px', borderRadius: 4, textDecoration: 'none', fontWeight: 700, fontSize: 15, boxSizing: 'border-box' }}>
              Proceed to Checkout
            </Link>

            <Link href="/shop"
              style={{ display: 'block', textAlign: 'center', marginTop: 10, color: '#888', fontSize: 13, textDecoration: 'none' }}>
              ← Continue Shopping
            </Link>

            <div style={{ marginTop: 16, background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 6, padding: '10px 12px', display: 'flex', gap: 8, alignItems: 'center', fontSize: 12, color: '#166534' }}>
              <span>🚚</span>
              <span>Free delivery across Pakistan!</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 14 }}>
              {[['🔒', 'Secure'], ['🔄', '7-Day Return'], ['✅', 'Authentic']].map(([icon, label]) => (
                <div key={label} style={{ textAlign: 'center', padding: '8px 4px', background: '#f9f9f9', borderRadius: 4, border: '1px solid #f0f0f0' }}>
                  <div style={{ fontSize: 16 }}>{icon}</div>
                  <p style={{ fontSize: 9, fontWeight: 600, margin: '3px 0 0', color: '#777' }}>{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
