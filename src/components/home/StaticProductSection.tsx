'use client';
import Link from 'next/link';
import type { StaticProduct } from '@/lib/ainak-data';

// Exact ainak.pk product card — no Add to Cart on homepage
function ProductCard({ p }: { p: StaticProduct }) {
  return (
    <div style={{ position: 'relative', minWidth: 0 }}>
      {/* Try on button */}
      {p.hasTryOn && (
        <span style={{ position: 'absolute', right: 0, top: 0, zIndex: 2 }}>
          <Link
            href={`/tryon?product=${p.slug}`}
            style={{
              background: '#ba252f',
              border: '1px solid #ba252f',
              color: '#fff',
              padding: '1px 5px',
              fontWeight: 600,
              fontSize: 14,
              borderRadius: 5,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 3,
              textDecoration: 'none',
              whiteSpace: 'nowrap'
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://ainak.pk/wp-content/uploads/2024/09/virtual-white-1.svg"
              alt=""
              width={26}
              height={20}
            />
            Try on
          </Link>
        </span>
      )}

      <Link href={`/product/${p.slug}`} style={{ textDecoration: 'none', display: 'block' }}>
        {/* Product image */}
        <div style={{ textAlign: 'center', minHeight: 180, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={p.localImg}
            alt={p.name}
            style={{ maxWidth: '100%', maxHeight: 195, objectFit: 'contain' }}
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
        </div>

        {/* Labels */}
        {p.labels.length > 0 && (
          <div style={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center', margin: '8px 0 0' }}>
            {p.labels.map(l => (
              <span
                key={l.text}
                style={{ background: l.bg, color: l.color || '#fff', fontSize: 14, fontWeight: 600, padding: '2px 8px', borderRadius: 3 }}
              >
                {l.text}
              </span>
            ))}
          </div>
        )}

        {/* Name */}
        <div style={{ textAlign: 'center', marginTop: 8, padding: '0 4px' }}>
          <span style={{
            color: 'rgb(98,98,98)',
            fontWeight: 700,
            fontSize: 16,
            textTransform: 'uppercase',
            lineHeight: 1.3,
            display: 'block',
            wordBreak: 'break-word',
            overflowWrap: 'break-word',
          }}>
            {p.name}
          </span>
        </div>

        {/* Price */}
        <div style={{ textAlign: 'center', marginTop: 4, marginBottom: 8 }}>
          <p style={{ margin: 0 }}>
            <strong style={{ fontSize: 16, fontWeight: 900, color: 'rgb(33,37,41)' }}>{p.price}</strong>
          </p>
        </div>
      </Link>

    </div>
  );
}

interface Props {
  heading: string;
  subheading: string;
  products: StaticProduct[];
  exploreHref: string;
  exploreLabel: string;
}

export default function StaticProductSection({ heading, subheading, products, exploreHref, exploreLabel }: Props) {
  return (
    <section style={{ padding: '32px 0', background: '#fff', borderTop: '1px solid #f0f0f0' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 15px' }}>
        <div className="section-heading" style={{ textAlign: 'center', marginBottom: 4 }}>
          <h2><strong>{heading}</strong></h2>
        </div>
        <div className="section-sub-heading" style={{ textAlign: 'center', marginBottom: 20 }}>
          <p dangerouslySetInnerHTML={{ __html: subheading }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 15, marginTop: 8 }}>
          {products.map(p => <ProductCard key={p.slug} p={p} />)}
        </div>
        <div style={{ textAlign: 'center' }}>
          <Link href={exploreHref} className="explore-btn">{exploreLabel}</Link>
        </div>
      </div>
    </section>
  );
}
