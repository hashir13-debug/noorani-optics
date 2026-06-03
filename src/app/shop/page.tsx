'use client';
import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard, { type Product } from '@/components/shop/ProductCard';

const BRANDS = ['Ray-Ban', 'Gucci', 'Prada', 'Tom Ford', 'Hugo Boss', 'Versace', 'Oakley', 'Cartier', 'Mont Blanc', 'Moscot', 'Maybach', 'Carrera'];

function ShopContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('-createdAt');
  const [brand, setBrand] = useState('');
  const [showFilter, setShowFilter] = useState(false);

  const search = searchParams.get('search') || '';
  const brandParam = searchParams.get('brand') || '';
  const typeParam = searchParams.get('type') || '';
  const genderParam = searchParams.get('gender') || '';

  useEffect(() => { setBrand(brandParam); setPage(1); }, [brandParam]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set('limit', '16');
    params.set('page', String(page));
    params.set('sort', sort);
    if (search) params.set('search', search);
    if (brand) params.set('brand', brand);
    if (typeParam) params.set('type', typeParam);
    if (genderParam) params.set('gender', genderParam);
    fetch(`/api/products?${params}`)
      .then(r => r.json())
      .then(d => { setProducts(d.products || []); setTotal(d.total || 0); setPages(d.pages || 1); setLoading(false); })
      .catch(() => setLoading(false));
  }, [search, brand, sort, page, typeParam, genderParam]);

  function pageTitle() {
    if (search) return `Search: "${search}"`;
    if (typeParam === 'sunglasses') return `${genderParam ? genderParam.charAt(0).toUpperCase()+genderParam.slice(1)+' ' : ''}Sunglasses`;
    if (typeParam === 'eyeglasses') return `${genderParam ? genderParam.charAt(0).toUpperCase()+genderParam.slice(1)+' ' : ''}Eyeglasses`;
    if (typeParam === 'photochromic') return 'Photochromic Glasses';
    if (brand) return `${brand.replace(/-/g,' ')} Glasses`;
    return 'All Eyewear';
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 16px 60px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 900, color: 'rgb(33,37,41)', margin: '0 0 2px', textTransform: 'capitalize' }}>{pageTitle()}</h1>
          <p style={{ fontSize: 13, color: '#888', margin: 0 }}>{total} products</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button onClick={() => setShowFilter(!showFilter)}
            style={{ background: 'none', border: '1px solid #ddd', padding: '7px 14px', borderRadius: 4, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 6 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/></svg>
            Filter
          </button>
          <select value={sort} onChange={e => { setSort(e.target.value); setPage(1); }}
            style={{ border: '1px solid #ddd', borderRadius: 4, padding: '7px 12px', fontSize: 13, fontFamily: 'inherit', outline: 'none', cursor: 'pointer' }}>
            <option value="-createdAt">Newest First</option>
            <option value="price">Price: Low to High</option>
            <option value="-price">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Filter panel */}
      {showFilter && (
        <div style={{ background: '#f9f9f9', border: '1px solid #eee', borderRadius: 6, padding: '16px 20px', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <p style={{ fontSize: 13, fontWeight: 700, margin: 0, textTransform: 'uppercase', letterSpacing: 0.5 }}>Filter by Brand</p>
            {brand && <button onClick={() => { setBrand(''); setPage(1); }} style={{ fontSize: 12, color: '#ba252f', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>Clear</button>}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {BRANDS.map(b => {
              const bSlug = b.toLowerCase().replace(/\s/g, '-');
              const active = brand === bSlug;
              return (
                <button key={b} onClick={() => { setBrand(active ? '' : bSlug); setPage(1); }}
                  style={{ padding: '5px 14px', fontSize: 13, borderRadius: 20, cursor: 'pointer', fontFamily: 'inherit', background: active ? '#ba252f' : '#fff', color: active ? '#fff' : '#444', border: `1px solid ${active ? '#ba252f' : '#ddd'}` }}>
                  {b}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
          {Array.from({ length: 16 }).map((_, i) => (
            <div key={i} style={{ background: '#f5f5f5', borderRadius: 4, height: 320 }} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#aaa' }}>
          <p style={{ fontSize: 48, marginBottom: 12 }}>🔍</p>
          <p style={{ fontWeight: 600, fontSize: 16, color: '#666' }}>No products found</p>
          <button onClick={() => { setBrand(''); setPage(1); }}
            style={{ marginTop: 12, background: '#ba252f', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: 4, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
            Clear Filters
          </button>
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
                  style={{ width: 36, height: 36, borderRadius: 4, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', border: '1px solid', borderColor: page===i+1 ? '#ba252f' : '#ddd', background: page===i+1 ? '#ba252f' : '#fff', color: page===i+1 ? '#fff' : 'rgb(33,37,41)' }}>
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

export default function ShopPage() {
  return (
    <Suspense fallback={<div style={{ textAlign: 'center', padding: 60 }}>Loading...</div>}>
      <ShopContent />
    </Suspense>
  );
}
