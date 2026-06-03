'use client';
import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Upload, X } from 'lucide-react';
import { slugify } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [categories, setCategories] = useState<any[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [form, setForm] = useState<any>({
    name: '', slug: '', description: '', price: '', salePrice: '',
    brand: '', frameShape: '', material: '', gender: 'unisex',
    stock: '0', sku: '', tags: '', isFeatured: false, isActive: true, category: '',
  });

  useEffect(() => {
    Promise.all([
      fetch(`/api/products/${id}`).then(r => r.json()),
      fetch('/api/categories').then(r => r.json()),
    ]).then(([product, cats]) => {
      setCategories(cats);
      setForm({
        name: product.name || '',
        slug: product.slug || '',
        description: product.description || '',
        price: product.price || '',
        salePrice: product.salePrice || '',
        brand: product.brand || '',
        frameShape: product.frameShape || '',
        material: product.material || '',
        gender: product.gender || 'unisex',
        stock: product.stock || '0',
        sku: product.sku || '',
        tags: (product.tags || []).join(', '),
        isFeatured: product.isFeatured || false,
        isActive: product.isActive !== false,
        category: product.category?._id || product.category || '',
      });
      setImages(product.images || []);
      setFetching(false);
    }).catch(() => setFetching(false));
  }, [id]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setForm((f: any) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
    if (name === 'name') setForm((f: any) => ({ ...f, slug: slugify(value) }));
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files) return;
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append('file', file);
      try {
        const res = await fetch('/api/upload', { method: 'POST', body: fd });
        const data = await res.json();
        if (data.url) setImages(prev => [...prev, data.url]);
      } catch { toast.error('Upload failed'); }
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          price: parseFloat(form.price),
          salePrice: form.salePrice ? parseFloat(form.salePrice) : undefined,
          stock: parseInt(form.stock),
          tags: form.tags.split(',').map((t: string) => t.trim()).filter(Boolean),
          images,
        }),
      });
      if (res.ok) { toast.success('Product updated!'); router.push('/admin/products'); }
      else { const d = await res.json(); toast.error(d.error || 'Failed'); }
    } catch { toast.error('Something went wrong'); }
    setLoading(false);
  }

  if (fetching) return <div className="text-center py-20 text-gray-400">Loading...</div>;

  return (
    <div className="max-w-4xl">
      <h2 className="text-xl font-bold text-[#1a1a1a] mb-6">Edit Product</h2>
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-4">
              <h3 className="font-semibold text-sm">Basic Info</h3>
              {[
                { name: 'name', label: 'Name *', type: 'text' },
                { name: 'slug', label: 'Slug', type: 'text' },
              ].map(f => (
                <div key={f.name}>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
                  <input type={f.type} name={f.name} value={form[f.name]} onChange={handleChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#c8a96e]" />
                </div>
              ))}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                <textarea name="description" value={form.description} onChange={handleChange} rows={4}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#c8a96e] resize-none" />
              </div>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-4">
              <h3 className="font-semibold text-sm">Pricing & Stock</h3>
              <div className="grid grid-cols-2 gap-4">
                {['price', 'salePrice', 'stock', 'sku'].map(name => (
                  <div key={name}>
                    <label className="block text-xs font-medium text-gray-600 mb-1 capitalize">{name.replace(/([A-Z])/g, ' $1')}</label>
                    <input name={name} value={form[name]} onChange={handleChange} type={name === 'sku' ? 'text' : 'number'}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#c8a96e]" />
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-4">
              <h3 className="font-semibold text-sm">Attributes</h3>
              <div className="grid grid-cols-2 gap-4">
                {[{ name: 'brand', type: 'text' }, { name: 'material', type: 'text' }].map(f => (
                  <div key={f.name}>
                    <label className="block text-xs font-medium text-gray-600 mb-1 capitalize">{f.name}</label>
                    <input type={f.type} name={f.name} value={form[f.name]} onChange={handleChange}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#c8a96e]" />
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Shape</label>
                  <select name="frameShape" value={form.frameShape} onChange={handleChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#c8a96e]">
                    <option value="">Select</option>
                    {['square', 'rectangular', 'round', 'aviator', 'cat-eye', 'oval', 'wayfarer'].map(s => (
                      <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Gender</label>
                  <select name="gender" value={form.gender} onChange={handleChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#c8a96e]">
                    <option value="unisex">Unisex</option>
                    <option value="men">Men&apos;s</option>
                    <option value="women">Women&apos;s</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Tags</label>
                <input name="tags" value={form.tags} onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#c8a96e]" />
              </div>
            </div>
          </div>
          <div className="space-y-5">
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <h3 className="font-semibold text-sm mb-3">Images</h3>
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-4 cursor-pointer hover:border-[#c8a96e]">
                <Upload size={20} className="text-gray-400 mb-1" />
                <p className="text-xs text-gray-500">Upload images</p>
                <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
              {images.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-3">
                  {images.map((img, i) => (
                    <div key={i} className="relative aspect-square bg-gray-50 rounded-lg overflow-hidden group">
                      <Image src={img} alt="" fill className="object-contain p-1" />
                      <button type="button" onClick={() => setImages(prev => prev.filter((_, j) => j !== i))}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-3">
              <h3 className="font-semibold text-sm">Category & Status</h3>
              <select name="category" value={form.category} onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#c8a96e]">
                <option value="">No Category</option>
                {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
              {[{ name: 'isFeatured', label: 'Featured' }, { name: 'isActive', label: 'Active' }].map(f => (
                <label key={f.name} className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" name={f.name} checked={form[f.name]} onChange={handleChange} className="accent-[#c8a96e]" />
                  <span className="text-sm">{f.label}</span>
                </label>
              ))}
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-[#1a1a1a] text-white py-3 rounded-md font-semibold hover:bg-[#c8a96e] transition-colors disabled:opacity-60">
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
