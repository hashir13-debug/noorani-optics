import Link from 'next/link';

const reviews = [
  { name: 'Ahmad Raza', rating: 5, text: 'Excellent quality glasses, exactly as shown. Fast delivery too!', product: 'Ray Ban Wayfarer', date: '2025-12-10' },
  { name: 'Fatima Khan', rating: 5, text: 'Love my new glasses! The quality is amazing and they look exactly like the pictures.', product: 'Gucci GG1723O', date: '2025-12-08' },
  { name: 'Muhammad Ali', rating: 5, text: 'Great service and fast delivery. The glasses are perfect.', product: 'Ray Ban Aviator Polarized', date: '2025-12-05' },
  { name: 'Ayesha Siddiqui', rating: 5, text: 'Absolutely love the frames! Highly recommend ainak.pk.', product: 'Prada PR A06S', date: '2025-12-03' },
  { name: 'Usman Tariq', rating: 5, text: 'Best online glasses store in Pakistan. Very satisfied!', product: 'Tom Ford FT1201', date: '2025-11-30' },
  { name: 'Sana Malik', rating: 5, text: 'Got exactly what I ordered. Very happy with the purchase.', product: 'David Beckham DB1169', date: '2025-11-28' },
  { name: 'Bilal Ahmed', rating: 5, text: 'Superb quality! Will definitely order again.', product: 'Ray Ban RB5367', date: '2025-11-25' },
  { name: 'Zara Hussain', rating: 5, text: 'Excellent product. Very fast delivery and well packaged.', product: 'Cartier CT0532S', date: '2025-11-22' },
];

export default function ReviewsPage() {
  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 16px 60px' }}>
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <h1 style={{ fontSize: 28, fontWeight: 900, color: 'rgb(33,37,41)', margin: '0 0 8px' }}>Customer Reviews</h1>
        <p style={{ fontSize: 16, color: '#666', margin: '0 0 16px' }}>12,000+ Happy Customers</p>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, background: '#f9f9f9', borderRadius: 8, padding: '12px 24px', border: '1px solid #eee' }}>
          <img src="https://ainak.pk/wp-content/uploads/2024/09/certified-badge-2.png" alt="Certified" style={{ width: 48, height: 48, objectFit: 'contain' }} />
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: 28, fontWeight: 900, lineHeight: 1 }}>12K+</div>
            <div style={{ fontSize: 13, color: '#888' }}>Certified Reviews</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 20 }}>
        {reviews.map((r, i) => (
          <div key={i} style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 6, padding: '20px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div>
                <p style={{ fontWeight: 700, fontSize: 15, margin: '0 0 4px' }}>{r.name}</p>
                <div style={{ display: 'flex', gap: 2 }}>
                  {[...Array(r.rating)].map((_, j) => (
                    <span key={j} style={{ color: '#f59e0b', fontSize: 16 }}>★</span>
                  ))}
                </div>
              </div>
              <span style={{ fontSize: 12, color: '#aaa' }}>{r.date}</span>
            </div>
            <p style={{ fontSize: 14, color: '#555', lineHeight: 1.7, margin: '0 0 8px' }}>{r.text}</p>
            <p style={{ fontSize: 12, color: '#ba252f', fontWeight: 600, margin: 0 }}>Product: {r.product}</p>
          </div>
        ))}
      </div>

      <div style={{ textAlign: 'center', marginTop: 40 }}>
        <Link href="/shop" style={{ background: '#ba252f', color: '#fff', padding: '12px 32px', borderRadius: 4, textDecoration: 'none', fontWeight: 700, fontSize: 15, display: 'inline-block' }}>
          Shop Now
        </Link>
      </div>
    </div>
  );
}
