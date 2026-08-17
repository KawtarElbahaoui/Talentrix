import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, FileText, TrendingUp } from 'lucide-react';
import { studentApi } from '../../api/studentApi';
import { useAuth } from '../../context/AuthContext';
import CompanyLogo from '../../components/CompanyLogo';
import { buildLocalOffers, recommendCompanies, getLocalCompanyCatalog } from '../../utils/localRecommendationEngine';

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

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const profile = (() => { try { return JSON.parse(localStorage.getItem('talentrixStudentProfile') || '{}'); } catch { return {}; } })();
    let persistedCompanies = [];
    try { persistedCompanies = JSON.parse(localStorage.getItem('talentrixSelectedOnboardingCompanies') || '[]'); } catch {}
    const persistedIds = (() => { try { return JSON.parse(localStorage.getItem('talentrixSelectedOnboardingCompanyIds') || '[]'); } catch { return []; } })();
    const persistedNames = (() => { try { return JSON.parse(localStorage.getItem('talentrixSelectedOnboardingCompanyNames') || '[]'); } catch { return []; } })();
    const recommendationProfile = {
      ...profile,
      selectedCompanyIds: [...new Set([...(profile.selectedCompanyIds || []), ...persistedIds, ...persistedCompanies.map(c => c.id)])],
      selectedCompanyNames: [...new Set([...(profile.selectedCompanyNames || []), ...persistedNames, ...persistedCompanies.map(c => c.name)])],
    };
    const localOffers = buildLocalOffers(recommendationProfile);
    const selectedCompanies = recommendCompanies(recommendationProfile, getLocalCompanyCatalog()).filter(c => c.selected);
    const selectedCompanyIds = new Set([...(profile.selectedCompanyIds || []), ...persistedIds].map(String));
    const selectedCompanyNames = new Set([...(profile.selectedCompanyNames || []), ...persistedNames].map(v => String(v).toLowerCase()));

    // Top Opportunities must explicitly prioritize companies selected during onboarding.
    // Each selected company contributes its best opportunity, then the remaining AI matches fill the list.
    const selectedOffers = localOffers.filter(o => {
      const idMatch = selectedCompanyIds.has(String(o.company?.id));
      const nameMatch = selectedCompanyNames.has(String(o.company?.name || '').toLowerCase());
      return o.selectedDuringOnboarding || idMatch || nameMatch;
    });
    const selectedBest = selectedOffers.filter((o, i, arr) => arr.findIndex(x => x.company?.id === o.company?.id) === i);
    const remaining = localOffers.filter(o => !selectedBest.some(x => x.company?.id === o.company?.id));
    const fallbackTop = [...selectedBest, ...remaining].slice(0, 4);
    // If onboarding selections exist, make sure every selected company appears in Top Recommendations.
    const selectedCompanyOffers = selectedCompanies.map(company => localOffers.find(o => String(o.company?.id) === String(company.id))).filter(Boolean);
    const topRecommendations = [...selectedCompanyOffers, ...fallbackTop].filter((offer, index, arr) => arr.findIndex(x => String(x.id) === String(offer.id)) === index).slice(0, 4);

    setStats({
      recommendationsCount: localOffers.length,
      applicationsCount: 0,
      profileScore: Math.min(98, 70 + (profile.skills?.length || 0) * 2),
      topRecommendations: topRecommendations.map(o => ({ id:o.id, offer:o, matchScore:o.matchScore })),
      selectedCompanyCount: selectedCompanies.length,
    });

    try {
      const localApplications = JSON.parse(localStorage.getItem('talentrixApplications') || '[]');
      setStats(prev => ({ ...prev, applicationsCount: localApplications.length }));
    } catch {}

    studentApi.getDashboard().then((res) => {
      const data = res?.data || res || {};
      setStats(prev => ({
        ...prev,
        recommendationsCount: Math.max(Number(data.recommendationsCount || 0), prev.recommendationsCount),
        applicationsCount: Math.max(Number(data.applicationsCount || 0), prev.applicationsCount),
        profileScore: data.profileScore || prev.profileScore,
      }));
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-gray-400">Loading...</p>;

  return (
    <div className="space-y-6 animate-fadeInUp">
      {/* Bannière de bienvenue */}
      <div className="bg-[#e9f7f8]/60 border border-[#e9f7f8] rounded-2xl p-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-1">
            Hello {user?.student?.firstName || 'there'} 👋
          </h1>
          <p className="text-gray-500 mb-4">
            Our AI found{' '}
            <span className="text-[#128a9c] font-semibold">{stats?.recommendationsCount ?? 0} new opportunities</span>{' '}
            matching your skills.
          </p>
          <button
            onClick={() => navigate('/student/recommendations')}
            className="bg-[#128a9c] text-white text-sm font-medium px-5 py-2.5 rounded-lg hover:bg-[#0a1e24] transition"
          >
            View Recommendations →
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="flex gap-4">
        <StatCard label="Recommendations" value={stats?.recommendationsCount ?? 0} icon={Sparkles} />
        <StatCard label="Applications" value={stats?.applicationsCount ?? 0} icon={FileText} />
        <StatCard label="Profile Score" value={`${stats?.profileScore ?? 0}%`} icon={TrendingUp} />
      </div>

      {/* Top recommandations */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-900">Top Recommendations</h2>
          <button
            onClick={() => navigate('/student/recommendations')}
            className="text-sm text-[#128a9c] font-medium hover:underline"
          >
            View all
          </button>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-100">
          {(stats?.topRecommendations || []).length === 0 && (
            <p className="text-sm text-gray-400 p-5">
              No recommendations yet. Explore AI recommendations to discover opportunities.
            </p>
          )}
          {(stats?.topRecommendations || []).map((app) => (
            <div key={app.id} className="flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-3">
                <CompanyLogo name={app.offer?.company?.name || app.company?.name} size={36} />
                <div>
                  <p className="text-sm font-medium text-gray-900">{app.offer?.title || app.title}</p>
                  <p className="text-xs text-gray-400">{app.offer?.company?.name || app.company?.name}</p>
                </div>
              </div>
              <span className="text-sm font-semibold text-[#128a9c]">{app.matchScore ?? '—'}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
