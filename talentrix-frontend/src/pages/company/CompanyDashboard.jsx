import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, FileText, Calendar, Target } from 'lucide-react';
import { companyApi } from '../../api/companyApi';
import { useAuth } from '../../context/AuthContext';
import { CANDIDATES } from '../onboarding/OnboardingRecommendedCandidates';

function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 flex-1">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-500">{label}</span>
        <Icon size={18} className="text-[#128a9c]" />
      </div>
      <p className="text-2xl font-semibold text-gray-900">{value}</p>
    </div>
  );
}

function initialsOf(firstName, lastName) {
  return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
}

export default function CompanyDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCandidates, setSelectedCandidates] = useState([]);

  useEffect(() => {
    const selectedIds = JSON.parse(localStorage.getItem('talentrix_company_selected_candidates') || '[]');
    const localOffers = JSON.parse(localStorage.getItem('talentrix_company_offers') || '[]');
    setSelectedCandidates(CANDIDATES.filter((candidate) => selectedIds.includes(candidate.id) || localOffers.length > 0));

    companyApi
      .getDashboard()
      .then((res) => setStats(res.data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-gray-400">Loading...</p>;

  const apiTopCandidates = stats?.topCandidatees || [];
  const selectedTopCandidates = selectedCandidates.map((candidate) => ({
    id: `selected-${candidate.id}`,
    isSelectedFromOnboarding: true,
    matchScore: candidate.score,
    student: {
      firstName: candidate.name.split(" ")[0],
      lastName: candidate.name.split(" ").slice(1).join(" "),
      level: "Engineering",
      school: { name: candidate.school },
    },
  }));
  const topCandidates = apiTopCandidates.length ? [...selectedTopCandidates, ...apiTopCandidates] : selectedTopCandidates;

  return (
    <div className="space-y-6 animate-fadeInUp">
      {/* Welcome banner */}
      <div className="bg-[#e9f7f8]/60 border border-[#e9f7f8] rounded-2xl p-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-1">
            Hello, {user?.company?.name} 🚀
          </h1>
          <p className="text-gray-500 mb-4">Your first AI recommendations are ready.</p>
          <button
            onClick={() => navigate('/company/candidates')}
            className="bg-[#128a9c] text-white text-sm font-medium px-5 py-2.5 rounded-lg hover:bg-[#0a1e24] transition"
          >
            View Candidates →
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="flex gap-4">
        <StatCard label="Active Offers" value={stats?.activeOffers ?? 0} icon={Briefcase} />
        <StatCard label="Applications" value={stats?.totalApplications ?? 0} icon={FileText} />
        <StatCard label="Interviews" value={stats?.upcomingInterviews ?? 0} icon={Calendar} />
        <StatCard label="Average Match Score" value={`${stats?.avgMatchScore ?? 0}%`} icon={Target} />
      </div>

      {/* Top candidates */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-900">Top Candidates</h2>
          <button
            onClick={() => navigate('/company/candidates')}
            className="text-sm text-[#128a9c] font-medium hover:underline"
          >
            View all
          </button>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-100">
          {topCandidates.length === 0 && (
            <p className="text-sm text-gray-400 p-5">No candidates yet.</p>
          )}
          {topCandidates.map((app) => (
            <div key={app.id} className="flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-[#128a9c] text-white flex items-center justify-center text-xs font-semibold">
                  {initialsOf(app.student.firstName, app.student.lastName)}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {app.student.firstName} {app.student.lastName}
                  </p>
                  <p className="text-xs text-gray-400">
                    {app.student.school?.name} · {app.student.level}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-[#128a9c]">{app.matchScore ?? '—'}%</span>
                <button
                  onClick={() => navigate(`/company/candidates/${app.id}`, { state: { application: app, openInvite: true } })}
                  className="bg-[#128a9c] text-white text-xs font-medium px-4 py-2 rounded-lg hover:bg-[#0a1e24] transition"
                >
                  Invite
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
