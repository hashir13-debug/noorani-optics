'use client';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get('order');

  return (
    <div style={{ maxWidth: 520, margin: '0 auto', padding: '60px 16px', textAlign: 'center' }}>
      <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#f0fdf4', border: '3px solid #16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      </div>

      <h1 style={{ fontSize: 26, fontWeight: 900, color: 'rgb(33,37,41)', marginBottom: 8 }}>Order Placed Successfully!</h1>

      {orderNumber && (
        <p style={{ fontSize: 14, color: '#777', marginBottom: 6 }}>
          Order Number: <strong style={{ color: '#ba252f' }}>#{orderNumber}</strong>
        </p>
      )}

      <p style={{ fontSize: 14, color: '#888', marginBottom: 24, lineHeight: 1.6 }}>
        Thank you for your order! We will contact you shortly via WhatsApp/SMS to confirm your delivery details.
      </p>

      <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '16px', marginBottom: 24, textAlign: 'left' }}>
        <p style={{ fontSize: 13, color: '#166534', fontWeight: 600, margin: '0 0 6px' }}>What happens next?</p>
        {['We will confirm your order via WhatsApp/SMS within 1-2 hours.', 'Your order will be packed and dispatched same day or next day.', 'Delivery within 1-4 working days across Pakistan.', 'Free delivery — no extra charges!'].map((s, i) => (
          <p key={i} style={{ fontSize: 13, color: '#166534', margin: '4px 0 0', display: 'flex', gap: 6 }}>
            <span>✓</span>{s}
          </p>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link href="/shop"
          style={{ background: '#ba252f', color: '#fff', padding: '12px 28px', borderRadius: 4, textDecoration: 'none', fontWeight: 700, fontSize: 14 }}>
          Continue Shopping
        </Link>
        <Link href="/account/orders"
          style={{ border: '2px solid #ba252f', color: '#ba252f', padding: '12px 28px', borderRadius: 4, textDecoration: 'none', fontWeight: 700, fontSize: 14 }}>
          My Orders
        </Link>
      </div>

      <p style={{ marginTop: 24, fontSize: 13, color: '#aaa' }}>
        Need help?{' '}
        <a href="https://wa.me/923225705757" target="_blank" rel="noreferrer" style={{ color: '#ba252f', textDecoration: 'none', fontWeight: 600 }}>
          WhatsApp us
        </a>
      </p>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div style={{ textAlign: 'center', padding: 80 }}>Loading...</div>}>
      <OrderSuccessContent />
    </Suspense>
  );
}
