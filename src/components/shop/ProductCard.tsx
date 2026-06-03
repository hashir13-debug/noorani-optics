'use client';
import Link from 'next/link';
import { useCartStore } from '@/store/cartStore';
import toast from 'react-hot-toast';

export interface Product {
  _id: string;
  name: string;
  slug: string;
  price: number;
  salePrice?: number;
  images: string[];
  brand?: string;
  isFeatured?: boolean;
  tags?: string[];
}

function getLabels(p: Product) {
  const tags = (p.tags || []).map(t => t.toLowerCase());
  const out: { text: string; bg: string; color: string }[] = [];
  if (tags.some(t => t.includes('new'))) out.push({ text: 'New', bg: '#2C6145', color: '#fff' });
  if (tags.some(t => t.includes('polarized'))) out.push({ text: 'Polarized', bg: '#116EEF', color: '#fff' });
  if (p.isFeatured || tags.some(t => t.includes('premium'))) out.push({ text: 'Premium', bg: '#FFEF00', color: '#000' });
  if (tags.some(t => t.includes('hot'))) out.push({ text: 'Hot selling', bg: '#0045A6', color: '#fff' });
  return out;
}

export default function ProductCard({ product: p }: { product: Product }) {
  const addItem = useCartStore(s => s.addItem);
  const labels = getLabels(p);
  const discount = p.salePrice && p.salePrice < p.price
    ? Math.round(((p.price - p.salePrice) / p.price) * 100)
    : 0;

  function addToCart(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    addItem({ id: p._id, name: p.name, price: p.price, salePrice: p.salePrice, image: p.images[0] || '', quantity: 1, slug: p.slug });
    toast.success('Added to cart!');
  }

  return (
    /* Card — flex column so button is always at bottom regardless of name/label length */
    <div
      style={{
        position: 'relative',
        background: '#fff',
        border: '1px solid #f0f0f0',
        borderRadius: 4,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
      onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,.10)')}
      onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}
    >
      {/* ── Badges (absolute) ── */}
      {discount > 5 && (
        <span style={{ position: 'absolute', top: 6, left: 6, zIndex: 2, background: '#ba252f', color: '#fff', fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 3 }}>
          -{discount}%
        </span>
      )}
      <span style={{ position: 'absolute', top: 6, right: 6, zIndex: 2 }}>
        <Link
          href={`/tryon?product=${p.slug}`}
          onClick={e => e.stopPropagation()}
          style={{ background: '#ba252f', color: '#fff', fontSize: 11, fontWeight: 600, padding: '2px 6px', borderRadius: 4, display: 'inline-flex', alignItems: 'center', gap: 3, textDecoration: 'none' }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="https://ainak.pk/wp-content/uploads/2024/09/virtual-white-1.svg" alt="" width={16} height={13} />
          Try on
        </Link>
      </span>

      {/* ── Clickable area (image + info) ── */}
      <Link href={`/product/${p.slug}`} style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', flex: 1 }}>
        {/* Image — fixed 200px height, never cuts */}
        <div style={{ width: '100%', height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '12px 10px 8px', boxSizing: 'border-box', background: '#fff' }}>
          {p.images[0]
            ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={p.images[0]}
                alt={p.name}
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
              />
            )
            : <span style={{ fontSize: 40, color: '#ddd' }}>👓</span>
          }
        </div>

        {/* Labels */}
        {labels.length > 0 && (
          <div style={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center', padding: '0 6px 4px' }}>
            {labels.map(l => (
              <span key={l.text} style={{ background: l.bg, color: l.color, fontSize: 11, fontWeight: 600, padding: '2px 6px', borderRadius: 3 }}>{l.text}</span>
            ))}
          </div>
        )}

        {/* Name — flex:1 pushes everything below to bottom */}
        <div style={{ flex: 1, textAlign: 'center', padding: '4px 8px 2px' }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: 'rgb(98,98,98)', textTransform: 'uppercase', lineHeight: 1.3, display: 'block', wordBreak: 'break-word' }}>
            {p.name}
          </span>
        </div>

        {/* Price */}
        <div style={{ textAlign: 'center', padding: '3px 8px 6px' }}>
          {p.salePrice && p.salePrice < p.price ? (
            <div>
              <strong style={{ fontSize: 13, fontWeight: 900, color: 'rgb(33,37,41)' }}>Rs {p.salePrice.toLocaleString()}</strong>
              <span style={{ fontSize: 11, color: '#bbb', textDecoration: 'line-through', marginLeft: 5 }}>Rs {p.price.toLocaleString()}</span>
            </div>
          ) : (
            <strong style={{ fontSize: 13, fontWeight: 900, color: 'rgb(33,37,41)' }}>Rs {(p.salePrice ?? p.price).toLocaleString()}</strong>
          )}
        </div>
      </Link>

      {/* ── Add to Cart — always at bottom ── */}
      <div style={{ padding: '0 8px 8px' }}>
        <button
          onClick={addToCart}
          style={{ width: '100%', background: '#ba252f', color: '#fff', border: 'none', padding: '7px', borderRadius: 3, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
          onMouseEnter={e => (e.currentTarget.style.background = '#9e1f28')}
          onMouseLeave={e => (e.currentTarget.style.background = '#ba252f')}
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}
