import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Brain, Bookmark } from 'lucide-react';
import { studentOffersApi } from '../../api/studentApi';
import { applicationApi } from '../../api/talentrixApi';
import { useNotifications } from '../../context/NotificationContext';
import CompanyLogo from '../../components/CompanyLogo';
import { buildLocalOffers } from '../../utils/localRecommendationEngine';

const TYPE_LABEL = { STAGE: 'Internship', PFE: 'PFE', EMPLOI: 'Job', MISSION: 'Mission' };

export default function OfferDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [offer, setOffer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false);
  const [applying, setApplying] = useState(false);
  const { pushNotification } = useNotifications();

  const load = () => {
    const profile = (() => { try { return JSON.parse(localStorage.getItem('talentrixStudentProfile') || '{}'); } catch { return {}; } })();
    const local = buildLocalOffers(profile).find(item => String(item.id) === String(id));
    if (local) setOffer(local);
    studentOffersApi.getDetail(id)
      .then((res) => { const apiOffer = res?.data || res; if (apiOffer && Object.keys(apiOffer).length) setOffer(apiOffer); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const toggleSave = async () => {
    setOffer((prev) => ({ ...prev, isSaved: !prev.isSaved }));
    try {
      if (offer.isSaved) await studentOffersApi.unsave(offer.id);
      else await studentOffersApi.save(offer.id);
    } catch {
      setOffer((prev) => ({ ...prev, isSaved: !prev.isSaved }));
    }
  };

  const handleConfirmApply = async () => {
    setApplying(true);
    try {
      if (!offer.isLocalRecommendation) await applicationApi.apply(offer.id);
      setOffer((prev) => ({ ...prev, hasApplied: true }));
      const applications = JSON.parse(localStorage.getItem('talentrixApplications') || '[]');
      const application = { id: `local-application-${offer.id}`, offerId: offer.id, offer, status: 'SUBMITTED', createdAt: new Date().toISOString() };
      localStorage.setItem('talentrixApplications', JSON.stringify([application, ...applications.filter(a => String(a.offerId) !== String(offer.id))]));
      const appliedIds = new Set(JSON.parse(localStorage.getItem('talentrixAppliedOfferIds') || '[]'));
      appliedIds.add(offer.id);
      localStorage.setItem('talentrixAppliedOfferIds', JSON.stringify([...appliedIds]));
      pushNotification({ type: 'APPLICATION', title: 'Application submitted', message: `Your application for ${offer.title} at ${offer.company?.name || 'the company'} has been saved.` });
      setShowConfirm(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Application failed.');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <p className="text-sm text-gray-400">Loading...</p>;
  if (!offer) return <p className="text-sm text-gray-400">Opportunity not found.</p>;

  const skills = offer.requiredSkills?.split(',').map((s) => s.trim()).filter(Boolean) || [];

  return (
    <div>
      <button onClick={() => navigate(-1)} className="text-sm text-gray-400 hover:text-gray-600 mb-4">
        ‹ Back
      </button>

      <div className="bg-white rounded-2xl border border-gray-100 p-8 max-w-3xl">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <CompanyLogo name={offer.company.name} size={56} className="rounded-2xl" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{offer.title}</h1>
              <p className="text-[#128a9c] font-medium">
                {offer.company.name} · {offer.company.sector}
              </p>
            </div>
          </div>
          {offer.matchScore !== undefined && (
            <div className="text-right shrink-0">
              <p className="text-3xl font-bold text-emerald-600">{offer.matchScore}%</p>
              <p className="text-xs text-gray-400">Match IA</p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          <span className="text-xs font-medium bg-sky-50 text-sky-600 px-2.5 py-1 rounded-full">
            {TYPE_LABEL[offer.opportunityType]}
          </span>
          {offer.location && <span className="text-xs font-medium bg-gray-50 text-gray-600 px-2.5 py-1 rounded-full">{offer.location}</span>}
          {offer.workMode && <span className="text-xs font-medium bg-gray-50 text-gray-600 px-2.5 py-1 rounded-full">{offer.workMode}</span>}
          {offer.salary && <span className="text-xs font-medium bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-full">{offer.salary}</span>}
          {offer.duration && <span className="text-xs font-medium bg-gray-50 text-gray-600 px-2.5 py-1 rounded-full">{offer.duration}</span>}
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            ['Type', TYPE_LABEL[offer.opportunityType]],
            ['Mode', offer.workMode || '—'],
            ['Duration', offer.duration || '—'],
            ['Compensation', offer.salary || '—'],
            ['Location', offer.location || '—'],
            ['Industry', offer.company.sector || '—'],
          ].map(([label, value]) => (
            <div key={label} className="bg-[#e9f7f8]/40 rounded-lg px-4 py-3">
              <p className="text-xs text-gray-400">{label}</p>
              <p className="text-sm font-semibold text-gray-900">{value}</p>
            </div>
          ))}
        </div>

        <h2 className="font-semibold text-gray-900 mb-2">Description</h2>
        <p className="text-sm text-gray-600 mb-6">{offer.description}</p>

        <h2 className="font-semibold text-gray-900 mb-2">Required Skills</h2>
        <div className="flex flex-wrap gap-2 mb-6">
          {skills.map((skill) => (
            <span key={skill} className="text-xs bg-sky-50 text-sky-600 px-2.5 py-1 rounded-full">
              {skill}
            </span>
          ))}
        </div>

        {offer.company.description && (
          <div className="bg-[#e9f7f8]/40 rounded-xl p-4 mb-4">
            <h3 className="font-semibold text-gray-900 mb-1">About {offer.company.name}</h3>
            <p className="text-sm text-gray-600">{offer.company.description}</p>
          </div>
        )}

        {offer.matchReasons?.length > 0 && (
          <div className="bg-[#e9f7f8]/40 rounded-xl p-4 mb-6 flex gap-3">
            <Brain size={16} className="text-[#128a9c] mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-[#128a9c] mb-1">Why this AI match?</p>
              <p className="text-sm text-gray-600">{offer.matchReasons.join(' ')}</p>
            </div>
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowConfirm(true)}
            disabled={offer.hasApplied}
            className={`flex-1 text-sm font-semibold py-3 rounded-lg transition ${
              offer.hasApplied ? 'bg-emerald-500 text-white' : 'bg-[#128a9c] text-white hover:bg-[#0a1e24]'
            }`}
          >
            {offer.hasApplied ? '✓ Applied' : 'Apply to this opportunity'}
          </button>
          <button
            onClick={toggleSave}
            className={`h-11 w-11 flex items-center justify-center rounded-lg border transition ${
              offer.isSaved ? 'border-[#c4d5d9] bg-[#e9f7f8] text-[#128a9c]' : 'border-gray-200 text-gray-400 hover:bg-gray-50'
            }`}
          >
            <Bookmark size={18} fill={offer.isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-7 shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <CompanyLogo name={offer.company.name} size={44} className="rounded-xl" />
              <div>
                <p className="font-semibold text-gray-900">{offer.title}</p>
                <p className="text-sm text-gray-400">{offer.company.name}</p>
              </div>
            </div>
            <p className="text-sm text-gray-500 mb-5">
              Your AI profile will be sent to {offer.company.name}. They will be able to review your CV, skills and
              your score of <span className="text-[#128a9c] font-semibold">{offer.matchScore ?? '—'}%</span>.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleConfirmApply}
                disabled={applying}
                className="flex-1 bg-[#128a9c] text-white text-sm font-semibold py-2.5 rounded-lg hover:bg-[#0a1e24] transition disabled:opacity-60"
              >
                {applying ? 'Sending...' : 'Confirm application'}
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                className="px-5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
