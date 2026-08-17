
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  Sparkles,
  FileText,
  Bot,
  BarChart3,
  User,
  Settings,
  LogOut,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationCenter from '../components/notifications/NotificationCenter';

const NAV_ITEMS = [
  {
    to: '/student/dashboard',
    label: 'Dashboard',
    icon: LayoutGrid,
  },
  {
    to: '/student/recommendations',
    label: 'AI Recommendations',
    icon: Sparkles,
  },
  {
    to: '/student/applications',
    label: 'Applications',
    icon: FileText,
  },
  {
    to: '/student/assistant',
    label: 'AI Assistant',
    icon: Bot,
  },
  {
    to: '/student/cv-analysis',
    label: 'CV Analysis',
    icon: BarChart3,
  },
  {
    to: '/student/profile',
    label: 'Profile',
    icon: User,
  },
  {
    to: '/student/settings',
    label: 'Settings',
    icon: Settings,
  },
];

export default function StudentLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Récupération du profil local
  let localProfile = {};

  try {
    localProfile = JSON.parse(
      localStorage.getItem('talentrixStudentProfile') || '{}'
    );
  } catch {
    localProfile = {};
  }

  const firstName =
    user?.student?.firstName ||
    localProfile.firstName ||
    '';

  const lastName =
    user?.student?.lastName ||
    localProfile.lastName ||
    '';

  const initials =
    `${firstName?.[0] || ''}${lastName?.[0] || ''}`
      .toUpperCase() || 'ET';

  const avatar =
    user?.student?.linkedinImage ||
    user?.student?.profileImage ||
    localProfile.linkedinImage ||
    localProfile.profileImage ||
    '';

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate('/login');
    }
  };

  return (
    <div className="relative flex min-h-screen bg-gray-50">
      {/* =====================================================
          SIDEBAR
      ====================================================== */}
      <aside
        className="
          relative
          z-[100]
          w-72
          bg-white
          border-r
          border-gray-100
          flex
          flex-col
          justify-between
          shrink-0
          pointer-events-auto
        "
      >
        <div>
          {/* Logo */}
          <div className="px-6 py-6 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <div
                className="
                  h-8
                  w-8
                  rounded-full
                  bg-[#128a9c]
                  text-white
                  flex
                  items-center
                  justify-center
                  font-semibold
                  text-sm
                "
              >
                T
              </div>

              <span className="font-semibold text-gray-900">
                Talentrix
              </span>
            </div>
          </div>

          {/* Navigation */}
          <nav
            className="
              relative
              z-[100]
              px-3
              py-4
              space-y-1
              pointer-events-auto
            "
          >
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `
                    relative
                    z-[100]
                    flex
                    items-center
                    gap-3
                    px-3
                    py-2.5
                    rounded-lg
                    text-sm
                    font-medium
                    transition
                    cursor-pointer
                    pointer-events-auto
                    {
                      isActive
                        ? 'bg-[#e9f7f8] text-[#128a9c]'
                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                    }
                  `
                }
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Logout */}
        <div
          className="
            relative
            z-[100]
            px-3
            py-4
            border-t
            border-gray-100
          "
        >
          <button
            type="button"
            onClick={handleLogout}
            className="
              relative
              z-[100]
              flex
              items-center
              gap-3
              px-3
              py-2.5
              rounded-lg
              text-sm
              font-medium
              text-gray-500
              hover:bg-gray-50
              hover:text-gray-700
              w-full
              transition
              cursor-pointer
              pointer-events-auto
            "
          >
            <LogOut size={18} />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* =====================================================
          MAIN CONTENT
      ====================================================== */}
      <div
        className="relative z-10 flex flex-col flex-1 min-w-0 "
      >
        {/* Header */}
        <header
          className="
            relative
            z-[90]
            h-16
            bg-white
            border-b
            border-gray-100
            flex
            items-center
            justify-between
            px-8
            shrink-0
          "
        >
          {/* Search */}
          <div
            className="flex items-center w-full max-w-md gap-2 text-gray-400 "
          >
            <Search size={18} />

            <input
              type="text"
              placeholder="Search offers..."
              className="w-full text-sm outline-none placeholder:text-gray-400"
            />
          </div>

          {/* Header right */}
          <div className="flex items-center gap-5">
            {/* Notification */}
            <div
              className="
                relative
                z-[200]
                pointer-events-auto
              "
            >
              <NotificationCenter />
            </div>

            {/* User */}
            <div className="flex items-center gap-2">
              <div
                className="
                  relative
                  h-8
                  w-8
                  rounded-full
                  overflow-hidden
                  bg-[#128a9c]
                  text-white
                  flex
                  items-center
                  justify-center
                  text-xs
                  font-semibold
                "
              >
                {!avatar && (
                  <span className="absolute inset-0 flex items-center justify-center">
                    {initials}
                  </span>
                )}

                {avatar && (
                  <img
                    src={avatar}
                    alt={firstName || 'Student'}
                    className="relative object-cover w-full h-full"
                    onError={(event) => {
                      event.currentTarget.style.display = 'none';
                    }}
                  />
                )}
              </div>

              <span className="text-sm font-medium text-gray-700">
                {firstName}
              </span>
            </div>
          </div>
        </header>

        {/* Page */}
        <main
          className="relative z-10 flex-1 p-8 overflow-y-auto pointer-events-auto "
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
