import { useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { ArrowLeft, BriefcaseBusiness, GraduationCap, Mail, MapPin, Phone, Sparkles, UserRound, X } from 'lucide-react';
import { applicationApi } from '../../api/talentrixApi';
import ScheduleInterviewModal from '../../components/ScheduleInterviewModal';

function initialsOf(firstName, lastName) {
  return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || 'C';
}

function parseArray(value) {
  if (Array.isArray(value)) return value;
  if (!value) return [];
  try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed : []; } catch { return []; }
}

function firstDefined(...values) {
  return values.find((value) => value !== undefined && value !== null && String(value).trim() !== '');
}

export default function CandidateeProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [application, setApplication] = useState(location.state?.application || null);
  const [loading, setLoading] = useState(!location.state?.application);
  const [showInviteModal, setShowInviteModal] = useState(!!location.state?.openInvite);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectDetails, setRejectDetails] = useState('');

  useEffect(() => {
    if (location.state?.application) {
      setApplication(location.state.application);
      setLoading(false);
      return;
    }
    applicationApi.getDetail(id)
      .then((res) => setApplication(res?.data || res))
      .catch(() => setApplication(null))
      .finally(() => setLoading(false));
  }, [id, location.state?.application]);

  const handleReject = async () => {
    if (!rejectReason) return;
    const reason = rejectReason === 'Other reason' && rejectDetails.trim() ? rejectDetails.trim() : rejectReason;
    try { await applicationApi.updateStatus(id, 'REJECTED', { reason }); } catch {}
    try {
      const current = JSON.parse(localStorage.getItem('talentrix_company_rejected_candidates') || '[]');
      localStorage.setItem('talentrix_company_rejected_candidates', JSON.stringify([...new Set([...current, id])]));
    } catch {}
    setShowRejectModal(false);
    navigate('/company/candidates');
  };

  if (loading) return <div className="bg-white rounded-2xl border border-gray-100 p-8 text-sm text-gray-400">Loading candidate profile...</div>;
  if (!application) return <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center"><UserRound className="mx-auto text-gray-300" size={42}/><p className="font-medium text-gray-700 mt-3">Candidate profile not found.</p><button onClick={() => navigate('/company/candidates')} className="mt-4 text-sm text-[#128a9c]">Back to candidates</button></div>;

  const student = application.student || application.candidate || {};
  const cv = application.cv || {};
  const skills = parseArray(cv.extractedSkills || application.skills || student.skills);
  const reasons = parseArray(application.matchReasons);
  const education = parseArray(cv.education || application.education || student.education);
  const experience = parseArray(cv.experience || application.experience || student.experience);
  const languages = parseArray(cv.languages || application.languages || student.languages);
  const email = firstDefined(student.email, application.email, cv.email);
  const phone = firstDefined(student.phone, application.phone, cv.phone);
  const city = firstDefined(student.city, student.location, application.city, cv.city);
  const field = firstDefined(student.filiere, student.field, application.field, 'Engineering');
  const level = firstDefined(student.level, cv.level, application.level, 'Engineering student');
  const school = firstDefined(student.school?.name, student.schoolName, application.school, 'University');
  const bio = firstDefined(student.bio, student.summary, cv.summary, application.summary, 'No professional summary provided yet.');
  const cvUrl = firstDefined(cv.fileUrl, cv.url, application.cvUrl);

  return (
    <div className="space-y-5">
      <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-[#128a9c]"><ArrowLeft size={16}/> Back</button>

      <section className="bg-white rounded-2xl border border-gray-100 p-7 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="h-20 w-20 rounded-2xl bg-[#128a9c] text-white flex items-center justify-center text-2xl font-semibold shrink-0">{initialsOf(student.firstName, student.lastName)}</div>
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-[#128a9c] font-semibold mb-1">Candidate profile</p>
              <h1 className="text-2xl font-semibold text-gray-900">{student.firstName || 'Candidate'} {student.lastName || ''}</h1>
              <p className="text-sm text-gray-500 mt-1">{field} · {level}</p>
              <div className="flex flex-wrap gap-3 mt-3 text-xs text-gray-400">
                <span className="inline-flex items-center gap-1.5"><GraduationCap size={14}/> {school}</span>
                {city && <span className="inline-flex items-center gap-1.5"><MapPin size={14}/> {city}</span>}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-5">
            <div className="text-center"><p className="text-3xl font-bold text-emerald-600">{application.matchScore ?? '—'}%</p><p className="text-xs text-gray-400">AI match</p></div>
            <button onClick={() => setShowInviteModal(true)} className="bg-[#128a9c] text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-[#0a1e24]">Invite to Interview</button>
          </div>
        </div>
      </section>

      <div className="grid lg:grid-cols-[1.45fr_.8fr] gap-5">
        <div className="space-y-5">
          <section className="bg-white rounded-2xl border border-gray-100 p-6"><h2 className="font-semibold text-gray-900 mb-3">About</h2><p className="text-sm leading-6 text-gray-600">{bio}</p></section>

          <section className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center gap-2 mb-4"><GraduationCap size={18} className="text-[#128a9c]"/><h2 className="font-semibold text-gray-900">Education</h2></div>
            {education.length ? <div className="space-y-3">{education.map((item, index) => <div key={index} className="border-l-2 border-[#d7eff1] pl-4"><p className="text-sm font-medium text-gray-800">{typeof item === 'string' ? item : item.degree || item.title || item.school || 'Education'}</p>{typeof item !== 'string' && <p className="text-xs text-gray-400 mt-1">{item.school || item.institution || ''} {item.year ? `· ${item.year}` : ''}</p>}</div>)}</div> : <p className="text-sm text-gray-400">Education details extracted from the CV will appear here.</p>}
          </section>

          <section className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center gap-2 mb-4"><BriefcaseBusiness size={18} className="text-[#128a9c]"/><h2 className="font-semibold text-gray-900">Experience</h2></div>
            {experience.length ? <div className="space-y-4">{experience.map((item, index) => <div key={index}><p className="text-sm font-medium text-gray-800">{typeof item === 'string' ? item : item.title || item.position || item.role || 'Experience'}</p>{typeof item !== 'string' && <p className="text-xs text-gray-400 mt-1">{item.company || item.organization || ''} {item.duration ? `· ${item.duration}` : ''}</p>}{typeof item !== 'string' && item.description && <p className="text-sm text-gray-500 mt-2">{item.description}</p>}</div>)}</div> : <p className="text-sm text-gray-400">No experience details available.</p>}
          </section>
        </div>

        <div className="space-y-5">
          <section className="bg-white rounded-2xl border border-gray-100 p-6"><h2 className="font-semibold text-gray-900 mb-4">Contact</h2><div className="space-y-3 text-sm text-gray-600">{email && <div className="flex gap-3 items-center"><Mail size={16} className="text-[#128a9c]"/><span>{email}</span></div>}{phone && <div className="flex gap-3 items-center"><Phone size={16} className="text-[#128a9c]"/><span>{phone}</span></div>}{city && <div className="flex gap-3 items-center"><MapPin size={16} className="text-[#128a9c]"/><span>{city}</span></div>}{!email && !phone && !city && <p className="text-gray-400">No contact information available.</p>}</div></section>

          <section className="bg-white rounded-2xl border border-gray-100 p-6"><h2 className="font-semibold text-gray-900 mb-4">Skills</h2><div className="flex flex-wrap gap-2">{skills.length ? skills.map((skill, index) => <span key={index} className="text-xs bg-[#e9f7f8] text-[#128a9c] px-3 py-1.5 rounded-full">{typeof skill === 'string' ? skill : skill.name}</span>) : <span className="text-sm text-gray-400">No skills extracted.</span>}</div></section>

          {languages.length > 0 && <section className="bg-white rounded-2xl border border-gray-100 p-6"><h2 className="font-semibold text-gray-900 mb-4">Languages</h2><div className="space-y-2 text-sm text-gray-600">{languages.map((language, index) => <p key={index}>{typeof language === 'string' ? language : `${language.name || language.language || ''}${language.level ? ` — ${language.level}` : ''}`}</p>)}</div></section>}

          <section className="bg-[#e9f7f8]/70 border border-[#d7eff1] rounded-2xl p-6"><div className="flex gap-2 items-center mb-2"><Sparkles size={18} className="text-[#128a9c]"/><h2 className="font-semibold text-[#0f2830]">Why Talentrix recommends this candidate</h2></div>{reasons.length ? <ul className="space-y-2 text-sm text-gray-600 list-disc pl-5">{reasons.map((reason, index) => <li key={index}>{reason}</li>)}</ul> : <p className="text-sm text-gray-600">Strong compatibility based on skills, education and the requirements of your offers.</p>}</section>

          {cvUrl && <a href={cvUrl} target="_blank" rel="noreferrer" className="block text-center bg-white border border-gray-200 rounded-xl py-3 text-sm font-medium text-gray-700 hover:bg-gray-50">View candidate CV</a>}
        </div>
      </div>

      <div className="flex justify-end"><button onClick={() => setShowRejectModal(true)} className="px-6 py-3 rounded-lg border border-red-100 text-red-500 text-sm font-medium hover:bg-red-50">Reject candidate</button></div>

      {showInviteModal && <ScheduleInterviewModal application={application} onClose={() => setShowInviteModal(false)} onScheduled={() => { setShowInviteModal(false); navigate('/company/interviews'); }} />}

      {showRejectModal && <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4"><div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl"><div className="flex items-center justify-between mb-5"><h2 className="text-lg font-semibold text-gray-900">Reject candidate</h2><button onClick={() => setShowRejectModal(false)}><X size={18}/></button></div><p className="text-sm text-gray-500 mb-3">Please tell us why you are rejecting this candidate.</p><select value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm mb-3"><option value="">Select a reason</option><option>Skills do not match</option><option>Experience level does not match</option><option>Profile does not fit the role</option><option>Position is no longer available</option><option>Other reason</option></select>{rejectReason === 'Other reason' && <textarea value={rejectDetails} onChange={(e) => setRejectDetails(e.target.value)} placeholder="Explain the reason..." rows={3} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm mb-3"/>}<div className="flex gap-3"><button onClick={() => setShowRejectModal(false)} className="flex-1 rounded-lg border border-gray-200 py-2.5 text-sm">Cancel</button><button onClick={handleReject} disabled={!rejectReason || (rejectReason === 'Other reason' && !rejectDetails.trim())} className="flex-1 rounded-lg bg-red-500 text-white py-2.5 text-sm disabled:opacity-50">Confirm rejection</button></div></div></div>}
    </div>
  );
}
