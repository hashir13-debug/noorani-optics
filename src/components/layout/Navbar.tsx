'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';

const navData = [
  {
    label: 'Eyeglasses',
    href: '/eyeglasses',
    shop: [
      { label: 'Eyeglasses', href: '/eyeglasses' },
      { label: 'Men Glasses', href: '/eyeglasses/men' },
      { label: 'Women Glasses', href: '/eyeglasses/women' },
      { label: 'Premium Glasses', href: '/shop?type=premium' },
      { label: 'Ray Ban Glasses', href: '/shop?brand=ray-ban' },
      { label: 'Hugo Boss Glasses', href: '/shop?brand=hugo-boss' },
      { label: 'Oliver Peoples Glasses', href: '/shop?brand=oliver-peoples' },
    ],
    featured: [
      { label: 'Prada Glasses', href: '/shop?brand=prada' },
      { label: 'Moscot Glasses', href: '/shop?brand=moscot' },
      { label: 'Cartier Glasses', href: '/shop?brand=cartier' },
      { label: 'Gucci Glasses', href: '/shop?brand=gucci' },
      { label: 'David Beckham', href: '/shop?brand=david-beckham' },
      { label: 'Mont Blanc Glasses', href: '/shop?brand=mont-blanc' },
    ],
    images: [
      { label: 'Transparent Glasses', href: '/shop?type=transparent', img: 'https://ainak.pk/wp-content/uploads/2025/06/transparent-glasses-banner.webp' },
      { label: 'Blue Light Glasses', href: '/shop?type=bluelight', img: 'https://ainak.pk/wp-content/uploads/2025/06/blue-light-banner.webp' },
      { label: 'Transition Glasses', href: '/photochromic', img: 'https://ainak.pk/wp-content/uploads/2025/06/transition-glasses-.webp' },
    ],
  },
  {
    label: 'Sunglasses',
    href: '/sunglasses',
    shop: [
      { label: 'Sunglasses', href: '/sunglasses' },
      { label: 'Men Sunglasses', href: '/sunglasses/men' },
      { label: 'Women Sunglasses', href: '/sunglasses/women' },
      { label: 'Premium Sunglasses', href: '/shop?type=premium-sunglasses' },
      { label: 'Rayban Wayfarer', href: '/shop?brand=ray-ban&shape=wayfarer' },
      { label: 'Polarized Sunglasses', href: '/shop?type=polarized' },
    ],
    featured: [
      { label: 'Louis Vuitton Sunglasses', href: '/shop?brand=louis-vuitton' },
      { label: 'Ray Ban Sunglasses', href: '/shop?brand=ray-ban' },
      { label: 'Prada Sunglasses', href: '/shop?brand=prada' },
      { label: 'Oliver Peoples Sunglasses', href: '/shop?brand=oliver-peoples' },
    ],
    images: [
      { label: 'Premium Sunglasses', href: '/shop?type=premium-sunglasses', img: 'https://ainak.pk/wp-content/uploads/2025/06/premium-sunglasses2.webp' },
      { label: 'Gucci Sunglasses', href: '/shop?brand=gucci', img: 'https://ainak.pk/wp-content/uploads/2025/06/gucci-sunglasses-banner-image.webp' },
      { label: 'Cartier Sunglasses', href: '/shop?brand=cartier', img: 'https://ainak.pk/wp-content/uploads/2025/06/cartier-sunglasses-banner-image.webp' },
    ],
  },
  {
    label: 'Lenses',
    href: '/contact-lenses',
    shop: [
      { label: 'Contact Lenses', href: '/contact-lenses' },
      { label: 'Photochromic Glasses', href: '/photochromic' },
      { label: 'Blue Cut Lenses', href: '/shop?type=bluecut' },
      { label: 'Progressive Glasses', href: '/shop?type=progressive' },
      { label: 'Bifocal Glasses', href: '/shop?type=bifocal' },
    ],
    featured: [
      { label: 'Bella Lenses', href: '/shop?brand=bella' },
      { label: 'Biomedics Lenses', href: '/shop?brand=biomedics' },
      { label: 'Acuvue Lenses', href: '/shop?brand=acuvue' },
      { label: 'Freshkon Lenses', href: '/shop?brand=freshkon' },
    ],
    images: [
      { label: 'Progressive Lenses', href: '/shop?type=progressive', img: 'https://ainak.pk/wp-content/uploads/2025/06/Progressive-Glasses-lenses.webp' },
      { label: 'Bifocal Lenses', href: '/shop?type=bifocal', img: 'https://ainak.pk/wp-content/uploads/2025/06/Bifocal-Glasses-Lenses-2.webp' },
      { label: 'Bella Lenses', href: '/shop?brand=bella', img: 'https://ainak.pk/wp-content/uploads/2025/06/Bella-Lenses.webp' },
    ],
  },
];

