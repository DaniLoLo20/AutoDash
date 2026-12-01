'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';

export default function LoginPage() {
  const [email,    setEmail]    = useState('demo@autodash.local');
  const [password, setPassword] = useState('Demo2024!');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const { login } = useAuthStore();
  const router    = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4"
         style={{ backgroundImage: 'linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center"
                 style={{ background: 'linear-gradient(135deg, #00d4ff 0%, #0097b8 100%)' }}>
              <span className="text-black font-black text-lg">A</span>
            </div>
            <span className="text-2xl font-bold" style={{ background: 'linear-gradient(135deg, #00d4ff 0%, #0097b8 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              AutoDash
            </span>
          </div>
          <p className="text-sm" style={{ color: '#6b7280' }}>Vehicle Telemetry Platform</p>
        </div>

        {/* Card */}
        <div className="rounded-xl p-8"
             style={{ backgroundColor: '#1a2235', border: '1px solid #1e2d3d', boxShadow: '0 0 20px rgba(0,212,255,0.1)' }}>
          <h1 className="text-xl font-semibold text-white mb-6">Sign in</h1>

          {error && (
            <div className="mb-4 p-3 rounded-lg text-sm"
                 style={{ backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#9ca3af' }}>Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg text-white outline-none transition-all"
                style={{ backgroundColor: '#0a0e1a', border: '1px solid #1e2d3d' }}
                onFocus={e => { e.target.style.borderColor = '#00d4ff'; e.target.style.boxShadow = '0 0 0 1px #00d4ff'; }}
                onBlur={e => { e.target.style.borderColor = '#1e2d3d'; e.target.style.boxShadow = 'none'; }}
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: '#9ca3af' }}>Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg text-white outline-none transition-all"
                style={{ backgroundColor: '#0a0e1a', border: '1px solid #1e2d3d' }}
                onFocus={e => { e.target.style.borderColor = '#00d4ff'; e.target.style.boxShadow = '0 0 0 1px #00d4ff'; }}
                onBlur={e => { e.target.style.borderColor = '#1e2d3d'; e.target.style.boxShadow = 'none'; }}
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg font-semibold transition-opacity"
              style={{ background: 'linear-gradient(135deg, #00d4ff 0%, #0097b8 100%)', color: '#000', opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 p-3 rounded-lg" style={{ backgroundColor: '#0a0e1a', border: '1px solid #1e2d3d' }}>
            <p className="text-xs text-center mb-2" style={{ color: '#6b7280' }}>Default credentials</p>
            <div className="space-y-1">
              <p className="text-xs text-center" style={{ color: '#9ca3af' }}>
                Admin: <span style={{ color: '#00d4ff' }}>admin@autodash.local</span> / <span style={{ color: '#00d4ff' }}>AutoDash2024!</span>
              </p>
              <p className="text-xs text-center" style={{ color: '#9ca3af' }}>
                Demo: <span style={{ color: '#22c55e' }}>demo@autodash.local</span> / <span style={{ color: '#22c55e' }}>Demo2024!</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
