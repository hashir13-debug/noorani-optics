'use client';
import Link from 'next/link';
import { CONTACT_LENSES } from '@/lib/ainak-data';

export default function ContactLensesSection() {
  return (
    <section style={{ padding: '32px 0', background: '#fff', borderTop: '1px solid #f0f0f0' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 15px' }}>
        <div className="section-heading" style={{ textAlign: 'center', marginBottom: 4 }}>
          <h2><strong>Contact Lenses</strong></h2>
        </div>
        <div className="section-sub-heading" style={{ textAlign: 'center', marginBottom: 20 }}>
          <p>Colored Lenses | Branded Contact Lenses | Transparent Lenses</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 15, marginTop: 8 }}>
          {CONTACT_LENSES.map(lens => (
            <Link key={lens.slug} href={`/product/${lens.slug}`} style={{ textDecoration: 'none', display: 'block' }}>
              <div style={{ textAlign: 'center', minHeight: 180, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={lens.localImg}
                  alt={lens.name}
                  style={{ maxWidth: '100%', maxHeight: 195, objectFit: 'contain' }}
                  onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                />
              </div>
              <div style={{ textAlign: 'center', marginTop: 8 }}>
                <span style={{
                  color: 'rgb(98,98,98)',
                  fontWeight: 700,
                  fontSize: 16,
                  textTransform: 'uppercase',
                  lineHeight: 1.3,
                  display: 'block',
                  wordBreak: 'break-word',
                }}>
                  {lens.name}
                </span>
              </div>
              <div style={{ textAlign: 'center', marginTop: 4, marginBottom: 8 }}>
                <p style={{ margin: 0 }}>
                  <strong style={{ fontSize: 16, fontWeight: 900, color: 'rgb(33,37,41)' }}>{lens.price}</strong>
                </p>
              </div>
            </Link>
          ))}
        </div>
        <div style={{ textAlign: 'center' }}>
          <Link href="/contact-lenses" className="explore-btn">Explore Contact Lenses</Link>
        </div>
      </div>
    </section>
  );
}
