'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProductCard, { type Product } from '@/components/shop/ProductCard';
import { CONTACT_LENSES } from '@/lib/ainak-data';

export default function ContactLensesPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 16;

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products?type=contact-lenses&limit=${limit}&page=${page}&sort=-createdAt`)
      .then(r => r.json())
      .then(d => { setProducts(d.products || []); setTotal(d.total || 0); setLoading(false); })
      .catch(() => setLoading(false));
  }, [page]);

  const pages = Math.ceil(total / limit);

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 16px 60px' }}>
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 900, color: 'rgb(33,37,41)', margin: '0 0 8px' }}>Contact Lenses</h1>
        <p style={{ fontSize: 15, color: '#666', margin: '0 0 16px' }}>Colored Lenses | Branded Contact Lenses | Transparent Lenses</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {[['All Lenses', '/contact-lenses'], ['Colored', '/contact-lenses?type=colored'], ['Transparent', '/contact-lenses?type=transparent']].map(([l, h]) => (
            <Link key={h} href={h} style={{ padding: '6px 16px', border: '1px solid #ddd', borderRadius: 20, fontSize: 13, textDecoration: 'none', color: 'rgb(33,37,41)', fontWeight: 600 }}>{l}</Link>
          ))}
        </div>
      </div>

      {/* Static brand showcase from ainak-data */}
      {!loading && products.length === 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 40 }}>
          {CONTACT_LENSES.map(lens => (
            <Link key={lens.slug} href={`/product/${lens.slug}`}
              style={{ textDecoration: 'none', display: 'block', border: '1px solid #f0f0f0', borderRadius: 4, padding: '16px 8px', textAlign: 'center' }}
              onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,.08)')}
              onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}>
              <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={lens.localImg} alt={lens.name}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
              </div>
              <span style={{ display: 'block', color: 'rgb(98,98,98)', fontWeight: 700, fontSize: 15, textTransform: 'uppercase', marginTop: 10 }}>{lens.name}</span>
              <strong style={{ display: 'block', fontSize: 15, fontWeight: 900, color: 'rgb(33,37,41)', marginTop: 4 }}>{lens.price}</strong>
            </Link>
          ))}
        </div>
      )}

      {/* Dynamic products from API */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} style={{ background: '#f5f5f5', borderRadius: 4, height: 300 }} />
          ))}
        </div>
      ) : products.length > 0 ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
            {products.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
          {pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 32, flexWrap: 'wrap' }}>
              {page > 1 && <button onClick={() => setPage(p => p - 1)} style={{ padding: '8px 16px', border: '1px solid #ddd', borderRadius: 4, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', background: '#fff' }}>← Prev</button>}
              {Array.from({ length: pages }).map((_, i) => (
                <button key={i} onClick={() => setPage(i + 1)}
                  style={{ width: 36, height: 36, borderRadius: 4, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', border: '1px solid', borderColor: page===i+1?'#ba252f':'#ddd', background: page===i+1?'#ba252f':'#fff', color: page===i+1?'#fff':'rgb(33,37,41)' }}>
                  {i + 1}
                </button>
              ))}
              {page < pages && <button onClick={() => setPage(p => p + 1)} style={{ padding: '8px 16px', border: '1px solid #ddd', borderRadius: 4, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', background: '#fff' }}>Next →</button>}
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
