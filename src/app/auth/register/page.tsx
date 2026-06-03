'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, email: form.email, phone: form.phone, password: form.password }),
      });
      const data = await res.json();
      if (res.ok) {
        setAuth(data.user, data.token);
        toast.success('Account created successfully!');
        router.push('/account');
      } else {
        toast.error(data.error || 'Registration failed');
      }
    } catch {
      toast.error('Something went wrong');
    }
    setLoading(false);
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', border: '1px solid #ddd', borderRadius: 4, padding: '10px 12px',
    fontSize: 14, fontFamily: 'Outfit, sans-serif', boxSizing: 'border-box',
  };

  return (
    <div style={{ minHeight: '80vh', background: '#f9f9f9', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 16px' }}>
      <div style={{ background: '#fff', borderRadius: 8, border: '1px solid #f0f0f0', padding: '40px 36px', width: '100%', maxWidth: 420, boxShadow: '0 2px 16px rgba(0,0,0,0.06)' }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <Link href="/" style={{ textDecoration: 'none' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Ainak.pk" style={{ height: 40, objectFit: 'contain' }} />
          </Link>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: 'rgb(33,37,41)', marginTop: 16, marginBottom: 4 }}>Create Account</h1>
          <p style={{ fontSize: 13, color: '#888', margin: 0 }}>Join Pakistan&apos;s #1 eyewear store</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[
            { name: 'name', label: 'Full Name', type: 'text', placeholder: 'Ahmed Khan' },
            { name: 'email', label: 'Email Address', type: 'email', placeholder: 'you@example.com' },
            { name: 'phone', label: 'Phone Number', type: 'tel', placeholder: '+92 300 1234567' },
            { name: 'password', label: 'Password', type: 'password', placeholder: '••••••••' },
            { name: 'confirmPassword', label: 'Confirm Password', type: 'password', placeholder: '••••••••' },
          ].map(f => (
            <div key={f.name}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 5, color: '#555' }}>{f.label}</label>
              <input
                type={f.type}
                value={(form as any)[f.name]}
                onChange={e => setForm(prev => ({ ...prev, [f.name]: e.target.value }))}
                required
                placeholder={f.placeholder}
                style={inputStyle}
              />
            </div>
          ))}
          <button
            type="submit"
            disabled={loading}
            style={{ background: loading ? '#ccc' : '#ba252f', color: '#fff', border: 'none', padding: '13px', borderRadius: 4, fontSize: 15, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit', marginTop: 4 }}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: 13, color: '#888', marginTop: 20 }}>
          Already have an account?{' '}
          <Link href="/auth/login" style={{ color: '#ba252f', fontWeight: 600, textDecoration: 'none' }}>Login</Link>
        </p>
      </div>
    </div>
  );
}
