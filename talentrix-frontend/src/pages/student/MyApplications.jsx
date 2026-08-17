import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Video, MapPin, Brain, XCircle, CheckCircle2 } from 'lucide-react';
import { applicationApi } from '../../api/talentrixApi';
import CompanyLogo from '../../components/CompanyLogo';

const STATUS_BADGE = {
  PENDING: { label: 'Pending', className: 'bg-amber-50 text-amber-600' },
  REVIEWED: { label: 'Reviewed', className: 'bg-sky-50 text-sky-600' },
  INTERVIEW_INVITED: { label: 'Interview Scheduled', className: 'bg-[#e9f7f8] text-[#128a9c]' },
  INTERVIEW_SCHEDULED: { label: 'Interview Scheduled', className: 'bg-[#e9f7f8] text-[#128a9c]' },
  ACCEPTED: { label: 'Accepted', className: 'bg-emerald-50 text-emerald-600' },
  REJECTED: { label: 'Rejected', className: 'bg-red-50 text-red-500' },
};

export default function MyApplications() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let local = [];
    try { local = JSON.parse(localStorage.getItem('talentrixApplications') || '[]'); } catch {}
    setApplications(Array.isArray(local) ? local : []);

    applicationApi.getMine()
      .then((result) => {
        const apiList = Array.isArray(result) ? result : result?.data?.applications || result?.applications || result?.data || [];
        const safeApi = Array.isArray(apiList) ? apiList : [];
        const byOffer = new Map();
        [...local, ...safeApi].forEach(app => byOffer.set(String(app.offerId || app.offer?.id || app.id), app));
        setApplications(Array.from(byOffer.values()).sort((a,b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">My Applications</h1>

      {loading && <p className="text-sm text-gray-400">Loading...</p>}

      <div className="space-y-4">
        {applications.map((app) => {
          const statusInfo = STATUS_BADGE[app.status] || STATUS_BADGE.PENDING;
          return (
            <div key={app.id} className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-3">
                  <CompanyLogo name={app.offer?.company?.name || 'Company'} size={40} className="rounded-xl" />
                  <div>
                    <p className="font-semibold text-gray-900">{app.offer?.title || 'Application'}</p>
                    <p className="text-xs text-gray-400">
                      {app.offer?.company?.name || 'Company'} · Applied on{' '}
                      {new Date(app.createdAt || Date.now()).toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                </div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full shrink-0 ${statusInfo.className}`}>
                  {statusInfo.label}
                </span>
              </div>

              <div className="flex justify-end mt-4">
                {app.offer?.id && <button onClick={() => navigate(`/student/offers/${app.offer.id}`)} className="text-sm font-medium text-[#128a9c] hover:underline">View offer details →</button>}
              </div>

              {/* Entretien planifié */}
              {app.interview && app.interview.status === 'SCHEDULED' && (
                <div className="bg-[#e9f7f8]/40 rounded-xl p-4 mt-3 flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-5 text-sm text-gray-600">
                    <span className="flex items-center gap-1.5">
                      <Calendar size={14} className="text-[#128a9c]" />
                      {new Date(app.interview.scheduledAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock size={14} className="text-[#128a9c]" />
                      {new Date(app.interview.scheduledAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="flex items-center gap-1.5">
                      {app.interview.mode === 'VISIO' ? (
                        <>
                          <Video size={14} className="text-[#128a9c]" />
                          <a href={app.interview.meetingLink} target="_blank" rel="noreferrer" className="text-[#128a9c] underline">
                            Join
                          </a>
                        </>
                      ) : (
                        <>
                          <MapPin size={14} className="text-[#128a9c]" /> {app.interview.location}
                        </>
                      )}
                    </span>
                  </div>
                  <button
                    onClick={() => navigate('/student/assistant', { state: { quickAction: 'PREPARE_INTERVIEW' } })}
                    className="flex items-center gap-2 bg-[#128a9c] text-white text-xs font-medium px-4 py-2 rounded-lg hover:bg-[#0a1e24] transition"
                  >
                    <Brain size={14} /> Préparer avec l'IA
                  </button>
                </div>
              )}

              {/* Refus avec raison */}
              {app.status === 'REJECTED' && app.rejectionReason && (
                <div className="bg-red-50 rounded-xl p-4 mt-3 flex gap-2">
                  <XCircle size={16} className="text-red-500 mt-0.5 shrink-0" />
                  <p className="text-sm text-red-600">{app.rejectionReason}</p>
                </div>
              )}

              {/* Acceptation */}
              {app.status === 'ACCEPTED' && (
                <div className="bg-emerald-50 rounded-xl p-4 mt-3 flex gap-2">
                  <CheckCircle2 size={16} className="text-emerald-500 mt-0.5 shrink-0" />
                  <p className="text-sm text-emerald-700 font-medium">Congratulations! Your application has been accepted.</p>
                </div>
              )}
            </div>
          );
        })}

        {!loading && applications.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-16">
            You have not applied to any opportunity yet. Explore your AI recommendations to get started.
          </p>
        )}
      </div>
    </div>
  );
}
