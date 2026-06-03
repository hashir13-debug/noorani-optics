'use client';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer style={{ background: 'rgb(36,36,36)', color: '#aaa', fontFamily: 'inherit' }}>
      {/* Main footer */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 16px 20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: 40 }}>

          {/* Left column: Follow Us + Reviews + Track Order */}
          <div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 15, marginBottom: 14, textTransform: 'uppercase', letterSpacing: 1 }}>Follow Us</div>
            <ul style={{ listStyle: 'none', display: 'flex', gap: 10, marginBottom: 24, padding: 0 }}>
              {[
                {
                  href: 'https://www.instagram.com/ainak.pkofficial/',
                  label: 'Instagram',
                  icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>,
                },
                {
                  href: 'https://www.facebook.com/ainak.pkoriginal',
                  label: 'Facebook',
                  icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>,
                },
                {
                  href: 'https://twitter.com/ainak_pk',
                  label: 'X',
                  icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>,
                },
                {
                  href: 'https://www.youtube.com/@ainak',
                  label: 'YouTube',
                  icon: <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M23.495 6.205a3.007 3.007 0 00-2.088-2.088c-1.87-.501-9.396-.501-9.396-.501s-7.507-.01-9.396.501A3.007 3.007 0 00.527 6.205a31.247 31.247 0 00-.522 5.805 31.247 31.247 0 00.522 5.783 3.007 3.007 0 002.088 2.088c1.868.502 9.396.502 9.396.502s7.506 0 9.396-.502a3.007 3.007 0 002.088-2.088 31.247 31.247 0 00.5-5.783 31.247 31.247 0 00-.5-5.805zM9.609 15.601V8.408l6.264 3.602z"/></svg>,
                },
                {
                  href: 'https://www.tiktok.com/@ainak.pk',
                  label: 'TikTok',
                  icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.76a4.85 4.85 0 01-1.01-.07z"/></svg>,
                },
              ].map(s => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noreferrer" aria-label={s.label}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, background: 'rgba(255,255,255,0.1)', borderRadius: '50%', color: '#fff', textDecoration: 'none' }}>
                    {s.icon}
                  </a>
                </li>
              ))}
            </ul>

            {/* 12K+ Reviews badge */}
            <div style={{ marginBottom: 24 }}>
              <a href="https://ainak.pk/reviews/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: '#fff', background: 'rgba(255,255,255,0.07)', borderRadius: 8, padding: '10px 14px' }}>
                <img
                  src="https://ainak.pk/wp-content/uploads/2024/09/certified-badge-2.png"
                  alt="Certified Reviews"
                  style={{ width: 48, height: 48, objectFit: 'contain' }}
                />
                <div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: '#fff', lineHeight: 1 }}>12K+</div>
                  <div style={{ fontSize: 11, color: '#ccc' }}>Certified Reviews</div>
                </div>
              </a>
            </div>

            {/* Track Your Order */}
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginBottom: 10 }}>Track Your Order :</div>
              <form style={{ display: 'flex', gap: 6 }} action="https://ainak.pk/orders/" method="GET">
                <input
                  type="search"
                  name="order_id"
                  placeholder="Track by email or Phone"
                  style={{ flex: 1, padding: '7px 10px', borderRadius: 4, border: '1px solid #555', background: '#2e2e2e', color: '#fff', fontSize: 13, outline: 'none' }}
                />
                <button type="submit"
                  style={{ background: '#ba252f', border: 'none', color: '#fff', padding: '7px 14px', borderRadius: 4, fontWeight: 600, fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                  Track
                </button>
              </form>
            </div>
          </div>

          {/* Right columns: 4 widget columns */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 20 }}>

            {/* Shop */}
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>Shop</div>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {[
                  ['Premium Sunglasses', '/sunglasses'],
                  ['Sunglasses', '/sunglasses'],
                  ['Men Sunglasses', '/sunglasses/men'],
                  ['Women Sunglasses', '/sunglasses/women'],
                  ['Eyeglasses', '/eyeglasses'],
                  ['Men Glasses', '/eyeglasses/men'],
                  ['Women Glasses', '/eyeglasses/women'],
                  ['Transparent Glasses', '/shop?type=transparent'],
                  ['Round Glasses', '/shop?shape=round'],
                  ['Cat Eye Glasses', '/shop?shape=cat-eye'],
                ].map(([label, href]) => (
                  <li key={label} style={{ marginBottom: 6 }}>
                    <Link href={href} style={{ color: '#aaa', textDecoration: 'none', fontSize: 13 }}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Trending Searches */}
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>Trending Searches</div>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {[
                  ['Blue Light Glasses', '/shop?type=bluecut'],
                  ['Computer Glasses', '/shop?type=computer'],
                  ['Antiglare Glasses', '/shop?type=antiglare'],
                  ['Photochromic Glasses', '/photochromic'],
                  ['Bifocal Glasses', '/shop?type=bifocal'],
                  ['Progressive Glasses', '/shop?type=progressive'],
                  ['Matte Sunglasses', '/shop?type=matte'],
                ].map(([label, href]) => (
                  <li key={label} style={{ marginBottom: 6 }}>
                    <Link href={href} style={{ color: '#aaa', textDecoration: 'none', fontSize: 13 }}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Lenses */}
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>Contact Lenses</div>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {[
                  ['Colored Lenses', '/contact-lenses'],
                  ['Transparent Lenses', '/contact-lenses'],
                  ['Daily Disposable Lenses', '/contact-lenses'],
                  ['Bausch And Lomb Lenses', '/contact-lenses'],
                  ['Bella Lenses', '/contact-lenses'],
                  ['Biomedics Lenses', '/contact-lenses'],
                  ['Silicone Hydrogel Lenses', '/contact-lenses'],
                ].map(([label, href]) => (
                  <li key={label} style={{ marginBottom: 6 }}>
                    <Link href={href} style={{ color: '#aaa', textDecoration: 'none', fontSize: 13 }}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* About Us */}
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>About Us</div>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {[
                  ['About Us', '/about'],
                  ['Contact Us', '/contact'],
                  ["FAQ's", '/faq'],
                  ['Exchange & Return Policy', '/return-policy'],
                ].map(([label, href]) => (
                  <li key={label} style={{ marginBottom: 6 }}>
                    <Link href={href} style={{ color: '#aaa', textDecoration: 'none', fontSize: 13 }}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div style={{ marginTop: 16, fontSize: 12, color: '#888', lineHeight: 1.7 }}>
                <div style={{ fontWeight: 600, color: '#aaa', marginBottom: 4 }}>Amir Opticals</div>
                <div>Shop No 1, Al-Masoom Center</div>
                <div>Ainak Market Shah Alam Lahore</div>
                <a href="tel:+923225705757" style={{ color: '#ba252f', textDecoration: 'none', display: 'block', marginTop: 4 }}>
                  Call/WhatsApp +923225705757
                </a>
              </div>
            </div>

          </div>
        </div>

        <hr style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '24px 0 0' }} />
      </div>

      {/* Bottom copyright */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <p style={{ color: '#666', fontSize: 12, margin: 0 }}>
          Copyright &copy; {new Date().getFullYear()} All Rights Reserved by{' '}
          <a href="/" style={{ color: '#888', textDecoration: 'none' }}>Ainak.pk</a>.
        </p>
        <ul style={{ listStyle: 'none', display: 'flex', gap: 16, padding: 0, margin: 0 }}>
          <li><Link href="/privacy" style={{ color: '#666', fontSize: 12, textDecoration: 'none' }}>Privacy Policy</Link></li>
          <li style={{ color: '#444', fontSize: 12 }}>|</li>
          <li><Link href="/terms" style={{ color: '#666', fontSize: 12, textDecoration: 'none' }}>Terms and Conditions of Use</Link></li>
        </ul>
      </div>
    </footer>
  );
}
