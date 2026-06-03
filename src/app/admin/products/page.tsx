'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function AdminProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pages = Math.ceil(total / 20);

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '20', page: String(page) });
      if (search) params.set('search', search);
      const res = await fetch(`/api/products?${params}`);
      const data = await res.json();
      setProducts(data.products || []);
      setTotal(data.total || 0);
    } catch { }
    setLoading(false);
  }

  useEffect(() => { load(); }, [page, search]);

  async function deleteProduct(id: string, name: string) {
    if (!confirm(`Delete "${name}"?`)) return;
    try {
      await fetch(`/api/products/${id}`, { method: 'DELETE' });
      toast.success('Product deleted');
      load();
    } catch { toast.error('Failed to delete'); }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-[#1a1a1a]">Products</h2>
          <p className="text-sm text-gray-500">{total} total products</p>
        </div>
        <Link href="/admin/products/new" className="flex items-center gap-2 bg-[#1a1a1a] text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-[#c8a96e] transition-colors">
          <Plus size={16} /> Add Product
        </Link>
      </div>

      {/* Search */}
      <div className="bg-white border border-gray-100 rounded-xl p-4 mb-4 flex gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search products..."
            className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:border-[#c8a96e]"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading...</div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-4xl mb-3">📦</p>
            <p className="font-medium text-gray-600 mb-4">No products yet</p>
            <Link href="/admin/products/new" className="bg-[#1a1a1a] text-white px-6 py-2 rounded-md text-sm font-medium hover:bg-[#c8a96e] transition-colors">
              Add First Product
            </Link>
          </div>
        ) : (
          <>
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {['', 'Product', 'Price', 'Stock', 'Status', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p._id} className="border-t border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden relative">
                        {p.images?.[0] ? (
                          <Image src={p.images[0]} alt={p.name} fill className="object-contain p-1" />
                        ) : <div className="w-full h-full flex items-center justify-center text-lg">👓</div>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#1a1a1a] line-clamp-1">{p.name}</p>
                      {p.brand && <p className="text-xs text-gray-400">{p.brand}</p>}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#c8a96e]">
                      {p.salePrice ? (
                        <div>
                          <span>{formatPrice(p.salePrice)}</span>
                          <span className="text-xs text-gray-400 line-through ml-1">{formatPrice(p.price)}</span>
                        </div>
                      ) : formatPrice(p.price)}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium ${p.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
                        {p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${p.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {p.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link href={`/admin/products/${p._id}`} className="p-1.5 hover:bg-blue-50 rounded text-blue-600">
                          <Edit size={14} />
                        </Link>
                        <button onClick={() => deleteProduct(p._id, p.name)} className="p-1.5 hover:bg-red-50 rounded text-red-500">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {pages > 1 && (
              <div className="flex justify-center gap-2 py-4 border-t border-gray-100">
                {Array.from({ length: pages }).map((_, i) => (
                  <button key={i} onClick={() => setPage(i + 1)}
                    className={`w-8 h-8 rounded text-sm font-medium transition-colors ${page === i + 1 ? 'bg-[#1a1a1a] text-white' : 'border border-gray-200 hover:border-[#c8a96e]'}`}>
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
