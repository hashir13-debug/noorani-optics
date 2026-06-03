import Link from 'next/link';

export default function AboutPage() {
  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 16px 60px' }}>
      {/* Breadcrumb */}
      <nav style={{ fontSize: 13, color: '#888', marginBottom: 24, display: 'flex', gap: 6 }}>
        <Link href="/" style={{ color: '#888', textDecoration: 'none' }}>Home</Link>
        <span>›</span>
        <span style={{ color: 'rgb(33,37,41)' }}>About Us</span>
      </nav>

      <div className="section-heading" style={{ marginBottom: 32 }}>
        <h1><strong>About Us</strong></h1>
      </div>

      {/* Hero */}
      <div style={{ background: '#ba252f', borderRadius: 10, padding: '40px 32px', marginBottom: 40, color: '#fff', textAlign: 'center' }}>
        <h2 style={{ fontSize: 28, fontWeight: 900, marginBottom: 12 }}>Pakistan's #1 Online Optical Store</h2>
        <p style={{ fontSize: 16, opacity: 0.9, maxWidth: 600, margin: '0 auto', lineHeight: 1.7 }}>
          We bring you premium, authentic eyewear from the world's top brands — delivered to your doorstep across Pakistan.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, marginBottom: 48 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: 'rgb(33,37,41)', marginBottom: 14 }}>Who We Are</h2>
          <p style={{ fontSize: 14, color: '#555', lineHeight: 1.8, marginBottom: 12 }}>
            We are Pakistan's leading online eyewear store, offering a curated selection of premium sunglasses, eyeglasses, and contact lenses from internationally recognized brands.
          </p>
          <p style={{ fontSize: 14, color: '#555', lineHeight: 1.8, marginBottom: 12 }}>
            Based in Lahore's famous Ainak Market on Shah Alam Road, we have been serving customers across Pakistan with 100% authentic products, same-day delivery in Lahore, and 1–4 day delivery nationwide.
          </p>
          <p style={{ fontSize: 14, color: '#555', lineHeight: 1.8 }}>
            With over 12,000 verified reviews and thousands of happy customers, our commitment is to provide quality eyewear at the best prices in Pakistan.
          </p>
        </div>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: 'rgb(33,37,41)', marginBottom: 14 }}>Why Choose Us?</h2>
          <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              ['100% Authentic Products', 'All our products are genuine and sourced directly from authorized distributors.'],
              ['12,000+ Verified Reviews', 'Trusted by thousands of customers across Pakistan.'],
              ['Same Day Delivery in Lahore', 'Order before 3PM and get it today in Lahore.'],
              ['7-Day Easy Return Policy', 'Not satisfied? Return or exchange within 7 days, no questions asked.'],
              ['Free Accessories with Every Order', 'Every order includes free cleaning kit and case.'],
              ['Virtual Try-On Technology', 'Try on glasses from home using our AI-powered face tracking.'],
            ].map(([title, desc]) => (
              <li key={title} style={{ display: 'flex', gap: 12 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#ba252f', flexShrink: 0, marginTop: 6 }} />
                <div>
                  <p style={{ fontSize: 14, fontWeight: 700, margin: '0 0 2px', color: 'rgb(33,37,41)' }}>{title}</p>
                  <p style={{ fontSize: 13, color: '#777', margin: 0, lineHeight: 1.5 }}>{desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 20, marginBottom: 48 }}>
        {[
          ['12,000+', 'Verified Reviews'],
          ['100%', 'Authentic Products'],
          ['7 Days', 'Easy Returns'],
          ['Same Day', 'Delivery in Lahore'],
        ].map(([num, label]) => (
          <div key={label} style={{ textAlign: 'center', padding: '24px 16px', background: '#f9f9f9', borderRadius: 8, border: '1px solid #f0f0f0' }}>
            <p style={{ fontSize: 28, fontWeight: 900, color: '#ba252f', margin: '0 0 6px' }}>{num}</p>
            <p style={{ fontSize: 13, fontWeight: 600, color: '#555', margin: 0 }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Brands */}
      <div style={{ marginBottom: 48 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: 'rgb(33,37,41)', marginBottom: 20, textAlign: 'center' }}>Brands We Carry</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
          {['Ray-Ban', 'Gucci', 'Prada', 'Tom Ford', 'Hugo Boss', 'Versace', 'Oakley', 'Cartier', 'Mont Blanc', 'Moscot', 'Oliver Peoples', 'Louis Vuitton', 'Maybach', 'David Beckham'].map(b => (
            <span key={b} style={{ padding: '6px 18px', border: '1px solid #e0e0e0', borderRadius: 20, fontSize: 13, fontWeight: 600, color: '#444', background: '#fafafa' }}>{b}</span>
          ))}
        </div>
      </div>

      {/* Contact */}
      <div style={{ background: '#f9f9f9', borderRadius: 10, padding: '32px', textAlign: 'center' }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>Visit Us</h2>
        <p style={{ fontSize: 14, color: '#555', marginBottom: 16, lineHeight: 1.7 }}>
          Shop No 1, Al-Masoom Center, Ainak Market Shah Alam, Lahore, Pakistan
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <a href="tel:+923225705757" style={{ background: '#ba252f', color: '#fff', padding: '10px 24px', borderRadius: 4, textDecoration: 'none', fontWeight: 700, fontSize: 14 }}>
            Call / WhatsApp: +92-322-5705757
          </a>
          <Link href="/contact" style={{ border: '2px solid #ba252f', color: '#ba252f', padding: '10px 24px', borderRadius: 4, textDecoration: 'none', fontWeight: 700, fontSize: 14 }}>
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
