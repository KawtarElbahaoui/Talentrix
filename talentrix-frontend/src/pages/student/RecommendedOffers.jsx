import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Bookmark, MapPin, Briefcase, ChevronRight } from 'lucide-react';
import { studentOffersApi } from '../../api/studentApi';
import { applicationApi } from '../../api/talentrixApi';
import { useNotifications } from '../../context/NotificationContext';
import CompanyLogo from '../../components/CompanyLogo';
import { buildLocalOffers } from '../../utils/localRecommendationEngine';

const TYPE_LABEL = { STAGE: 'Internship', MISSION: 'Mission', EMPLOI: 'Job' };

function readProfile() {
  try { return JSON.parse(localStorage.getItem('talentrixStudentProfile') || '{}'); } catch { return {}; }
}

function mergeOffers(apiOffers, localOffers) {
  const api = Array.isArray(apiOffers) ? apiOffers : [];
  const byKey = new Map(api.map(o => [String(o.id), o]));
  localOffers.forEach(o => { if (!byKey.has(String(o.id))) byKey.set(String(o.id), o); });
  return Array.from(byKey.values()).sort((a,b) => Number(b.selectedDuringOnboarding) - Number(a.selectedDuringOnboarding) || (b.matchScore || 0) - (a.matchScore || 0));
}

