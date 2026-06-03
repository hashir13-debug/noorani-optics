import Link from 'next/link';

export default function PrivacyPage() {
  return (
    <div style={{ maxWidth: 860, margin: '0 auto', padding: '32px 16px 60px' }}>
      <nav style={{ fontSize: 13, color: '#888', marginBottom: 24, display: 'flex', gap: 6 }}>
        <Link href="/" style={{ color: '#888', textDecoration: 'none' }}>Home</Link>
        <span>›</span>
        <span style={{ color: 'rgb(33,37,41)' }}>Privacy Policy</span>
      </nav>
      <div className="section-heading" style={{ marginBottom: 8 }}>
        <h1><strong>Privacy Policy</strong></h1>
      </div>
      <p style={{ fontSize: 13, color: '#888', marginBottom: 28 }}>Last updated: May 2026</p>

      {[
        {
          title: 'Information We Collect',
          content: 'We collect information you provide when placing an order: name, phone number, email address, and delivery address. We also collect browsing data such as pages visited and products viewed to improve your shopping experience.',
        },
        {
          title: 'How We Use Your Information',
          content: 'Your information is used to process orders, arrange delivery, send order updates via SMS/WhatsApp, and improve our website. We do not sell or share your personal data with third parties for marketing purposes.',
        },
        {
          title: 'Data Security',
          content: 'We implement appropriate security measures to protect your personal information from unauthorized access, alteration, or disclosure. Payment information is handled securely through verified channels.',
        },
        {
          title: 'Cookies',
          content: 'Our website uses cookies to maintain your session, remember your cart, and analyze traffic. You can disable cookies in your browser settings, though this may affect website functionality.',
        },
        {
          title: 'Third-Party Services',
          content: 'We use trusted delivery partners (TCS, Leopards, etc.) who may receive your name and address for delivery purposes only. We use Google Analytics to understand website traffic.',
        },
        {
          title: 'Your Rights',
          content: 'You have the right to access, update, or delete your personal information. Contact us at +92-322-5705757 or visit our store to exercise these rights.',
        },
        {
          title: 'Contact Us',
          content: 'For any privacy-related queries, contact us at +92-322-5705757 or visit Shop No 1, Al-Masoom Center, Ainak Market Shah Alam, Lahore.',
        },
      ].map(s => (
        <div key={s.title} style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: 'rgb(33,37,41)', marginBottom: 8, paddingBottom: 6, borderBottom: '1px solid #f0f0f0' }}>{s.title}</h2>
          <p style={{ fontSize: 14, color: '#555', lineHeight: 1.7, margin: 0 }}>{s.content}</p>
        </div>
      ))}
    </div>
  );
}
