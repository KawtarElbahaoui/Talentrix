import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutGrid,
  Briefcase,
  PlusCircle,
  Users,
  Calendar,
  BarChart3,
  Settings,
  User,
  LogOut,
  Search,
  Bell,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationCenter from '../components/notifications/NotificationCenter';
import { useState } from 'react';

const NAV_ITEMS = [
  { to: '/company/dashboard', label: 'Dashboard', icon: LayoutGrid },
  { to: '/company/offers', label: 'Offers', icon: Briefcase },
  { to: '/company/offers/new', label: 'New Offer', icon: PlusCircle },
  { to: '/company/candidates', label: 'Recommended Candidatees', icon: Users },
  { to: '/company/interviews', label: 'Interviews', icon: Calendar },
  { to: '/company/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/company/profile', label: 'Profile', icon: User },
  { to: '/company/settings', label: 'Settings', icon: Settings },
];

export default function CompanyLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [search, setSearch] = useState('');

  const initials =
    (user?.company?.name || 'C')
      .split(' ')
      .map((w) => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* --- Sidebar --- */}
      <aside className="w-72 bg-white border-r border-gray-100 flex flex-col justify-between shrink-0">
        <div>
          <div className="px-6 py-6 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-[#128a9c] text-white flex items-center justify-center font-semibold text-sm">
                T
              </div>
              <span className="font-semibold text-gray-900">Talentrix</span>
            </div>
            <p className="text-xs text-gray-400 mt-1 ml-10">{user?.company?.name || 'Company'}</p>
          </div>

          <nav className="px-3 py-4 space-y-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#e9f7f8] text-[#128a9c]'
                      : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                  }`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="px-3 py-4 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-700 w-full transition"
          >
            <LogOut size={18} />
            Log out
          </button>
        </div>
      </aside>

      {/* --- Main --- */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-2 text-gray-400 max-w-md w-full">
            <Search size={18} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const q = search.trim();
                  if (q) navigate(`/company/candidates?q=${encodeURIComponent(q)}`);
                }
              }}
              placeholder="Search candidates, offers..."
              className="w-full text-sm outline-none placeholder:text-gray-400"
              aria-label="Search candidates and offers"
            />
          </div>
          <div className="flex items-center gap-5">
            <NotificationCenter />
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-[#128a9c] text-white flex items-center justify-center text-xs font-semibold">
                {initials}
              </div>
              <span className="text-sm font-medium text-gray-700">{user?.company?.name}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