export default function RecommendedOffers() {
  const navigate = useNavigate();
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [applyingId, setApplyingId] = useState(null);
  const [appliedIds, setAppliedIds] = useState(() => { try { return new Set(JSON.parse(localStorage.getItem('talentrixAppliedOfferIds') || '[]')); } catch { return new Set(); } });
  const { pushNotification } = useNotifications();

  useEffect(() => {
    const profile = readProfile();
    let selected = [];
    try { selected = JSON.parse(localStorage.getItem('talentrixSelectedOnboardingCompanies') || '[]'); } catch {}
    const selectedIds = new Set(selected.map(c => String(c.id)));
    const selectedNames = new Set(selected.map(c => String(c.name || '').toLowerCase()));
    const localOffers = buildLocalOffers({
      ...profile,
      selectedCompanyIds: [...new Set([...(profile.selectedCompanyIds || []), ...selected.map(c => c.id)])],
      selectedCompanyNames: [...new Set([...(profile.selectedCompanyNames || []), ...selected.map(c => c.name)])],
    }).map(o => ({ ...o, selectedDuringOnboarding: o.selectedDuringOnboarding || selectedIds.has(String(o.company?.id)) || selectedNames.has(String(o.company?.name || '').toLowerCase()) }));
    setOffers(localOffers);
    localStorage.setItem('talentrixRecommendedOffers', JSON.stringify(localOffers));
    studentOffersApi.getRecommended().then((res) => {
      const apiOffers = res?.data || res || [];
      const merged = mergeOffers(apiOffers, localOffers);
      setOffers(merged);
      localStorage.setItem('talentrixRecommendedOffers', JSON.stringify(merged));
    }).catch(() => setOffers(localOffers)).finally(() => setLoading(false));
  }, []);

  const visible = useMemo(() => filter === 'ALL' ? offers : offers.filter(o => String(o.opportunityType || '').toUpperCase() === filter), [offers, filter]);

  const toggleSave = async (offer) => {
    const nextSaved = !offer.isSaved;
    setOffers(prev => prev.map(o => o.id === offer.id ? { ...o, isSaved: nextSaved } : o));
    try {
      if (nextSaved) {
        if (!offer.isLocalRecommendation) await studentOffersApi.save(offer.id);
        const saved = JSON.parse(localStorage.getItem('talentrixSavedOffers') || '[]');
        localStorage.setItem('talentrixSavedOffers', JSON.stringify([...saved.filter(x => String(x.id) !== String(offer.id)), offer]));
      } else {
        if (!offer.isLocalRecommendation) await studentOffersApi.unsave(offer.id);
        const saved = JSON.parse(localStorage.getItem('talentrixSavedOffers') || '[]');
        localStorage.setItem('talentrixSavedOffers', JSON.stringify(saved.filter(x => String(x.id) !== String(offer.id))));
      }
    } catch {
      setOffers(prev => prev.map(o => o.id === offer.id ? { ...o, isSaved: offer.isSaved } : o));
    }
  };

  const handleApply = async (offer) => {
    setApplyingId(offer.id);
    try {
      if (!offer.isLocalRecommendation) await applicationApi.apply(offer.id);
      const current = JSON.parse(localStorage.getItem('talentrixApplications') || '[]');
      const application = { id: `local-application-${offer.id}`, offerId: offer.id, offer, status: 'SUBMITTED', createdAt: new Date().toISOString() };
      localStorage.setItem('talentrixApplications', JSON.stringify([application, ...current.filter(a => String(a.offerId) !== String(offer.id))]));
      const next = new Set(appliedIds); next.add(offer.id); setAppliedIds(next);
      localStorage.setItem('talentrixAppliedOfferIds', JSON.stringify([...next]));
      pushNotification({ type:'APPLICATION', title:'Application submitted', message:`Your application for ${offer.title} at ${offer.company?.name} has been saved.` });
    } catch (err) {
      alert(err.response?.data?.message || 'Unable to submit the application.');
    } finally { setApplyingId(null); }
  };

  return (
    <div className="space-y-6 animate-fadeInUp">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><div className="flex items-center gap-2"><Sparkles size={20} className="text-[#128a9c]"/><h1 className="text-2xl font-semibold text-gray-900">AI Recommendations</h1></div><p className="text-sm text-gray-500 mt-1">Opportunities ranked from your profile, skills, preferences and selected companies.</p></div>
        <div className="flex items-center gap-2 bg-white border border-gray-100 rounded-xl p-1">
          {[['ALL','All'],['STAGE','Internships'],['MISSION','Missions'],['EMPLOI','Jobs']].map(([value,label]) => <button key={value} onClick={()=>setFilter(value)} className={`px-3 py-2 rounded-lg text-xs font-semibold ${filter===value?'bg-[#e9f7f8] text-[#128a9c]':'text-gray-500 hover:bg-gray-50'}`}>{label}</button>)}
        </div>
      </div>

      {loading && <p className="text-sm text-gray-400">Building your recommendations...</p>}
      {!loading && offers.length === 0 && <div className="bg-white border border-gray-100 rounded-2xl p-10 text-center text-gray-500">No opportunities are available yet.</div>}

      <div className="grid lg:grid-cols-2 gap-4">
        {visible.map((offer) => {
          const applied = appliedIds.has(offer.id);
          return <article key={offer.id} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0"><CompanyLogo name={offer.company?.name} size={44} className="rounded-xl"/><div className="min-w-0"><p className="font-semibold text-gray-900 truncate">{offer.title}</p><p className="text-xs text-gray-400 truncate">{offer.company?.name} · {offer.company?.sector}</p></div></div>
              <div className="text-right"><p className="text-lg font-bold text-emerald-600">{offer.matchScore}%</p><p className="text-[10px] text-gray-400">AI match</p></div>
            </div>
            {offer.selectedDuringOnboarding && <span className="inline-flex mt-3 text-[11px] font-semibold bg-amber-50 text-amber-700 px-2.5 py-1 rounded-full">Selected during onboarding</span>}
            <div className="flex flex-wrap gap-2 mt-3"><span className="text-xs bg-sky-50 text-sky-600 px-2.5 py-1 rounded-full"><Briefcase size={12} className="inline mr-1"/>{TYPE_LABEL[offer.opportunityType] || offer.opportunityType}</span><span className="text-xs bg-gray-50 text-gray-600 px-2.5 py-1 rounded-full"><MapPin size={12} className="inline mr-1"/>{offer.location}</span><span className="text-xs bg-gray-50 text-gray-600 px-2.5 py-1 rounded-full">{offer.workMode}</span></div>
            <p className="text-sm text-gray-600 leading-6 mt-4 line-clamp-2">{offer.description}</p>
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50"><span className="text-xs text-gray-400">{offer.salary} · {offer.duration}</span><div className="flex items-center gap-2"><button onClick={()=>toggleSave(offer)} className={`h-9 w-9 rounded-lg border flex items-center justify-center ${offer.isSaved?'text-[#128a9c] bg-[#e9f7f8]':'text-gray-400 hover:bg-gray-50'}`}><Bookmark size={16} fill={offer.isSaved?'currentColor':'none'}/></button><button onClick={()=>navigate(`/student/offers/${offer.id}`)} className="text-xs font-semibold text-[#128a9c] flex items-center gap-1">View details<ChevronRight size={14}/></button>{applied?<span className="text-xs font-semibold text-emerald-600">Applied ✓</span>:<button onClick={()=>handleApply(offer)} disabled={applyingId===offer.id} className="text-xs font-semibold bg-[#128a9c] text-white px-3 py-2 rounded-lg disabled:opacity-50">{applyingId===offer.id?'Applying...':'Apply'}</button>}</div></div>
          </article>;
        })}
      </div>
    </div>
  );
}
