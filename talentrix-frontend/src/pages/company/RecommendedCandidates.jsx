import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Sparkles, Search, UserRound, CalendarDays, X } from 'lucide-react';
import { offerApi, applicationApi } from '../../api/talentrixApi';
import { CANDIDATES } from '../onboarding/OnboardingRecommendedCandidates';

function buildCandidate(candidate, score = candidate.score) {
  return {
    id: `selected-${candidate.id}`,
    matchScore: score,
    isDemoCandidate: true,
    student: {
      id: `student-${candidate.id}`,
      firstName: candidate.name.split(' ')[0],
      lastName: candidate.name.split(' ').slice(1).join(' '),
      filiere: candidate.field,
      level: 'Engineering',
      school: { name: candidate.school },
    },
    cv: { extractedSkills: JSON.stringify(candidate.skills) },
  };
}

function scoreCandidate(candidate, offers) {
  const latest = offers?.[0];
  if (!latest) return candidate.score;
  const required = String(latest.requiredSkills || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  if (!required.length) return candidate.score;
  const skills = candidate.skills.map(s => s.toLowerCase());
  const matched = required.filter(skill => skills.some(s => s === skill || s.includes(skill) || skill.includes(s))).length;
  const skillScore = Math.round((matched / required.length) * 100);
  return Math.max(55, Math.min(99, Math.round(candidate.score * 0.55 + skillScore * 0.45)));
}

export default function RecommendedCandidates() {
  const navigate = useNavigate();
  const location = useLocation();
  const query = new URLSearchParams(location.search).get('q')?.toLowerCase() || '';
  const [applications, setApplications] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectedIds, setRejectedIds] = useState(() => JSON.parse(localStorage.getItem('talentrix_company_rejected_candidates') || '[]'));

  useEffect(() => {
    let alive = true;
    const selectedIds = JSON.parse(localStorage.getItem('talentrix_company_selected_candidates') || '[]');
    const localOffers = JSON.parse(localStorage.getItem('talentrix_company_offers') || '[]');
    setOffers(localOffers);

    const demoCandidates = CANDIDATES.map(c => buildCandidate(c, scoreCandidate(c, localOffers)))
      .filter(c => selectedIds.includes(Number(c.id.replace('selected-', ''))) || localOffers.length > 0);

    Promise.allSettled([offerApi.getRecommendedCandidatees(), offerApi.getMine()]).then(([recResult, offerResult]) => {
      if (!alive) return;
      const apiCandidates = recResult.status === 'fulfilled' && Array.isArray(recResult.value?.data) ? recResult.value.data : [];
      const apiOffers = offerResult.status === 'fulfilled' && Array.isArray(offerResult.value?.data) ? offerResult.value.data : [];
      const allOffers = apiOffers.length ? apiOffers : localOffers;
      setOffers(allOffers);
      const dynamicDemo = CANDIDATES.map(c => buildCandidate(c, scoreCandidate(c, allOffers)))
        .filter(c => selectedIds.includes(Number(c.id.replace('selected-', ''))) || allOffers.length > 0);
      const apiIds = new Set(apiCandidates.map(x => x.student?.id).filter(Boolean));
      const merged = [...dynamicDemo.filter(x => !apiIds.has(x.student?.id)), ...apiCandidates];
      setApplications(merged.filter(x => !rejectedIds.includes(x.id) && !rejectedIds.includes(x.student?.id)));
    }).finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [rejectedIds]);

  const filtered = useMemo(() => applications.filter(a => {
    if (!query) return true;
    const text = `${a.student?.firstName || ''} ${a.student?.lastName || ''} ${a.student?.school?.name || ''} ${a.student?.filiere || ''} ${a.cv?.extractedSkills || ''}`.toLowerCase();
    return text.includes(query);
  }), [applications, query]);

  const handleReject = async (applicationId) => {
    try { if (!applicationId.startsWith('selected-')) await applicationApi.updateStatus(applicationId, 'REJECTED'); } catch {}
    const next = [...new Set([...rejectedIds, applicationId])];
    setRejectedIds(next);
    localStorage.setItem('talentrix_company_rejected_candidates', JSON.stringify(next));
  };

  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-2"><Sparkles size={20} className="text-[#128a9c]"/><h1 className="text-2xl font-semibold text-gray-900">AI-recommended candidates</h1><span className="text-xs font-medium bg-[#e9f7f8] text-[#128a9c] px-2.5 py-1 rounded-full">{filtered.length} matches</span></div>
      {query && <button onClick={() => navigate('/company/candidates')} className="text-sm text-gray-500 hover:text-[#128a9c] flex items-center gap-1"><X size={15}/> Clear search</button>}
    </div>
    <div className="bg-[#e9f7f8]/60 border border-[#e9f7f8] rounded-2xl p-5 flex gap-3"><Sparkles className="text-[#128a9c] shrink-0" size={19}/><div><p className="font-medium text-[#0f2830]">Talentrix AI matching</p><p className="text-sm text-gray-500 mt-1">Candidates are ranked using profile skills, education and the requirements of your latest offers. No external API key is required for this local matching engine.</p></div></div>
    {loading ? <p className="text-sm text-gray-400">Loading recommendations...</p> : filtered.length === 0 ? <div className="bg-white rounded-2xl border border-gray-100 py-16 text-center"><UserRound className="mx-auto text-gray-300" size={38}/><p className="font-medium text-gray-700 mt-3">No matching candidates</p><p className="text-sm text-gray-400 mt-1">Publish an offer to let the matching engine rank the available profiles.</p></div> :
      <div className="grid md:grid-cols-2 gap-4">{filtered.map(app => {
        let skills=[]; try { skills=app.cv?.extractedSkills ? JSON.parse(app.cv.extractedSkills) : []; } catch {}
        return <div key={app.id} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-lg transition">
          <div className="flex items-start justify-between gap-3"><div className="flex items-center gap-3"><div className="h-11 w-11 rounded-full bg-[#128a9c] text-white flex items-center justify-center text-xs font-semibold">{`${app.student?.firstName?.[0]||''}${app.student?.lastName?.[0]||''}`}</div><div><p className="font-semibold text-gray-900">{app.student?.firstName} {app.student?.lastName}</p><p className="text-xs text-gray-400">{app.student?.filiere || 'Engineering'} · {app.student?.school?.name || 'University'}</p></div></div><span className="text-lg font-bold text-emerald-600">{app.matchScore ?? '—'}%</span></div>
          <div className="flex flex-wrap gap-1.5 mt-4">{skills.slice(0,6).map(s=><span key={s} className="text-xs bg-[#e9f7f8] text-[#128a9c] px-2.5 py-1 rounded-full">{s}</span>)}</div>
          <div className="flex gap-2 mt-5"><button onClick={() => navigate(`/company/candidates/${app.id}`, {state:{application:app}})} className="flex-1 border border-gray-200 text-gray-700 text-sm font-medium py-2.5 rounded-lg hover:bg-gray-50 flex items-center justify-center gap-2"><UserRound size={15}/> View Profile</button><button onClick={() => navigate(`/company/candidates/${app.id}`, {state:{application:app,openInvite:true}})} className="flex-1 bg-[#128a9c] text-white text-sm font-medium py-2.5 rounded-lg hover:bg-[#0a1e24] flex items-center justify-center gap-2"><CalendarDays size={15}/> Invite to Interview</button></div>
          <button onClick={() => handleReject(app.id)} className="w-full mt-2 text-xs text-red-500 hover:underline">Reject candidate</button>
        </div>;
      })}</div>}
  </div>;
}
