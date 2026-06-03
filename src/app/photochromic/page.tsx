'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProductCard, { type Product } from '@/components/shop/ProductCard';

export default function PhotochromicPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 16;

  useEffect(() => {
    setLoading(true);
    // Load eyeglasses frames that can be fitted with photochromic/transition lenses
    fetch(`/api/products?type=eyeglasses&limit=${limit}&page=${page}&sort=-createdAt`)
      .then(r => r.json())
      .then(d => { setProducts(d.products || []); setTotal(d.total || 0); setLoading(false); })
      .catch(() => setLoading(false));
  }, [page]);

  const pages = Math.ceil(total / limit);

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '28px 16px 60px' }}>
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 900, color: 'rgb(33,37,41)', margin: '0 0 8px' }}>Photochromic / Transition Glasses</h1>
        <p style={{ fontSize: 14, color: '#666', margin: '0 0 16px' }}>Auto-darkening lenses — perfect indoors & outdoors</p>
      </div>

      {/* Info banner */}
      <div style={{ background: '#fff8f8', border: '1px solid #ffe0e0', borderRadius: 8, padding: '16px 20px', marginBottom: 24, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <span style={{ fontSize: 24, flexShrink: 0 }}>☀️</span>
        <div>
          <p style={{ fontWeight: 700, fontSize: 14, margin: '0 0 4px', color: 'rgb(33,37,41)' }}>What are Photochromic / Transition Lenses?</p>
          <p style={{ fontSize: 13, color: '#555', margin: 0, lineHeight: 1.6 }}>
            Photochromic lenses automatically darken in sunlight and become clear indoors. Any frame below can be fitted with photochromic lenses.
            Contact us on WhatsApp to order with photochromic lenses: <a href="https://wa.me/923225705757" style={{ color: '#ba252f', fontWeight: 600 }}>+92-322-5705757</a>
          </p>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
          {Array.from({ length: 8 }).map((_, i) => <div key={i} style={{ background: '#f5f5f5', borderRadius: 4, height: 320 }} />)}
        </div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
          <p style={{ fontSize: 48, marginBottom: 12 }}>👓</p>
          <p style={{ fontWeight: 600, color: '#666', marginBottom: 16 }}>No photochromic glasses found</p>
          <Link href="/eyeglasses" style={{ background: '#ba252f', color: '#fff', padding: '10px 24px', borderRadius: 4, textDecoration: 'none', fontWeight: 700 }}>Browse Eyeglasses</Link>
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
            {products.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
          {pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 32, flexWrap: 'wrap' }}>
              {page > 1 && <button onClick={() => setPage(p => p - 1)} style={{ padding: '8px 16px', border: '1px solid #ddd', borderRadius: 4, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', background: '#fff' }}>← Prev</button>}
              {Array.from({ length: Math.min(pages, 8) }).map((_, i) => (
                <button key={i} onClick={() => setPage(i + 1)}
                  style={{ width: 36, height: 36, borderRadius: 4, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', border: '1px solid', borderColor: page===i+1?'#ba252f':'#ddd', background: page===i+1?'#ba252f':'#fff', color: page===i+1?'#fff':'rgb(33,37,41)' }}>
                  {i + 1}
                </button>
              ))}
              {page < pages && <button onClick={() => setPage(p => p + 1)} style={{ padding: '8px 16px', border: '1px solid #ddd', borderRadius: 4, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', background: '#fff' }}>Next →</button>}
            </div>
          )}
        </>
      )}
    </div>
  );
}
