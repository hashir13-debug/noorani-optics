'use client';
import { useState } from 'react';
import Link from 'next/link';

const FAQS = [
  {
    q: 'Are your products 100% authentic?',
    a: 'Yes, absolutely. All our products are 100% genuine and sourced directly from authorized distributors. We provide a certificate of authenticity with every order.',
  },
  {
    q: 'How long does delivery take?',
    a: 'We offer same day or next day delivery in Lahore (order before 3PM). For the rest of Pakistan, delivery takes 1–4 working days via our courier partners.',
  },
  {
    q: 'What is your return/exchange policy?',
    a: 'We offer a 7-day easy return and exchange policy. If you are not satisfied with your purchase, you can return or exchange it within 7 days of delivery. Items must be unused and in original packaging.',
  },
  {
    q: 'Can I try glasses before buying?',
    a: 'Yes! We offer an AI-powered Virtual Try-On feature on our website. Simply click "Try On" on any product page and use your camera to see how the glasses look on your face in real time.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'We accept Cash on Delivery (COD) for all orders. We also accept bank transfers — you get a 15% discount when you pay via bank transfer.',
  },
  {
    q: 'Do you offer free delivery?',
    a: 'Yes, we offer free delivery on all orders across Pakistan. Additionally, every order comes with a free accessories kit including a cleaning cloth and case.',
  },
  {
    q: 'Can I get prescription lenses added?',
    a: 'Yes! You can contact us via WhatsApp or call us to discuss getting prescription lenses fitted into any frame you purchase from us.',
  },
  {
    q: 'How do I track my order?',
    a: 'After your order is placed, you will receive an SMS/WhatsApp with your tracking details. You can also use the "Track Your Order" form in the footer of our website.',
  },
  {
    q: 'Do you ship internationally?',
    a: 'Currently we only ship within Pakistan. We are working on expanding to international shipping. Please contact us for special requests.',
  },
  {
    q: 'How can I contact customer support?',
    a: 'You can reach us via WhatsApp at +92-322-5705757, call us at the same number, or visit our store at Shop No 1, Al-Masoom Center, Ainak Market Shah Alam, Lahore.',
  },
];

export default function FaqPage() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div style={{ maxWidth: 860, margin: '0 auto', padding: '32px 16px 60px' }}>
      <nav style={{ fontSize: 13, color: '#888', marginBottom: 24, display: 'flex', gap: 6 }}>
        <Link href="/" style={{ color: '#888', textDecoration: 'none' }}>Home</Link>
        <span>›</span>
        <span style={{ color: 'rgb(33,37,41)' }}>FAQs</span>
      </nav>

      <div className="section-heading" style={{ marginBottom: 8 }}>
        <h1><strong>Frequently Asked Questions</strong></h1>
      </div>
      <div className="section-sub-heading" style={{ marginBottom: 36 }}>
        <p>Everything you need to know about our products, delivery, and policies.</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {FAQS.map((faq, i) => (
          <div key={i} style={{ border: '1px solid #e8e8e8', borderRadius: 8, overflow: 'hidden' }}>
            <button
              onClick={() => setOpen(open === i ? null : i)}
              style={{
                width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '16px 18px', background: open === i ? '#fff8f8' : '#fff', border: 'none',
                cursor: 'pointer', textAlign: 'left', fontFamily: 'Outfit, sans-serif',
              }}
            >
              <span style={{ fontSize: 15, fontWeight: 600, color: open === i ? '#ba252f' : 'rgb(33,37,41)', paddingRight: 16, lineHeight: 1.4 }}>{faq.q}</span>
              <svg width="16" height="16" viewBox="0 0 16 16" style={{ flexShrink: 0, transform: open === i ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', color: open === i ? '#ba252f' : '#aaa' }}>
                <path d="M3 6l5 5 5-5" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {open === i && (
              <div style={{ padding: '0 18px 16px', background: '#fff8f8', borderTop: '1px solid #ffe0e0' }}>
                <p style={{ fontSize: 14, color: '#555', lineHeight: 1.7, margin: '12px 0 0' }}>{faq.a}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{ marginTop: 40, background: '#f9f9f9', borderRadius: 10, padding: '28px', textAlign: 'center' }}>
        <h3 style={{ fontWeight: 700, marginBottom: 8, color: 'rgb(33,37,41)' }}>Still have questions?</h3>
        <p style={{ fontSize: 14, color: '#777', marginBottom: 16 }}>Our team is happy to help. Contact us via WhatsApp or call us directly.</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <a href="https://wa.me/923225705757" target="_blank" rel="noreferrer"
            style={{ background: '#25D366', color: '#fff', padding: '10px 24px', borderRadius: 4, textDecoration: 'none', fontWeight: 700, fontSize: 14 }}>
            WhatsApp Us
          </a>
          <Link href="/contact"
            style={{ background: '#ba252f', color: '#fff', padding: '10px 24px', borderRadius: 4, textDecoration: 'none', fontWeight: 700, fontSize: 14 }}>
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
