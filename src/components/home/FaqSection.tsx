'use client';
import { useState } from 'react';

const faqs = [
  {
    q: 'How to Buy Online Glasses in Pakistan?',
    a: 'Buying glasses online in Pakistan is easy. Browse our collection, select your frame, and order from the comfort of your home. We offer Cash on Delivery all over Pakistan including Lahore, Karachi, Islamabad, Rawalpindi, and all other cities.',
  },
  {
    q: 'What Glasses Frames are Trending?',
    a: 'Currently trending frames include oversized rectangular frames, clear/transparent glasses, vintage round frames, and wayfarer styles. Premium brands like Ray-Ban, Gucci, and Prada are always popular choices.',
  },
  {
    q: 'What Is The Most Popular Frame For Glasses?',
    a: 'The most popular frames in Pakistan are rectangular and wayfarer styles. Ray-Ban Wayfarer and Aviator are perennial favorites. For women, cat-eye and round frames are extremely popular.',
  },
  {
    q: 'Glasses Price in Pakistan?',
    a: 'Glasses prices in Pakistan vary widely. Basic frames start from Rs. 1,500. Mid-range quality frames range from Rs. 2,500 to Rs. 8,000. Premium branded glasses (Ray-Ban, Gucci, Prada) range from Rs. 8,000 to Rs. 50,000+.',
  },
  {
    q: 'Do you offer free delivery?',
    a: 'Yes! We offer free delivery all over Pakistan. Orders are delivered within 1-4 working days depending on your city. Same day or next day delivery available in Lahore.',
  },
];

export default function FaqSection() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section style={{ padding: '40px 0 60px', background: '#fff', borderTop: '1px solid #f0f0f0' }}>
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 16px' }}>
        <div className="section-heading" style={{ marginBottom: 24 }}>
          <h2><strong>Frequently Asked Questions</strong></h2>
        </div>
        <div>
          {faqs.map((faq, i) => (
            <div key={i} style={{ borderBottom: '1px solid #eee' }}>
              <button
                onClick={() => setOpen(open === i ? null : i)}
                style={{
                  width: '100%', textAlign: 'left', padding: '14px 0',
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontSize: 15, fontWeight: 600, color: '#1a1a1a',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  fontFamily: 'inherit',
                }}
              >
                <h3 style={{ fontSize: 15, fontWeight: 600, margin: 0 }}>{faq.q}</h3>
                <span style={{ fontSize: 20, color: '#ba252f', flexShrink: 0, marginLeft: 12 }}>{open === i ? '−' : '+'}</span>
              </button>
              {open === i && (
                <div style={{ padding: '0 0 14px', fontSize: 14, color: '#555', lineHeight: 1.7 }}>
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
