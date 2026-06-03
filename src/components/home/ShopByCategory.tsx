'use client';
import Link from 'next/link';

const categories = [
  { label: 'Eyeglasses',         href: '/eyeglasses',                   img: '/cat-eyeglasses.webp' },
  { label: 'Premium Glasses',    href: '/shop?brand=ray-ban',            img: '/cat-premium.webp' },
  { label: 'Metal Glasses',      href: '/shop?brand=mont-blanc',         img: 'https://ainak.pk/wp-content/uploads/2024/09/metal-glasses.webp' },
  { label: 'Sunglasses',         href: '/sunglasses',                    img: '/cat-sunglasses.webp' },
  { label: 'Premium Sunglasses', href: '/shop?tags=premium&sort=-price', img: 'https://ainak.pk/wp-content/uploads/2024/09/premium-sunglasses.webp' },
];

export default function ShopByCategory() {
  return (
    <section style={{ padding: '36px 0 28px', background: '#fff', borderBottom: '1px solid #f0f0f0' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 15px', textAlign: 'center' }}>
        <div className="section-heading" style={{ marginBottom: 24 }}>
          <h2><strong>Shop By Category</strong></h2>
        </div>
        <ul style={{ display: 'flex', justifyContent: 'center', gap: 28, listStyle: 'none', flexWrap: 'wrap', padding: 0, margin: 0 }}>
          {categories.map((cat, i) => (
            <li key={i}>
              <Link href={cat.href} style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 120, height: 120, borderRadius: '50%', overflow: 'hidden',
                  border: '3px solid #e0e0e0', transition: 'border-color 0.2s',
                }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = '#ba252f')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = '#e0e0e0')}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cat.img} alt={cat.label}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={e => { (e.currentTarget as HTMLImageElement).style.opacity = '0.3'; }} />
                </div>
                <span style={{ fontSize: 15, fontWeight: 600, color: 'rgb(33,37,41)' }}>{cat.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
