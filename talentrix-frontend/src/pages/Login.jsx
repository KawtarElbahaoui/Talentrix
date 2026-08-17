import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { oauthUrl } from '../api/authApi';

const ROLE_REDIRECTS = {
  STUDENT: '/student/dashboard',
  COMPANY: '/company/dashboard',
  SCHOOL: '/school/dashboard',
};

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthError = params.get('oauthError');
    if (oauthError) setError(oauthError);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const user = await login(form.email, form.password);
      navigate(ROLE_REDIRECTS[user.role] || '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Une erreur est survenue.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-1">Sign in to Talentrix</h1>
        <p className="text-sm text-gray-500 mb-6">Access your student, company, or school workspace.</p>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 text-red-700 text-sm px-4 py-3 border border-red-100">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 mb-5">
          <button type="button" onClick={() => { window.location.href = oauthUrl('google'); }} className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition">
            <span className="font-bold text-[#4285F4]">G</span> Google
          </button>
          <button type="button" onClick={() => { window.location.href = oauthUrl('linkedin'); }} className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition">
            <span className="h-5 w-5 rounded bg-[#0A66C2] text-white text-xs font-bold flex items-center justify-center">in</span> LinkedIn
          </button>
        </div>
        <div className="flex items-center gap-3 mb-5"><div className="flex-1 h-px bg-gray-100"/><span className="text-xs text-gray-400">or use email</span><div className="flex-1 h-px bg-gray-100"/></div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#128a9c]"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#128a9c]"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-[#128a9c] text-white text-sm font-medium py-2.5 hover:bg-[#0a1e24] transition disabled:opacity-60"
          >
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="text-sm text-gray-500 mt-6 text-center">
          No account yet?{' '}
          <Link to="/" className="text-[#128a9c] font-medium hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
