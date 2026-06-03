'use client';
import { useEffect, useState } from 'react';
import { Upload, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminSettings() {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/settings').then(r => r.json()).then(d => { setSettings(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  async function handleUpload(field: string, file: File) {
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.url) setSettings((s: any) => ({ ...s, [field]: data.url }));
    } catch { toast.error('Upload failed'); }
  }

  async function handleBannerUpload(index: number, file: File) {
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.url) {
        const banners = [...(settings.heroBanners || [])];
        banners[index] = { ...banners[index], image: data.url };
        setSettings((s: any) => ({ ...s, heroBanners: banners }));
      }
    } catch { toast.error('Upload failed'); }
  }

  function updateBanner(index: number, key: string, value: string) {
    const banners = [...(settings.heroBanners || [])];
    banners[index] = { ...banners[index], [key]: value };
    setSettings((s: any) => ({ ...s, heroBanners: banners }));
  }

  function addBanner() {
    setSettings((s: any) => ({ ...s, heroBanners: [...(s.heroBanners || []), { image: '', title: '', subtitle: '', link: '' }] }));
  }

  function removeBanner(index: number) {
    setSettings((s: any) => ({ ...s, heroBanners: (s.heroBanners || []).filter((_: any, i: number) => i !== index) }));
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (res.ok) toast.success('Settings saved!');
      else toast.error('Failed to save');
    } catch { toast.error('Error'); }
    setSaving(false);
  }

  if (loading) return <div className="text-center py-20 text-gray-400">Loading...</div>;
  if (!settings) return null;

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-[#1a1a1a]">Site Settings</h2>
        <button onClick={handleSave} disabled={saving}
          className="bg-[#1a1a1a] text-white px-6 py-2 rounded-md text-sm font-semibold hover:bg-[#c8a96e] transition-colors disabled:opacity-60">
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      <div className="space-y-5">
        {/* General */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="font-semibold text-sm mb-4">General</h3>
          <div className="grid grid-cols-2 gap-4">
            {[
              { key: 'siteName', label: 'Site Name' },
              { key: 'siteTagline', label: 'Tagline' },
              { key: 'contactEmail', label: 'Contact Email' },
              { key: 'contactPhone', label: 'Contact Phone' },
              { key: 'whatsappNumber', label: 'WhatsApp Number' },
              { key: 'address', label: 'Address' },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
                <input
                  value={settings[f.key] || ''}
                  onChange={e => setSettings((s: any) => ({ ...s, [f.key]: e.target.value }))}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#c8a96e]"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Logo */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="font-semibold text-sm mb-4">Logo & Favicon</h3>
          <div className="grid grid-cols-2 gap-4">
            {[{ key: 'logo', label: 'Logo' }, { key: 'favicon', label: 'Favicon' }].map(f => (
              <div key={f.key}>
                <label className="block text-xs font-medium text-gray-600 mb-2">{f.label}</label>
                {settings[f.key] && (
                  <img src={settings[f.key]} alt={f.label} className="h-12 mb-2 rounded border border-gray-100 p-1 object-contain bg-gray-50" />
                )}
                <label className="flex items-center gap-2 border border-gray-300 rounded-md px-3 py-2 text-sm cursor-pointer hover:border-[#c8a96e]">
                  <Upload size={14} className="text-gray-400" />
                  <span className="text-gray-500">Upload {f.label}</span>
                  <input type="file" accept="image/*" onChange={e => e.target.files?.[0] && handleUpload(f.key, e.target.files[0])} className="hidden" />
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Hero Banners */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-sm">Hero Banners</h3>
            <button onClick={addBanner} className="flex items-center gap-1 text-xs text-[#c8a96e] hover:underline">
              <Plus size={12} /> Add Banner
            </button>
          </div>
          <div className="space-y-4">
            {(settings.heroBanners || []).map((banner: any, i: number) => (
              <div key={i} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-medium text-gray-500">Banner {i + 1}</span>
                  <button onClick={() => removeBanner(i)} className="text-red-400 hover:text-red-600">
                    <X size={14} />
                  </button>
                </div>
                {banner.image && (
                  <img src={banner.image} alt="" className="h-16 mb-2 rounded object-cover w-full" />
                )}
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { key: 'title', placeholder: 'Banner Title' },
                    { key: 'subtitle', placeholder: 'Subtitle' },
                    { key: 'link', placeholder: '/shop or /sunglasses' },
                  ].map(f => (
                    <div key={f.key} className={f.key === 'link' ? 'col-span-2' : ''}>
                      <input
                        value={banner[f.key] || ''}
                        onChange={e => updateBanner(i, f.key, e.target.value)}
                        placeholder={f.placeholder}
                        className="w-full border border-gray-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-[#c8a96e]"
                      />
                    </div>
                  ))}
                  <div className="col-span-2">
                    <label className="flex items-center gap-2 border border-gray-200 rounded px-2 py-1.5 text-xs cursor-pointer hover:border-[#c8a96e]">
                      <Upload size={12} className="text-gray-400" />
                      <span className="text-gray-500">Upload Banner Image</span>
                      <input type="file" accept="image/*" onChange={e => e.target.files?.[0] && handleBannerUpload(i, e.target.files[0])} className="hidden" />
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Social */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="font-semibold text-sm mb-4">Social Media Links</h3>
          <div className="grid grid-cols-2 gap-4">
            {['facebook', 'instagram', 'tiktok', 'youtube'].map(platform => (
              <div key={platform}>
                <label className="block text-xs font-medium text-gray-600 mb-1 capitalize">{platform}</label>
                <input
                  value={settings.socialLinks?.[platform] || ''}
                  onChange={e => setSettings((s: any) => ({ ...s, socialLinks: { ...s.socialLinks, [platform]: e.target.value } }))}
                  placeholder={`https://${platform}.com/...`}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#c8a96e]"
                />
              </div>
            ))}
          </div>
        </div>

        <button onClick={handleSave} disabled={saving}
          className="w-full bg-[#1a1a1a] text-white py-3 rounded-md font-semibold hover:bg-[#c8a96e] transition-colors disabled:opacity-60">
          {saving ? 'Saving...' : 'Save All Settings'}
        </button>
      </div>
    </div>
  );
}
