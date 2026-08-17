import { useEffect, useState } from 'react';
import { Calendar, Clock, Video, MapPin } from 'lucide-react';
import { interviewApi } from '../../api/companyApi';
import { applicationApi } from '../../api/talentrixApi';

function initialsOf(firstName, lastName) {
  return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
}

const STATUS_LABEL = {
  SCHEDULED: { label: 'Scheduled', className: 'bg-sky-50 text-sky-600' },
  COMPLETED: { label: 'Completed', className: 'bg-emerald-50 text-emerald-600' },
  CANCELLED: { label: 'Cancelled', className: 'bg-red-50 text-red-500' },
};

function AcceptModal({ interview, onClose, onAccepted }) {
  const [form, setForm] = useState({ supervisorName: '', startDate: '', endDate: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      try {
        if (interview.application?.id && !String(interview.application.id).startsWith('selected-')) {
          await applicationApi.updateStatus(interview.application.id, 'ACCEPTED', form);
        }
      } catch {}
      try {
        const current = JSON.parse(localStorage.getItem('talentrix_company_interview_invites') || '[]');
        const updated = current.map((item) => item.id === interview.id ? { ...item, status: 'COMPLETED', acceptance: form } : item);
        localStorage.setItem('talentrix_company_interview_invites', JSON.stringify(updated));
      } catch {}
      onAccepted();
    } catch (err) {
      setError(err.response?.data?.message || 'Error lors de la validation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl w-full max-w-md p-7 shadow-xl">
        <h3 className="font-semibold text-gray-900 mb-1">
          Accept {interview.application.student.firstName} {interview.application.student.lastName}
        </h3>
        <p className="text-sm text-gray-400 mb-5">Enter the internship details for institution tracking.</p>

        <div className="space-y-3">
          <input
            required
            placeholder="Supervisor name"
            value={form.supervisorName}
            onChange={(e) => setForm({ ...form, supervisorName: e.target.value })}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#128a9c]"
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Start date</label>
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#128a9c]"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">End date</label>
              <input
                type="date"
                required
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#128a9c]"
              />
            </div>
          </div>
        </div>

        {error && <p className="text-sm text-red-600 mt-3">{error}</p>}

        <div className="flex gap-3 mt-6">
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 bg-[#128a9c] text-white text-sm font-semibold py-2.5 rounded-lg hover:bg-[#0a1e24] transition disabled:opacity-60"
          >
            {submitting ? 'Validating...' : 'Confirm acceptance'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default function CompanyInterviews() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acceptTarget, setAcceptTarget] = useState(null);

  const load = () => {
    let local = [];
    try { local = JSON.parse(localStorage.getItem('talentrix_company_interview_invites') || '[]'); } catch { local = []; }
    interviewApi
      .getMine()
      .then((res) => {
        const apiData = Array.isArray(res) ? res : (Array.isArray(res?.data) ? res.data : []);
        const merged = [...apiData, ...local];
        const unique = merged.filter((item, index, arr) => item?.id && arr.findIndex((x) => x?.id === item.id) === index);
        setInterviews(unique);
      })
      .catch(() => setInterviews(local))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleReject = async (interview) => {
    try {
      if (interview.application?.id && !String(interview.application.id).startsWith('selected-')) {
        await applicationApi.updateStatus(interview.application.id, 'REJECTED', {
          reason: "Profile non retenu suite à l'entretien.",
        });
      }
    } catch {}
    try {
      const current = JSON.parse(localStorage.getItem('talentrix_company_interview_invites') || '[]');
      const updated = current.map((item) => item.id === interview.id ? { ...item, status: 'CANCELLED' } : item);
      localStorage.setItem('talentrix_company_interview_invites', JSON.stringify(updated));
    } catch {}
    load();
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Scheduled Interviews</h1>

      {loading && <p className="text-sm text-gray-400">Loading...</p>}

      <div className="space-y-4">
        {interviews.map((interview) => {
          const application = interview.application || {};
          const student = application.student || interview.student || {};
          const offer = application.offer || interview.offer || {};
          const statusInfo = STATUS_LABEL[interview.status] || STATUS_LABEL.SCHEDULED;
          const date = new Date(interview.scheduledAt);
          return (
            <div key={interview.id} className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-[#128a9c] text-white flex items-center justify-center text-sm font-semibold">
                    {initialsOf(student.firstName || '', student.lastName || '')}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">
                      {student.firstName || 'Candidate'} {student.lastName || ''}
                    </p>
                    <p className="text-xs text-gray-400">
                      {student.filiere || student.field || 'Student'} — {offer.title || 'Interview'}
                    </p>
                  </div>
                </div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusInfo.className}`}>
                  {statusInfo.label}
                </span>
              </div>
              <div className="flex items-center gap-6 text-sm text-gray-500 pl-[52px] mb-3">
                <span className="flex items-center gap-1.5">
                  <Calendar size={14} className="text-[#128a9c]" />
                  {date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock size={14} className="text-[#128a9c]" />
                  {date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                </span>
                <span className="flex items-center gap-1.5">
                  {interview.mode === 'VISIO' ? (
                    <>
                      <Video size={14} className="text-[#128a9c]" /> Online
                    </>
                  ) : (
                    <>
                      <MapPin size={14} className="text-[#128a9c]" /> {interview.location}
                    </>
                  )}
                </span>
              </div>

              {interview.status === 'SCHEDULED' && (
                <div className="flex items-center gap-3 pl-[52px]">
                  <button
                    onClick={() => setAcceptTarget(interview)}
                    className="text-xs font-medium bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition"
                  >
                    Accept le Candidate
                  </button>
                  <button
                    onClick={() => handleReject(interview)}
                    className="text-xs font-medium border border-gray-200 text-gray-600 px-4 py-2 rounded-lg hover:bg-gray-50 transition"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {!loading && interviews.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-16">No interviews scheduled yet.</p>
        )}
      </div>

      {acceptTarget && (
        <AcceptModal
          interview={acceptTarget}
          onClose={() => setAcceptTarget(null)}
          onAccepted={() => {
            setAcceptTarget(null);
            load();
          }}
        />
      )}
    </div>
  );
}

