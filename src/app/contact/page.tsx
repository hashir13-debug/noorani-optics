'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [sent, setSent] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 16px 60px' }}>
      <nav style={{ fontSize: 13, color: '#888', marginBottom: 24, display: 'flex', gap: 6 }}>
        <Link href="/" style={{ color: '#888', textDecoration: 'none' }}>Home</Link>
        <span>›</span>
        <span style={{ color: 'rgb(33,37,41)' }}>Contact Us</span>
      </nav>

      <div className="section-heading" style={{ marginBottom: 32 }}>
        <h1><strong>Contact Us</strong></h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48 }}>
        {/* Info */}
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 20, color: 'rgb(33,37,41)' }}>Get in Touch</h2>

          {[
            {
              icon: '📍',
              title: 'Our Address',
              lines: ['Shop No 1, Al-Masoom Center', 'Ainak Market Shah Alam, Lahore'],
            },
            {
              icon: '📞',
              title: 'Call / WhatsApp',
              lines: ['+92-322-5705757'],
            },
            {
              icon: '⏰',
              title: 'Working Hours',
              lines: ['Mon – Sat: 10:00 AM – 9:00 PM', 'Sunday: 12:00 PM – 6:00 PM'],
            },
            {
              icon: '🚚',
              title: 'Delivery',
              lines: ['Same day or next day in Lahore', '1–4 days across Pakistan'],
            },
          ].map(item => (
            <div key={item.title} style={{ display: 'flex', gap: 14, marginBottom: 24, padding: '16px', background: '#f9f9f9', borderRadius: 8, border: '1px solid #f0f0f0' }}>
              <div style={{ fontSize: 24, flexShrink: 0, marginTop: 2 }}>{item.icon}</div>
              <div>
                <p style={{ fontSize: 13, fontWeight: 700, color: 'rgb(33,37,41)', margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: 0.5 }}>{item.title}</p>
                {item.lines.map(l => <p key={l} style={{ fontSize: 14, color: '#555', margin: 0, lineHeight: 1.6 }}>{l}</p>)}
              </div>
            </div>
          ))}

          <div style={{ display: 'flex', gap: 10 }}>
            <a href="https://wa.me/923225705757" target="_blank" rel="noreferrer"
              style={{ flex: 1, background: '#25D366', color: '#fff', padding: '12px', borderRadius: 4, textDecoration: 'none', fontWeight: 700, fontSize: 14, textAlign: 'center' }}>
              WhatsApp Us
            </a>
            <a href="tel:+923225705757"
              style={{ flex: 1, background: '#ba252f', color: '#fff', padding: '12px', borderRadius: 4, textDecoration: 'none', fontWeight: 700, fontSize: 14, textAlign: 'center' }}>
              Call Now
            </a>
          </div>
        </div>

        {/* Form */}
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 20, color: 'rgb(33,37,41)' }}>Send a Message</h2>

          {sent ? (
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: '32px', textAlign: 'center' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
              <h3 style={{ fontWeight: 700, marginBottom: 6 }}>Message Sent!</h3>
              <p style={{ fontSize: 14, color: '#555' }}>We will get back to you within 24 hours.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[
                { label: 'Your Name', key: 'name', type: 'text', placeholder: 'Enter your name' },
                { label: 'Email Address', key: 'email', type: 'email', placeholder: 'Enter your email' },
                { label: 'Phone Number', key: 'phone', type: 'tel', placeholder: '+92 3xx xxxxxxx' },
              ].map(f => (
                <div key={f.key}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'rgb(33,37,41)' }}>{f.label}</label>
                  <input
                    type={f.type}
                    placeholder={f.placeholder}
                    value={form[f.key as keyof typeof form]}
                    onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    style={{ width: '100%', border: '1px solid #ddd', borderRadius: 4, padding: '10px 12px', fontSize: 14, fontFamily: 'Outfit, sans-serif' }}
                  />
                </div>
              ))}
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'rgb(33,37,41)' }}>Message</label>
                <textarea
                  rows={4}
                  placeholder="How can we help you?"
                  value={form.message}
                  onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                  style={{ width: '100%', border: '1px solid #ddd', borderRadius: 4, padding: '10px 12px', fontSize: 14, fontFamily: 'Outfit, sans-serif', resize: 'vertical' }}
                />
              </div>
              <button type="submit"
                style={{ background: '#ba252f', color: '#fff', border: 'none', padding: '13px', borderRadius: 4, fontSize: 15, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
