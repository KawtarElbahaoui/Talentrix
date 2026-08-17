import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLE_REDIRECTS = { STUDENT: '/student/dashboard', COMPANY: '/company/dashboard', SCHOOL: '/school/dashboard' };

export default function OAuthCallback() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [error, setError] = useState('');

  useEffect(() => {
    const run = async () => {
      try {
        const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
        const token = hash.get('accessToken');
        const role = hash.get('role');
        if (!token) throw new Error('Le fournisseur de connexion n’a pas renvoyé de session.');
        localStorage.setItem('accessToken', token);
        const user = await refreshUser();
        const targetRole = user?.role || role;
        window.history.replaceState({}, document.title, '/oauth/callback');
        navigate(ROLE_REDIRECTS[targetRole] || '/', { replace: true });
      } catch (e) {
        localStorage.removeItem('accessToken');
        setError(e?.message || 'Connexion OAuth impossible.');
      }
    };
    run();
  }, [navigate, refreshUser]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center max-w-md">
        {error ? <><h1 className="text-xl font-semibold text-gray-900 mb-2">Connexion impossible</h1><p className="text-sm text-red-600 mb-5">{error}</p><button onClick={() => navigate('/login')} className="px-5 py-2.5 rounded-lg bg-[#128a9c] text-white text-sm font-semibold">Retour à la connexion</button></> : <><div className="h-10 w-10 rounded-full border-2 border-[#128a9c] border-t-transparent animate-spin mx-auto mb-4"/><p className="text-sm text-gray-500">Finalisation de votre connexion Talentrix…</p></>}
      </div>
    </div>
  );
}
