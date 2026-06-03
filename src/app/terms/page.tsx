import Link from 'next/link';

export default function TermsPage() {
  return (
    <div style={{ maxWidth: 860, margin: '0 auto', padding: '32px 16px 60px' }}>
      <nav style={{ fontSize: 13, color: '#888', marginBottom: 24, display: 'flex', gap: 6 }}>
        <Link href="/" style={{ color: '#888', textDecoration: 'none' }}>Home</Link>
        <span>›</span>
        <span style={{ color: 'rgb(33,37,41)' }}>Terms & Conditions</span>
      </nav>
      <div className="section-heading" style={{ marginBottom: 8 }}>
        <h1><strong>Terms and Conditions</strong></h1>
      </div>
      <p style={{ fontSize: 13, color: '#888', marginBottom: 28 }}>Last updated: May 2026</p>

      {[
        {
          title: 'Acceptance of Terms',
          content: 'By using our website and placing orders, you agree to these Terms and Conditions. Please read them carefully before making a purchase.',
        },
        {
          title: 'Product Authenticity',
          content: 'All products sold on our website are 100% authentic and sourced from authorized distributors. Counterfeit products are never sold. If you believe you received an inauthentic product, contact us immediately for a full refund.',
        },
        {
          title: 'Pricing & Payment',
          content: 'All prices are in Pakistani Rupees (PKR). Prices may change without prior notice. We accept Cash on Delivery and Bank Transfer. A 15% discount is applied for bank transfer payments. Orders are confirmed after successful payment or COD agreement.',
        },
        {
          title: 'Delivery',
          content: 'We deliver across Pakistan. Same-day or next-day delivery is available in Lahore for orders placed before 3PM. Delivery to other cities takes 1–4 business days. Delivery is FREE on all orders.',
        },
        {
          title: 'Returns & Exchanges',
          content: 'We offer a 7-day return and exchange policy from the date of delivery. Items must be unused and in original packaging. Custom prescription lenses are non-refundable once fitted. Contact us on WhatsApp at +92-322-5705757 to initiate a return.',
        },
        {
          title: 'Limitation of Liability',
          content: 'We are not liable for delays caused by courier companies, natural disasters, or other circumstances beyond our control. Our liability is limited to the value of the product purchased.',
        },
        {
          title: 'Intellectual Property',
          content: 'All content on this website including images, text, and design is owned by us or licensed to us. You may not use, copy, or reproduce any content without written permission.',
        },
        {
          title: 'Contact',
          content: 'For any queries, contact us at +92-322-5705757 or visit Shop No 1, Al-Masoom Center, Ainak Market Shah Alam, Lahore, Pakistan.',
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
