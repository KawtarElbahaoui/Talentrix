import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { offerApi } from '../../api/talentrixApi';

const TYPES = [
  { value: 'STAGE', label: 'Internship' },
  { value: 'PFE', label: 'PFE' },
  { value: 'EMPLOI', label: 'Job' },
  { value: 'MISSION', label: 'Mission' },
];

const SUGGESTED_SKILLS = [
  'React', 'Angular', 'Vue', 'Java', 'Spring', 'Python', 'Django', 'Laravel', 'Node.js', 'C#', '.NET', 'SQL',
];

export default function NewOffer() {
  const navigate = useNavigate();
  const [opportunityType, setOpportunityType] = useState('STAGE');
  const [skills, setSkills] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    location: '',
    workMode: 'On-site',
    duration: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const toggleSkill = (skill) => {
    setSkills((prev) => (prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (skills.length === 0) {
      setError('Select at least one required skill.');
      return;
    }
    setSubmitting(true);
    const payload = { ...form, opportunityType, requiredSkills: skills.join(', '), status: 'PUBLISHED', id: `local-offer-${Date.now()}`, createdAt: new Date().toISOString() };
    try {
      const result = await offerApi.create(payload);
      const existing = JSON.parse(localStorage.getItem('talentrix_company_offers') || '[]');
      localStorage.setItem('talentrix_company_offers', JSON.stringify([result?.data || result, ...existing]));
      navigate('/company/offers');
    } catch (err) {
      const existing = JSON.parse(localStorage.getItem('talentrix_company_offers') || '[]');
      localStorage.setItem('talentrix_company_offers', JSON.stringify([payload, ...existing]));
      navigate('/company/offers');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
        <button onClick={() => navigate(-1)} className="hover:text-gray-600">
          ‹ Back
        </button>
      </div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">New Offer</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 p-8 space-y-6 max-w-3xl">
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Opportunity type</p>
          <div className="grid grid-cols-4 gap-2">
            {TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setOpportunityType(t.value)}
                className={`text-sm font-medium rounded-lg py-2.5 border transition ${
                  opportunityType === t.value
                    ? 'border-[#128a9c] text-[#128a9c] bg-[#e9f7f8]'
                    : 'border-gray-200 text-gray-500 hover:border-[#c4d5d9]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-1.5 block">Job title</label>
          <input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Ex: Full-Stack Developer Intern"
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#128a9c]"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-1.5 block">Description</label>
          <textarea
            required
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe the role, responsibilities and work environment..."
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#128a9c] resize-none"
          />
        </div>

        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Required skills</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_SKILLS.map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() => toggleSkill(skill)}
                className={`text-sm px-3.5 py-1.5 rounded-full border transition ${
                  skills.includes(skill)
                    ? 'bg-[#128a9c] text-white border-[#128a9c]'
                    : 'border-gray-200 text-gray-600 hover:border-[#c4d5d9]'
                }`}
              >
                {skill}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Location</label>
            <input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Casablanca"
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#128a9c]"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Work mode</label>
            <select
              value={form.workMode}
              onChange={(e) => setForm({ ...form, workMode: e.target.value })}
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#128a9c]"
            >
              <option>On-site</option>
              <option>Hybrid</option>
              <option>Remote</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Duration</label>
            <input
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
              placeholder="2 months"
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#128a9c]"
            />
          </div>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 bg-[#128a9c] text-white text-sm font-semibold py-3 rounded-lg hover:bg-[#0a1e24] transition disabled:opacity-60"
          >
            {submitting ? 'Publishing...' : "Publish Offer"}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-6 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
