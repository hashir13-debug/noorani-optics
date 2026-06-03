'use client';
import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Upload } from 'lucide-react';
import { slugify } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function AdminCategories() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', slug: '', description: '', image: '', order: '0' });

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/categories');
      setCategories(await res.json());
    } catch { }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (name === 'name') setForm(f => ({ ...f, slug: slugify(value) }));
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.url) setForm(f => ({ ...f, image: data.url }));
    } catch { toast.error('Upload failed'); }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const method = editId ? 'PUT' : 'POST';
      const url = editId ? `/api/categories/${editId}` : '/api/categories';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, order: parseInt(form.order) }),
      });
      if (res.ok) {
        toast.success(editId ? 'Category updated!' : 'Category created!');
        setShowForm(false);
        setEditId(null);
        setForm({ name: '', slug: '', description: '', image: '', order: '0' });
        load();
      }
    } catch { toast.error('Failed'); }
  }

  function startEdit(cat: any) {
    setEditId(cat._id);
    setForm({ name: cat.name, slug: cat.slug, description: cat.description || '', image: cat.image || '', order: String(cat.order || 0) });
    setShowForm(true);
  }

  async function deleteCategory(id: string) {
    if (!confirm('Delete this category?')) return;
    try {
      await fetch(`/api/categories/${id}`, { method: 'DELETE' });
      toast.success('Deleted');
      load();
    } catch { toast.error('Failed'); }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-[#1a1a1a]">Categories</h2>
        <button onClick={() => { setShowForm(true); setEditId(null); setForm({ name: '', slug: '', description: '', image: '', order: '0' }); }}
          className="flex items-center gap-2 bg-[#1a1a1a] text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-[#c8a96e] transition-colors">
          <Plus size={16} /> Add Category
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-100 p-5 mb-5">
          <h3 className="font-semibold text-sm mb-4">{editId ? 'Edit' : 'New'} Category</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            {[{ name: 'name', label: 'Name *' }, { name: 'slug', label: 'Slug' }, { name: 'order', label: 'Order' }].map(f => (
              <div key={f.name}>
                <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
                <input name={f.name} value={(form as any)[f.name]} onChange={handleChange} required={f.name === 'name'}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#c8a96e]" />
              </div>
            ))}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Image</label>
              <label className="flex items-center gap-2 border border-gray-300 rounded-md px-3 py-2 text-sm cursor-pointer hover:border-[#c8a96e]">
                <Upload size={14} className="text-gray-400" />
                <span className="text-gray-500">{form.image ? 'Change image' : 'Upload image'}</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} rows={2}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#c8a96e] resize-none" />
            </div>
            <div className="col-span-2 flex gap-3">
              <button type="submit" className="bg-[#1a1a1a] text-white px-6 py-2 rounded-md text-sm font-medium hover:bg-[#c8a96e] transition-colors">
                {editId ? 'Save Changes' : 'Create Category'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="border border-gray-300 px-6 py-2 rounded-md text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {loading ? <div className="p-8 text-center text-gray-400">Loading...</div> :
          categories.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              <p className="text-4xl mb-3">🏷️</p>
              <p>No categories yet</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>{['Name', 'Slug', 'Order', 'Actions'].map(h => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>)}</tr>
              </thead>
              <tbody>
                {categories.map(cat => (
                  <tr key={cat._id} className="border-t border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{cat.name}</td>
                    <td className="px-4 py-3 text-gray-400 font-mono text-xs">{cat.slug}</td>
                    <td className="px-4 py-3 text-gray-400">{cat.order}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => startEdit(cat)} className="p-1.5 hover:bg-blue-50 rounded text-blue-600"><Edit size={14} /></button>
                        <button onClick={() => deleteCategory(cat._id)} className="p-1.5 hover:bg-red-50 rounded text-red-500"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
      </div>
    </div>
  );
}
