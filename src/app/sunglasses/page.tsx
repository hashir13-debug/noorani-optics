'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProductCard, { type Product } from '@/components/shop/ProductCard';

export default function SunglassesPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const limit = 16;

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products?type=sunglasses&limit=${limit}&page=${page}&sort=-createdAt`)
      .then(r => r.json())
      .then(d => { setProducts(d.products || []); setTotal(d.total || 0); setLoading(false); })
      .catch(() => setLoading(false));
  }, [page]);

  const pages = Math.ceil(total / limit);

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 16px 60px' }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 26, fontWeight: 900, color: 'rgb(33,37,41)', margin: '0 0 6px' }}>Sunglasses</h1>
        <p style={{ fontSize: 14, color: '#666', margin: '0 0 16px' }}>UV Protected | Gradient Tinted | Polarized Filters</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {[['All Sunglasses', '/sunglasses'], ['Men', '/sunglasses/men'], ['Women', '/sunglasses/women']].map(([l, h]) => (
            <Link key={h} href={h} style={{ padding: '6px 16px', border: '1px solid #ddd', borderRadius: 20, fontSize: 13, textDecoration: 'none', color: 'rgb(33,37,41)', fontWeight: 600 }}>{l}</Link>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} style={{ background: '#f5f5f5', borderRadius: 4, height: 320, animation: 'pulse 1.5s infinite' }} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0', color: '#aaa' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🕶️</div>
          <p style={{ fontSize: 16, fontWeight: 600, color: '#666' }}>No sunglasses found</p>
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
            {products.map(p => <ProductCard key={p._id} product={p} />)}
          </div>

          {pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 32, flexWrap: 'wrap' }}>
              {page > 1 && (
                <button onClick={() => setPage(p => p - 1)}
                  style={{ padding: '8px 16px', border: '1px solid #ddd', borderRadius: 4, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', background: '#fff' }}>
                  ← Prev
                </button>
              )}
              {Array.from({ length: pages }).map((_, i) => (
                <button key={i} onClick={() => setPage(i + 1)}
                  style={{ width: 36, height: 36, borderRadius: 4, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', border: '1px solid', borderColor: page === i+1 ? '#ba252f' : '#ddd', background: page === i+1 ? '#ba252f' : '#fff', color: page === i+1 ? '#fff' : 'rgb(33,37,41)' }}>
                  {i + 1}
                </button>
              ))}
              {page < pages && (
                <button onClick={() => setPage(p => p + 1)}
                  style={{ padding: '8px 16px', border: '1px solid #ddd', borderRadius: 4, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', background: '#fff' }}>
                  Next →
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
