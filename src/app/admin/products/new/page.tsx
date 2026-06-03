'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Upload, X, Plus } from 'lucide-react';
import { slugify } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function NewProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [form, setForm] = useState({
    name: '', slug: '', description: '', price: '', salePrice: '',
    brand: '', frameShape: '', material: '', gender: 'unisex',
    stock: '0', sku: '', tags: '', isFeatured: false, isActive: true,
    category: '',
  });
  const [images, setImages] = useState<string[]>([]);
  const [frameColors, setFrameColors] = useState<string[]>(['Black']);

  useEffect(() => {
    fetch('/api/categories').then(r => r.json()).then(setCategories).catch(() => {});
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
    if (name === 'name') setForm(f => ({ ...f, slug: slugify(value) }));
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files) return;
    setUploading(true);
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append('file', file);
      try {
        const res = await fetch('/api/upload', { method: 'POST', body: fd });
        const data = await res.json();
        if (data.url) setImages(prev => [...prev, data.url]);
      } catch { toast.error('Upload failed'); }
    }
    setUploading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.price) { toast.error('Name and price required'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          price: parseFloat(form.price),
          salePrice: form.salePrice ? parseFloat(form.salePrice) : undefined,
          stock: parseInt(form.stock),
          tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
          frameColor: frameColors,
          images,
        }),
      });
      if (res.ok) {
        toast.success('Product created!');
        router.push('/admin/products');
      } else {
        const d = await res.json();
        toast.error(d.error || 'Failed to create product');
      }
    } catch { toast.error('Something went wrong'); }
    setLoading(false);
  }

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-[#1a1a1a]">Add New Product</h2>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main info */}
          <div className="lg:col-span-2 space-y-5">
            {/* Basic */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <h3 className="font-semibold text-sm text-[#1a1a1a] mb-4">Basic Information</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Product Name *</label>
                  <input name="name" value={form.name} onChange={handleChange} required
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#c8a96e]" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Slug (URL)</label>
                  <input name="slug" value={form.slug} onChange={handleChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#c8a96e] font-mono text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                  <textarea name="description" value={form.description} onChange={handleChange} rows={4}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#c8a96e] resize-none" />
                </div>
              </div>
            </div>

            {/* Pricing */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <h3 className="font-semibold text-sm text-[#1a1a1a] mb-4">Pricing & Inventory</h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { name: 'price', label: 'Regular Price (Rs.) *', type: 'number' },
                  { name: 'salePrice', label: 'Sale Price (Rs.)', type: 'number' },
                  { name: 'stock', label: 'Stock Quantity', type: 'number' },
                  { name: 'sku', label: 'SKU', type: 'text' },
                ].map(f => (
                  <div key={f.name}>
                    <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
                    <input type={f.type} name={f.name} value={(form as any)[f.name]} onChange={handleChange}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#c8a96e]" />
                  </div>
                ))}
              </div>
            </div>

            {/* Attributes */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <h3 className="font-semibold text-sm text-[#1a1a1a] mb-4">Frame Attributes</h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { name: 'brand', label: 'Brand', type: 'text', placeholder: 'Ray-Ban' },
                  { name: 'material', label: 'Material', type: 'text', placeholder: 'Acetate' },
                ].map(f => (
                  <div key={f.name}>
                    <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
                    <input type={f.type} name={f.name} value={(form as any)[f.name]} onChange={handleChange} placeholder={f.placeholder}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#c8a96e]" />
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Frame Shape</label>
                  <select name="frameShape" value={form.frameShape} onChange={handleChange}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#c8a96e]">
                    <option value="">Select Shape</option>
                    {['Square', 'Rectangular', 'Round', 'Aviator', 'Cat Eye', 'Oval', 'Wayfarer'].map(s => (
                      <option key={s} value={s.toLowerCase()}>{s}</option>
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
              <div className="mt-4">
                <label className="block text-xs font-medium text-gray-600 mb-1">Tags (comma separated)</label>
                <input name="tags" value={form.tags} onChange={handleChange} placeholder="rayban, sunglasses, uv400"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#c8a96e]" />
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-5">
            {/* Images */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <h3 className="font-semibold text-sm text-[#1a1a1a] mb-3">Product Images</h3>
              <label className={`flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-6 cursor-pointer hover:border-[#c8a96e] transition-colors ${uploading ? 'opacity-60' : ''}`}>
                <Upload size={24} className="text-gray-400 mb-2" />
                <p className="text-xs text-gray-500 text-center">Click to upload images<br />(JPG, PNG, WebP)</p>
                <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
              </label>
              {uploading && <p className="text-xs text-center text-[#c8a96e] mt-2">Uploading...</p>}
              {images.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-3">
                  {images.map((img, i) => (
                    <div key={i} className="relative aspect-square bg-gray-50 rounded-lg overflow-hidden group">
                      <Image src={img} alt="" fill className="object-contain p-1" />
                      <button type="button" onClick={() => setImages(prev => prev.filter((_, j) => j !== i))}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Category & Status */}
            <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-4">
              <h3 className="font-semibold text-sm text-[#1a1a1a]">Category & Status</h3>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
                <select name="category" value={form.category} onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#c8a96e]">
                  <option value="">Select Category</option>
                  {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="isFeatured" checked={form.isFeatured} onChange={handleChange} className="accent-[#c8a96e]" />
                <span className="text-sm">Featured Product</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="isActive" checked={form.isActive} onChange={handleChange} className="accent-[#c8a96e]" />
                <span className="text-sm">Active (visible on site)</span>
              </label>
            </div>

            {/* Submit */}
            <button type="submit" disabled={loading}
              className="w-full bg-[#1a1a1a] text-white py-3 rounded-md font-semibold hover:bg-[#c8a96e] transition-colors disabled:opacity-60">
              {loading ? 'Creating...' : 'Create Product'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
