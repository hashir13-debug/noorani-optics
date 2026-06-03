'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FALLBACK_PRODUCTS } from '@/lib/fallback-products';

interface Product {
  _id: string; name: string; slug: string; price: number; salePrice?: number;
  images: string[]; brand?: string; tags?: string[]; isFeatured?: boolean;
}

function getLabels(p: Product) {
  const tags = (p.tags || []).map(t => t.toLowerCase());
  const out: { text: string; bg: string; color: string }[] = [];
  if (tags.some(t => t.includes('new'))) out.push({ text: 'New', bg: '#2C6145', color: '#fff' });
  if (tags.some(t => t.includes('polarized'))) out.push({ text: 'Polarized', bg: '#116EEF', color: '#fff' });
  if (p.isFeatured || tags.some(t => t.includes('premium'))) out.push({ text: 'Premium', bg: '#FFEF00', color: '#000' });
  if (tags.some(t => t.includes('hot'))) out.push({ text: 'Hot selling', bg: '#0045A6', color: '#fff' });
  return out;
}

function ProductCard({ product: p }: { product: Product }) {
  const labels = getLabels(p);
  const dispPrice = p.salePrice ?? p.price;

  return (
    <div style={{ position: 'relative', minWidth: 0 }}>
      {/* Try on button — absolute top right */}
      <span style={{ position: 'absolute', right: 0, top: 0, zIndex: 2 }}>
        <Link href={`/tryon?product=${p.slug}`}
          style={{
            background: '#ba252f',
            border: '1px solid #ba252f',
            color: '#fff',
            padding: '1px 5px',
            fontWeight: 600,
            fontSize: 13,
            borderRadius: 5,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 3,
            textDecoration: 'none',
            whiteSpace: 'nowrap'
          }}>
          <img src="https://ainak.pk/wp-content/uploads/2024/09/virtual-white-1.svg" alt="" width={26} height={20} />
          Try on
        </Link>
      </span>

      <Link href={`/product/${p.slug}`} style={{ textDecoration: 'none', display: 'block' }}>
        {/* Image — centered */}
        <div style={{ textAlign: 'center', minHeight: 170, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {p.images[0]
            ? <img src={p.images[0]} alt={p.name}
                style={{ maxWidth: '100%', maxHeight: 190, objectFit: 'contain', display: 'block', margin: '0 auto' }} />
            : <div style={{ height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, color: '#ddd' }}>👓</div>
          }
        </div>

        {/* Labels */}
        {labels.length > 0 && (
          <div style={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center', margin: '8px 0 0' }}>
            {labels.map(l => (
              <span key={l.text} style={{ background: l.bg, color: l.color, fontSize: 13, fontWeight: 600, padding: '2px 7px', borderRadius: 3 }}>{l.text}</span>
            ))}
          </div>
        )}

        {/* Name — gray uppercase, wraps naturally */}
        <div style={{ textAlign: 'center', marginTop: 8, padding: '0 4px' }}>
          <span style={{
            color: 'rgb(98,98,98)',
            fontWeight: 700,
            fontSize: 14,
            textTransform: 'uppercase',
            lineHeight: 1.3,
            display: 'block',
            wordBreak: 'break-word',
            overflowWrap: 'break-word',
          }}>{p.name}</span>
        </div>

        {/* Price */}
        <div style={{ textAlign: 'center', marginTop: 4, marginBottom: 8 }}>
          {p.salePrice ? (
            <p style={{ margin: 0 }}>
              <strong style={{ fontSize: 15, fontWeight: 900, color: 'rgb(33,37,41)' }}>Rs {p.salePrice.toLocaleString()}</strong>
              <span style={{ fontSize: 13, color: '#bbb', textDecoration: 'line-through', marginLeft: 8 }}>Rs {p.price.toLocaleString()}</span>
            </p>
          ) : (
            <p style={{ margin: 0 }}><strong style={{ fontSize: 15, fontWeight: 900, color: 'rgb(33,37,41)' }}>Rs {dispPrice.toLocaleString()}</strong></p>
          )}
        </div>
      </Link>
    </div>
  );
}

interface Props { title: string; subtitle: string; query: string; exploreHref: string; exploreLabel: string; }

export default function ProductSection({ title, subtitle, query, exploreHref, exploreLabel }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/products${query}`)
      .then(r => r.json())
      .then(d => {
        const l = d.products || [];
        setProducts(l.length > 0 ? l : FALLBACK_PRODUCTS.slice(0, 8));
        setLoading(false);
      })
      .catch(() => { setProducts(FALLBACK_PRODUCTS.slice(0, 8)); setLoading(false); });
  }, [query]);

  return (
    <section style={{ padding: '32px 0', background: '#fff', borderTop: '1px solid #f0f0f0' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 15px' }}>
        <div className="section-heading"><h2 dangerouslySetInnerHTML={{ __html: `<strong>${title}</strong>` }} /></div>
        <div className="section-sub-heading"><p dangerouslySetInnerHTML={{ __html: subtitle }} /></div>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 20, marginTop: 20 }}>
            {[...Array(4)].map((_, i) => (
              <div key={i}>
                <div className="skeleton" style={{ height: 190 }} />
                <div className="skeleton" style={{ height: 12, width: '60%', margin: '8px auto 4px' }} />
                <div className="skeleton" style={{ height: 12, width: '40%', margin: '0 auto' }} />
              </div>
            ))}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 15, marginTop: 20 }}>
            {products.slice(0, 8).map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        )}

        <div style={{ textAlign: 'center' }}>
          <Link href={exploreHref} className="explore-btn">{exploreLabel}</Link>
        </div>
      </div>
    </section>
  );
}
