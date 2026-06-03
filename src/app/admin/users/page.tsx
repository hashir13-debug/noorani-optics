'use client';
import { useEffect, useState } from 'react';

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/users?limit=50').then(r => r.json()).then(d => {
      setUsers(d.users || []);
      setTotal(d.total || 0);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-bold text-[#1a1a1a]">Users</h2>
        <p className="text-sm text-gray-500">{total} registered users</p>
      </div>
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        {loading ? <div className="p-8 text-center text-gray-400">Loading...</div> :
          users.length === 0 ? <div className="p-12 text-center text-gray-400"><p className="text-4xl mb-3">👥</p><p>No users yet</p></div> : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>{['Name', 'Email', 'Phone', 'Role', 'Status', 'Joined'].map(h => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>)}</tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user._id} className="border-t border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{user.name}</td>
                    <td className="px-4 py-3 text-gray-500">{user.email}</td>
                    <td className="px-4 py-3 text-gray-500">{user.phone || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${user.role === 'admin' ? 'bg-[#c8a96e]/20 text-[#c8a96e]' : 'bg-gray-100 text-gray-500'}`}>{user.role}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium ${user.isActive ? 'text-green-600' : 'text-red-500'}`}>{user.isActive ? 'Active' : 'Inactive'}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{new Date(user.createdAt).toLocaleDateString('en-PK')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
      </div>
    </div>
  );
}
