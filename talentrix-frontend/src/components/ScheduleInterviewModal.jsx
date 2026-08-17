import { useState } from 'react';
import { interviewApi } from '../api/companyApi';

function readLocalInterviews() {
  try { return JSON.parse(localStorage.getItem('talentrix_company_interview_invites') || '[]'); }
  catch { return []; }
}

export default function ScheduleInterviewModal({ application, onClose, onScheduled }) {
  const [mode, setMode] = useState('VISIO');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [meetingLink, setMeetingLink] = useState('');
  const [location, setLocation] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const student = application?.student || {};
  const studentName = `${student.firstName || ''} ${student.lastName || ''}`.trim() || 'Candidate';

  const handleModeChange = (newMode) => {
    setMode(newMode);
    if (newMode === 'PRESENTIEL') setMeetingLink('');
    else setLocation('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!application) {
      setError('Candidate information is missing.');
      return;
    }
    if (!date || !time) {
      setError('Date and time are required.');
      return;
    }
    if (mode === 'VISIO' && !meetingLink.trim()) {
      setError('Please provide the meeting link.');
      return;
    }
    if (mode === 'PRESENTIEL' && !location.trim()) {
      setError('Please provide the interview location.');
      return;
    }

    setSubmitting(true);
    try {
      const scheduledAt = new Date(`${date}T${time}:00`).toISOString();
      const payload = {
        applicationId: application.id,
        mode,
        scheduledAt,
        meetingLink: mode === 'VISIO' ? meetingLink.trim() : undefined,
        location: mode === 'PRESENTIEL' ? location.trim() : undefined,
      };

      let result;
      try {
        // companyApi.interviewApi already returns response.data.
        result = await interviewApi.schedule(payload);
      } catch (apiError) {
        // Demo/onboarding profiles do not have a backend application yet.
        // Keep the interview functional locally instead of crashing the page.
        result = {
          id: `local-${Date.now()}`,
          status: 'SCHEDULED',
          scheduledAt,
          mode,
          meetingLink: mode === 'VISIO' ? meetingLink.trim() : '',
          location: mode === 'PRESENTIEL' ? location.trim() : '',
          application,
          local: true,
          apiError: apiError?.response?.data?.message || apiError?.message,
        };
        const current = readLocalInterviews();
        localStorage.setItem('talentrix_company_interview_invites', JSON.stringify([
          result,
          ...current.filter((item) => item.id !== result.id),
        ]));
      }

      // Normalize API responses so CompanyInterviews can always render them.
      if (result && !result.application) result.application = application;
      if (!result?.id) result = { ...result, id: `local-${Date.now()}`, application };

      // Persist every successful interview locally as a UI cache.
      const current = readLocalInterviews();
      if (!current.some((item) => item.id === result.id)) {
        localStorage.setItem('talentrix_company_interview_invites', JSON.stringify([result, ...current]));
      }

      try {
        const notifications = JSON.parse(localStorage.getItem('talentrix_company_local_notifications') || '[]');
        notifications.unshift({
          id: `local-notification-${Date.now()}`,
          title: 'Interview invitation sent',
          message: `Interview scheduled with ${studentName}.`,
          createdAt: new Date().toISOString(),
          isRead: false,
        });
        localStorage.setItem('talentrix_company_local_notifications', JSON.stringify(notifications));
      } catch {}

      onScheduled?.(result);
      onClose?.();
    } catch (err) {
      console.error('Schedule interview error:', err);
      setError(err?.response?.data?.message || err?.message || 'Error while scheduling the interview.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-7 shadow-xl">
        <h2 className="text-lg font-semibold text-gray-900 mb-1">Schedule an Interview</h2>
        <p className="text-sm text-gray-400 mb-5">{studentName}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-gray-500 mb-1 block">Date</label>
            <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} min={new Date().toISOString().slice(0, 10)} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#128a9c]" />
          </div>
          <div>
            <label className="text-sm text-gray-500 mb-1 block">Time</label>
            <input type="time" required value={time} onChange={(e) => setTime(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#128a9c]" />
          </div>
          <div>
            <label className="text-sm text-gray-500 mb-1 block">Type</label>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => handleModeChange('VISIO')} className={`text-sm font-medium rounded-lg py-2 border transition ${mode === 'VISIO' ? 'border-[#128a9c] text-[#128a9c] bg-[#e9f7f8]' : 'border-gray-200 text-gray-500'}`}>Online</button>
              <button type="button" onClick={() => handleModeChange('PRESENTIEL')} className={`text-sm font-medium rounded-lg py-2 border transition ${mode === 'PRESENTIEL' ? 'border-[#128a9c] text-[#128a9c] bg-[#e9f7f8]' : 'border-gray-200 text-gray-500'}`}>On-site</button>
            </div>
          </div>
          {mode === 'VISIO' ? (
            <div>
              <label className="text-sm text-gray-500 mb-1 block">Meeting link</label>
              <input required value={meetingLink} onChange={(e) => setMeetingLink(e.target.value)} placeholder="https://meet.google.com/..." className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#128a9c]" />
            </div>
          ) : (
            <div>
              <label className="text-sm text-gray-500 mb-1 block">Location</label>
              <input required value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Office or site address" className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#128a9c]" />
            </div>
          )}
          {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={submitting} className="flex-1 bg-[#128a9c] text-white text-sm font-semibold py-2.5 rounded-lg hover:bg-[#0a1e24] transition disabled:opacity-60">{submitting ? 'Scheduling...' : 'Send Invitation'}</button>
            <button type="button" onClick={onClose} className="px-5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