export default function Navbar() {
  const count = useCartStore(s => s.count());
  const { user, logout } = useAuthStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [showAccount, setShowAccount] = useState(false);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim()) window.location.href = `/shop?search=${encodeURIComponent(searchQuery)}`;
  }

  const activeNav = navData.find(n => n.label === openMenu);

  return (
    <>
      {/* RED top bar */}
      <div style={{ background: '#ba252f', color: '#fff', fontSize: 13, height: 38, overflow: 'hidden', position: 'relative', display: 'flex', alignItems: 'center' }}>
        <div style={{
          position: 'absolute', whiteSpace: 'nowrap',
          animation: 'marquee-topbar 30s linear infinite',
          display: 'flex', gap: 0,
        }}>
          <span>Pay with bank transfer &amp; get 15% discount*&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;Same day or next day delivery in Lahore&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;1 to 4 days for delivery in Pakistan&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;Free accessories with your order&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;Pay with bank transfer &amp; get 15% discount*&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;Same day or next day delivery in Lahore&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;1 to 4 days for delivery in Pakistan&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;Free accessories with your order&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;</span>
        </div>
        <style>{`
          @keyframes marquee-topbar {
            0%   { transform: translateX(100vw); }
            100% { transform: translateX(-100%); }
          }
        `}</style>
      </div>

      {/* White header */}
      <header
        style={{ background: '#fff', borderBottom: '1px solid #e8e8e8', position: 'sticky', top: 0, zIndex: 999, boxShadow: '0 1px 3px rgba(0,0,0,.05)' }}
        onMouseLeave={() => setOpenMenu(null)}
      >
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 15px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 65 }}>

          {/* Logo */}
          <Link href="/" onClick={() => setOpenMenu(null)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Ainak.pk" style={{ height: 44, objectFit: 'contain' }} />
          </Link>

          {/* Desktop Nav */}
          <nav style={{ display: 'flex', alignItems: 'center', flex: 1, paddingLeft: 16 }} className="desktop-only">
            {navData.map(item => (
              <div key={item.label}
                onMouseEnter={() => setOpenMenu(item.label)}>
                <a href={item.href}
                  style={{
                    padding: '22px 11px', fontSize: 15, fontWeight: 500,
                    color: openMenu === item.label ? '#ba252f' : 'rgb(111,111,111)',
                    cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 3,
                    textDecoration: 'none', borderBottom: openMenu === item.label ? '2px solid #ba252f' : '2px solid transparent',
                    transition: 'color 0.15s',
                  }}>
                  {item.label}
                  <svg width="10" height="10" viewBox="0 0 10 10" style={{ marginTop: 1 }}><path d="M2 3.5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/></svg>
                </a>
              </div>
            ))}
            <Link href="/contact-lenses"
              onMouseEnter={() => setOpenMenu(null)}
              style={{ padding: '22px 11px', fontSize: 15, fontWeight: 500, color: 'rgb(111,111,111)', textDecoration: 'none' }}
              onFocus={() => {}}>
              Contact Lenses
            </Link>
            <Link href="/reviews"
              onMouseEnter={() => setOpenMenu(null)}
              style={{ padding: '22px 11px', fontSize: 15, fontWeight: 500, color: 'rgb(111,111,111)', textDecoration: 'none' }}>
              Reviews
            </Link>
          </nav>

          {/* Right icons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
            {/* Search */}
            <button onClick={() => { setSearchOpen(!searchOpen); setOpenMenu(null); }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '5px 8px', color: 'rgb(111,111,111)', display: 'flex', alignItems: 'center', gap: 4, fontSize: 14, fontFamily: 'inherit' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
              <span className="desktop-only" style={{ fontSize: 14 }}>Search</span>
            </button>

            {/* Account */}
            <div style={{ position: 'relative' }} className="desktop-only"
              onMouseEnter={() => { setShowAccount(true); setOpenMenu(null); }}
              onMouseLeave={() => setShowAccount(false)}>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '5px 8px', color: 'rgb(111,111,111)', display: 'flex', alignItems: 'center', gap: 4, fontFamily: 'inherit' }}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                <span style={{ fontSize: 14 }}>Account</span>
              </button>
              {showAccount && (
                <div style={{ position: 'absolute', right: 0, top: '100%', background: '#fff', border: '1px solid #e8e8e8', borderRadius: 4, minWidth: 175, padding: '6px 0', zIndex: 300, boxShadow: '0 4px 20px rgba(0,0,0,.1)' }}>
                  {user ? (
                    <>
                      <div style={{ padding: '8px 14px', borderBottom: '1px solid #f0f0f0' }}>
                        <p style={{ fontWeight: 600, fontSize: 13, margin: 0 }}>{user.name}</p>
                        <p style={{ color: '#888', fontSize: 11, margin: 0 }}>{user.email}</p>
                      </div>
                      <Link href="/account" style={{ display: 'block', padding: '7px 14px', fontSize: 13, color: '#333', textDecoration: 'none' }}>My Account</Link>
                      <Link href="/account/orders" style={{ display: 'block', padding: '7px 14px', fontSize: 13, color: '#333', textDecoration: 'none' }}>My Orders</Link>
                      {user.role === 'admin' && <Link href="http://localhost:3001" style={{ display: 'block', padding: '7px 14px', fontSize: 13, color: '#ba252f', textDecoration: 'none', fontWeight: 600 }}>Admin Panel</Link>}
                      <hr style={{ margin: '4px 0', border: 'none', borderTop: '1px solid #f0f0f0' }} />
                      <button onClick={logout} style={{ width: '100%', textAlign: 'left', padding: '7px 14px', fontSize: 13, color: '#e74c3c', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>Logout</button>
                    </>
                  ) : (
                    <>
                      <Link href="/auth/login" style={{ display: 'block', padding: '7px 14px', fontSize: 13, color: '#333', textDecoration: 'none' }}>Login</Link>
                      <Link href="/auth/register" style={{ display: 'block', padding: '7px 14px', fontSize: 13, color: '#333', textDecoration: 'none' }}>Register</Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Wishlist */}
            <button className="desktop-only"
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '5px 8px', color: 'rgb(111,111,111)', display: 'flex', alignItems: 'center' }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            </button>

            {/* Cart */}
            <Link href="/cart" onClick={() => setOpenMenu(null)}
              style={{ position: 'relative', padding: '5px 8px', display: 'flex', alignItems: 'center', textDecoration: 'none', color: 'rgb(111,111,111)', gap: 4 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
              <span className="desktop-only" style={{ fontSize: 14 }}>Cart</span>
              {count > 0 && (
                <span style={{ position: 'absolute', top: 0, right: 0, background: '#ba252f', color: '#fff', fontSize: 9, fontWeight: 700, borderRadius: '50%', width: 15, height: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>
                  {count > 9 ? '9+' : count}
                </span>
              )}
            </Link>

            {/* Mobile hamburger */}
            <button onClick={() => setMobileOpen(!mobileOpen)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 5 }} className="mobile-only">
              {mobileOpen
                ? <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                : <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
              }
            </button>
          </div>
        </div>

        {/* ===== MEGA MENU — full width, anchored to header bottom ===== */}
        {activeNav && (
          <div
            style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: '#fff', borderTop: '3px solid #ba252f', borderBottom: '1px solid #eee', boxShadow: '0 8px 30px rgba(0,0,0,.12)', zIndex: 998 }}
            onMouseEnter={() => setOpenMenu(activeNav.label)}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <div style={{ maxWidth: 1200, margin: '0 auto', padding: '20px 15px', display: 'flex', gap: 0 }}>
              {/* Shop column */}
              <div style={{ minWidth: 180, paddingRight: 20, borderRight: '1px solid #f0f0f0' }}>
                <h4 style={{ fontSize: 11, fontWeight: 700, color: '#999', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10, paddingBottom: 6, borderBottom: '1px solid #eee' }}>Shop</h4>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  {activeNav.shop.map(s => (
                    <li key={s.href} style={{ marginBottom: 2 }}>
                      <Link href={s.href} onClick={() => setOpenMenu(null)}
                        style={{ display: 'block', padding: '4px 0', fontSize: 13, color: '#444', textDecoration: 'none' }}
                        onMouseEnter={e => (e.currentTarget.style.color = '#ba252f')}
                        onMouseLeave={e => (e.currentTarget.style.color = '#444')}>
                        {s.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Featured column */}
              <div style={{ minWidth: 180, padding: '0 20px', borderRight: '1px solid #f0f0f0' }}>
                <h4 style={{ fontSize: 11, fontWeight: 700, color: '#999', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10, paddingBottom: 6, borderBottom: '1px solid #eee' }}>Featured</h4>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  {activeNav.featured.map(s => (
                    <li key={s.href} style={{ marginBottom: 2 }}>
                      <Link href={s.href} onClick={() => setOpenMenu(null)}
                        style={{ display: 'block', padding: '4px 0', fontSize: 13, color: '#444', textDecoration: 'none' }}
                        onMouseEnter={e => (e.currentTarget.style.color = '#ba252f')}
                        onMouseLeave={e => (e.currentTarget.style.color = '#444')}>
                        {s.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Category images */}
              <div style={{ flex: 1, paddingLeft: 20 }}>
                <h4 style={{ fontSize: 11, fontWeight: 700, color: '#999', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10, paddingBottom: 6, borderBottom: '1px solid #eee' }}>Categories</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                  {activeNav.images.map(img => (
                    <Link key={img.href} href={img.href} onClick={() => setOpenMenu(null)}
                      style={{ textDecoration: 'none', display: 'block' }}
                      onMouseEnter={e => ((e.currentTarget as HTMLAnchorElement).style.opacity = '0.85')}
                      onMouseLeave={e => ((e.currentTarget as HTMLAnchorElement).style.opacity = '1')}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img.img} alt={img.label}
                        style={{ width: '100%', height: 85, objectFit: 'cover', borderRadius: 4, display: 'block' }} />
                      <p style={{ fontSize: 12, fontWeight: 600, textAlign: 'center', padding: '5px 2px 0', color: '#333', margin: 0 }}>{img.label}</p>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Search bar */}
        {searchOpen && (
          <div style={{ borderTop: '1px solid #f0f0f0', padding: '12px 15px', background: '#f9f9f9' }}>
            <form onSubmit={handleSearch} style={{ maxWidth: 600, margin: '0 auto', display: 'flex', gap: 8 }}>
              <input autoFocus value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search by name, brand, color, shape..."
                style={{ flex: 1, border: '1px solid #ddd', borderRadius: 4, padding: '8px 12px', fontSize: 14, outline: 'none', fontFamily: 'Outfit, sans-serif' }}
                onFocus={e => (e.target.style.borderColor = '#ba252f')}
                onBlur={e => (e.target.style.borderColor = '#ddd')} />
              <button type="submit"
                style={{ background: '#ba252f', color: '#fff', border: 'none', padding: '8px 20px', borderRadius: 4, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                Search
              </button>
            </form>
          </div>
        )}

        {/* Mobile menu */}
        {mobileOpen && (
          <div style={{ borderTop: '1px solid #f0f0f0', background: '#fff', maxHeight: '80vh', overflowY: 'auto' }} className="mobile-only">
            {[
              ['Eyeglasses', '/eyeglasses'], ['Men Glasses', '/eyeglasses/men'],
              ['Women Glasses', '/eyeglasses/women'], ['Sunglasses', '/sunglasses'],
              ['Men Sunglasses', '/sunglasses/men'], ['Women Sunglasses', '/sunglasses/women'],
              ['Contact Lenses', '/contact-lenses'], ['Virtual Try-On', '/tryon'],
              ['Reviews', '/reviews'], ['About', '/about'],
            ].map(([label, href]) => (
              <Link key={href} href={href}
                style={{ display: 'block', padding: '13px 16px', fontSize: 15, color: '#444', borderBottom: '1px solid #f5f5f5', textDecoration: 'none' }}
                onClick={() => setMobileOpen(false)}>
                {label}
              </Link>
            ))}
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {user ? (
                <>
                  <p style={{ fontSize: 13, fontWeight: 600, margin: 0 }}>{user.name}</p>
                  <Link href="/account" style={{ color: '#333', textDecoration: 'none', fontSize: 14 }} onClick={() => setMobileOpen(false)}>My Account</Link>
                  <button onClick={() => { logout(); setMobileOpen(false); }} style={{ textAlign: 'left', background: 'none', border: 'none', color: '#e74c3c', fontSize: 14, cursor: 'pointer', padding: 0, fontFamily: 'inherit' }}>Logout</button>
                </>
              ) : (
                <>
                  <Link href="/auth/login" style={{ background: '#ba252f', color: '#fff', textAlign: 'center', padding: '10px', borderRadius: 4, textDecoration: 'none', fontWeight: 600, fontSize: 14 }} onClick={() => setMobileOpen(false)}>Login</Link>
                  <Link href="/auth/register" style={{ border: '1px solid #ba252f', color: '#ba252f', textAlign: 'center', padding: '10px', borderRadius: 4, textDecoration: 'none', fontWeight: 600, fontSize: 14 }} onClick={() => setMobileOpen(false)}>Register</Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
