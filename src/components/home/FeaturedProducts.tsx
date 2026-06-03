'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProductCard from '@/components/shop/ProductCard';

interface Product {
  _id: string;
  name: string;
  slug: string;
  price: number;
  salePrice?: number;
  images: string[];
  brand?: string;
  isFeatured?: boolean;
}

export default function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'featured' | 'new' | 'sale'>('featured');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const params = tab === 'featured'
          ? '?featured=true&limit=8'
          : tab === 'sale'
          ? '?sort=-salePrice&limit=8'
          : '?sort=-createdAt&limit=8';
        const res = await fetch(`/api/products${params}`);
        const data = await res.json();
        setProducts(data.products || []);
      } catch { setProducts([]); }
      setLoading(false);
    }
    load();
  }, [tab]);

  const tabs = [
    { key: 'featured', label: 'Featured' },
    { key: 'new', label: 'New Arrivals' },
    { key: 'sale', label: 'On Sale' },
  ] as const;

  return (
    <section className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h2 className="text-xl md:text-2xl font-bold text-[#1a1a1a]">Our Products</h2>
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                tab === t.key ? 'bg-[#1a1a1a] text-white' : 'text-gray-600 hover:text-[#1a1a1a]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-lg overflow-hidden border border-gray-100">
              <div className="skeleton aspect-square" />
              <div className="p-3 space-y-2">
                <div className="skeleton h-3 w-3/4 rounded" />
                <div className="skeleton h-4 rounded" />
                <div className="skeleton h-3 w-1/2 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">👓</p>
          <p>No products yet. Add products from the admin panel.</p>
          <Link href="/admin/products/new" className="mt-4 inline-block text-sm text-[#c8a96e] hover:underline">
            Add Products →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map(p => <ProductCard key={p._id} product={p} />)}
        </div>
      )}

      <div className="text-center mt-8">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 border-2 border-[#1a1a1a] text-[#1a1a1a] font-semibold px-8 py-3 rounded-md hover:bg-[#1a1a1a] hover:text-white transition-all"
        >
          View All Products →
        </Link>
      </div>
    </section>
  );
}
