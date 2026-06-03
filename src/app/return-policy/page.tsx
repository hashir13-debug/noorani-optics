import Link from 'next/link';

export default function ReturnPolicyPage() {
  return (
    <div style={{ maxWidth: 860, margin: '0 auto', padding: '32px 16px 60px' }}>
      <nav style={{ fontSize: 13, color: '#888', marginBottom: 24, display: 'flex', gap: 6 }}>
        <Link href="/" style={{ color: '#888', textDecoration: 'none' }}>Home</Link>
        <span>›</span>
        <span style={{ color: 'rgb(33,37,41)' }}>Exchange & Return Policy</span>
      </nav>

      <div className="section-heading" style={{ marginBottom: 8 }}>
        <h1><strong>Exchange & Return Policy</strong></h1>
      </div>
      <div className="section-sub-heading" style={{ marginBottom: 36 }}>
        <p>We want you to be 100% satisfied with your purchase.</p>
      </div>

      <div style={{ background: '#fff8f8', border: '2px solid #ffe0e0', borderRadius: 10, padding: '20px 24px', marginBottom: 32, display: 'flex', gap: 14, alignItems: 'flex-start' }}>
        <span style={{ fontSize: 28 }}>🔄</span>
        <div>
          <p style={{ fontWeight: 700, fontSize: 15, margin: '0 0 4px', color: '#ba252f' }}>7-Day Easy Returns</p>
          <p style={{ fontSize: 14, color: '#555', margin: 0, lineHeight: 1.6 }}>
            We offer a full 7-day return and exchange window from the date of delivery. Simply contact us and we will arrange a free pickup or you can drop it off at our store.
          </p>
        </div>
      </div>

      {[
        {
          title: 'Eligibility for Returns/Exchange',
          content: [
            'Items must be returned within 7 days of delivery.',
            'Products must be unused, unworn, and in original condition.',
            'Original packaging, tags, and accessories must be intact.',
            'Proof of purchase (order number or receipt) is required.',
          ],
        },
        {
          title: 'Non-Returnable Items',
          content: [
            'Products that have been used or worn.',
            'Items damaged due to misuse or improper handling.',
            'Custom prescription lenses (once fitted).',
            'Items returned after 7 days of delivery.',
          ],
        },
        {
          title: 'How to Initiate a Return',
          content: [
            'Contact us on WhatsApp at +92-322-5705757 within 7 days of receiving your order.',
            'Provide your order number and reason for return.',
            'We will arrange free pickup from your location or you can drop it at our Lahore store.',
            'Once received and inspected, we will process your exchange or refund within 2–3 business days.',
          ],
        },
        {
          title: 'Refund Process',
          content: [
            'For COD orders: refund will be sent via bank transfer within 3–5 business days.',
            'For bank transfer orders: refund to same bank account within 3–5 business days.',
            'You will be notified via WhatsApp/SMS once the refund is processed.',
          ],
        },
        {
          title: 'Damaged or Wrong Item',
          content: [
            'If you receive a damaged or incorrect item, contact us immediately.',
            'Send photos on WhatsApp: +92-322-5705757.',
            'We will arrange a free replacement or full refund with priority shipping.',
          ],
        },
      ].map(section => (
        <div key={section.title} style={{ marginBottom: 28 }}>
          <h2 style={{ fontSize: 17, fontWeight: 800, color: 'rgb(33,37,41)', marginBottom: 12, paddingBottom: 8, borderBottom: '2px solid #f0f0f0' }}>{section.title}</h2>
          <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {section.content.map(item => (
              <li key={item} style={{ display: 'flex', gap: 10, fontSize: 14, color: '#555', lineHeight: 1.6 }}>
                <span style={{ color: '#ba252f', fontWeight: 700, flexShrink: 0, marginTop: 2 }}>•</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}

      <div style={{ background: '#f9f9f9', borderRadius: 10, padding: '28px', textAlign: 'center', marginTop: 20 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 8 }}>Need Help with a Return?</h3>
        <p style={{ fontSize: 14, color: '#777', marginBottom: 16 }}>Contact us directly and we will make it right.</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <a href="https://wa.me/923225705757" target="_blank" rel="noreferrer"
            style={{ background: '#25D366', color: '#fff', padding: '10px 24px', borderRadius: 4, textDecoration: 'none', fontWeight: 700, fontSize: 14 }}>
            WhatsApp Us
          </a>
          <a href="tel:+923225705757"
            style={{ background: '#ba252f', color: '#fff', padding: '10px 24px', borderRadius: 4, textDecoration: 'none', fontWeight: 700, fontSize: 14 }}>
            Call Now
          </a>
        </div>
      </div>
    </div>
  );
}
