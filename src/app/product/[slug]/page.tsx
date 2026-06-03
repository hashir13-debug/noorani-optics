'use client';
import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useCartStore } from '@/store/cartStore';
import toast from 'react-hot-toast';

interface Product {
  _id: string;
  name: string;
  slug: string;
  price: number;
  salePrice?: number;
  images: string[];
  brand?: string;
  description?: string;
  frameShape?: string;
  material?: string;
  gender?: string;
  stock?: number;
  isFeatured?: boolean;
  tags?: string[];
  category?: { name: string; slug: string };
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

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [mainImg, setMainImg] = useState(0);
  const [qty, setQty] = useState(1);
  const addItem = useCartStore(s => s.addItem);

  useEffect(() => {
    fetch(`/api/products/${slug}`)
      .then(r => r.json())
      .then(d => { if (d && d.slug) setProduct(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [slug]);

  function handleAddToCart() {
    if (!product) return;
    addItem({
      id: product._id,
      name: product.name,
      price: product.price,
      salePrice: product.salePrice,
      image: product.images[0] || '',
      quantity: qty,
      slug: product.slug,
    });
    toast.success(`${product.name} added to cart!`);
  }

  if (loading) return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 16px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}>
        <div className="skeleton" style={{ aspectRatio: '1', borderRadius: 8 }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 20, borderRadius: 4 }} />)}
        </div>
      </div>
    </div>
  );

  if (!product) return (
    <div style={{ textAlign: 'center', padding: '80px 16px' }}>
      <p style={{ fontSize: 48, marginBottom: 12 }}>😕</p>
      <p style={{ fontWeight: 600, color: '#555' }}>Product not found</p>
      <Link href="/shop" style={{ marginTop: 16, display: 'inline-block', color: '#ba252f', textDecoration: 'none' }}>← Back to Shop</Link>
    </div>
  );

  const labels = getLabels(product);
  const dispPrice = product.salePrice ?? product.price;

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 16px 60px' }}>
      {/* Breadcrumb */}
      <nav style={{ fontSize: 13, color: '#888', marginBottom: 20, display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
        <Link href="/" style={{ color: '#888', textDecoration: 'none' }}>Home</Link>
        <span>›</span>
        <Link href="/shop" style={{ color: '#888', textDecoration: 'none' }}>Shop</Link>
        <span>›</span>
        <span style={{ color: 'rgb(33,37,41)' }}>{product.name}</span>
      </nav>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}>
        {/* Images */}
        <div>
          <div style={{ background: '#f9f9f9', borderRadius: 6, border: '1px solid #eee', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 380, padding: 24, marginBottom: 12 }}>
            {product.images.length > 0
              ? <img src={product.images[mainImg]} alt={product.name} style={{ maxWidth: '100%', maxHeight: 360, objectFit: 'contain' }} />
              : <span style={{ fontSize: 64, color: '#ddd' }}>👓</span>
            }
          </div>
          {product.images.length > 1 && (
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto' }}>
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setMainImg(i)}
                  style={{ flexShrink: 0, width: 64, height: 64, borderRadius: 4, border: `2px solid ${mainImg === i ? '#ba252f' : '#e0e0e0'}`, background: '#f9f9f9', padding: 4, cursor: 'pointer', overflow: 'hidden' }}>
                  <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          {product.brand && (
            <p style={{ fontSize: 12, fontWeight: 700, color: '#ba252f', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>{product.brand}</p>
          )}
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'rgb(33,37,41)', marginBottom: 10, textTransform: 'uppercase', lineHeight: 1.3 }}>{product.name}</h1>

          {/* Labels */}
          {labels.length > 0 && (
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 14 }}>
              {labels.map(l => (
                <span key={l.text} style={{ background: l.bg, color: l.color, fontSize: 13, fontWeight: 600, padding: '2px 8px', borderRadius: 3 }}>{l.text}</span>
              ))}
            </div>
          )}

          {/* Price */}
          <div style={{ marginBottom: 20 }}>
            {product.salePrice ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <strong style={{ fontSize: 28, fontWeight: 900, color: 'rgb(33,37,41)' }}>Rs {product.salePrice.toLocaleString()}</strong>
                <span style={{ fontSize: 16, color: '#bbb', textDecoration: 'line-through' }}>Rs {product.price.toLocaleString()}</span>
              </div>
            ) : (
              <strong style={{ fontSize: 28, fontWeight: 900, color: 'rgb(33,37,41)' }}>Rs {dispPrice.toLocaleString()}</strong>
            )}
          </div>

          {/* Quantity */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <span style={{ fontSize: 14, fontWeight: 600 }}>Quantity:</span>
            <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #ddd', borderRadius: 4, overflow: 'hidden' }}>
              <button onClick={() => setQty(q => Math.max(1, q - 1))}
                style={{ width: 36, height: 36, background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#555' }}>−</button>
              <span style={{ width: 36, textAlign: 'center', fontSize: 15, fontWeight: 600 }}>{qty}</span>
              <button onClick={() => setQty(q => q + 1)}
                style={{ width: 36, height: 36, background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#555' }}>+</button>
            </div>
          </div>

          {/* Buttons */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
            <button onClick={handleAddToCart}
              style={{ flex: 1, background: '#ba252f', color: '#fff', border: 'none', padding: '12px 20px', borderRadius: 4, fontSize: 15, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
              onMouseEnter={e => (e.currentTarget.style.background = '#9e1f28')}
              onMouseLeave={e => (e.currentTarget.style.background = '#ba252f')}>
              Add to Cart
            </button>
            <Link href={`/tryon?product=${product.slug}`}
              style={{ display: 'flex', alignItems: 'center', gap: 6, border: '2px solid #ba252f', color: '#ba252f', padding: '12px 20px', borderRadius: 4, fontSize: 15, fontWeight: 700, textDecoration: 'none', whiteSpace: 'nowrap' }}
              onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.background = '#ba252f'; (e.currentTarget as HTMLAnchorElement).style.color = '#fff'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.background = 'transparent'; (e.currentTarget as HTMLAnchorElement).style.color = '#ba252f'; }}>
              <img src="https://ainak.pk/wp-content/uploads/2024/09/virtual-white-1.svg" alt="" width={22} height={18} style={{ filter: 'invert(28%) sepia(76%) saturate(700%) hue-rotate(330deg)' }} />
              Try On
            </Link>
          </div>

          <button onClick={() => { handleAddToCart(); window.location.href = '/checkout'; }}
            style={{ width: '100%', background: '#ba252f', color: '#fff', border: 'none', padding: '13px', borderRadius: 4, fontSize: 15, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', marginBottom: 16 }}
            onMouseEnter={e => (e.currentTarget.style.background = '#9e1f28')}
            onMouseLeave={e => (e.currentTarget.style.background = '#ba252f')}>
            Buy Now
          </button>

          {/* Details */}
          {(product.frameShape || product.material || product.gender) && (
            <div style={{ background: '#f9f9f9', borderRadius: 6, padding: 16, marginBottom: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {product.frameShape && <div><p style={{ fontSize: 11, color: '#999', textTransform: 'uppercase', margin: '0 0 2px' }}>Shape</p><p style={{ fontSize: 14, fontWeight: 500, margin: 0, textTransform: 'capitalize' }}>{product.frameShape}</p></div>}
              {product.material && <div><p style={{ fontSize: 11, color: '#999', textTransform: 'uppercase', margin: '0 0 2px' }}>Material</p><p style={{ fontSize: 14, fontWeight: 500, margin: 0, textTransform: 'capitalize' }}>{product.material}</p></div>}
              {product.gender && <div><p style={{ fontSize: 11, color: '#999', textTransform: 'uppercase', margin: '0 0 2px' }}>Gender</p><p style={{ fontSize: 14, fontWeight: 500, margin: 0, textTransform: 'capitalize' }}>{product.gender}</p></div>}
            </div>
          )}

          {/* Trust badges */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
            {[['🚚', 'Free Delivery', 'All over Pakistan'], ['🔄', '7 Days Return', 'Easy returns'], ['✅', 'Authentic', '100% Original']].map(([icon, label, sub]) => (
              <div key={label} style={{ textAlign: 'center', padding: '10px 6px', background: '#f9f9f9', borderRadius: 6, border: '1px solid #eee' }}>
                <div style={{ fontSize: 20 }}>{icon}</div>
                <p style={{ fontSize: 11, fontWeight: 700, margin: '4px 0 2px', color: 'rgb(33,37,41)' }}>{label}</p>
                <p style={{ fontSize: 10, color: '#999', margin: 0 }}>{sub}</p>
              </div>
            ))}
          </div>

          {product.description && (
            <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid #eee' }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>Description</h3>
              <p style={{ fontSize: 14, color: '#666', lineHeight: 1.7 }}>{product.description}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
