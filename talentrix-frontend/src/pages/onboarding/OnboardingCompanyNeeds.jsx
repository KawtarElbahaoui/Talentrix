const TYPES = [
  { value: 'STAGE', label: 'Internship' },
  { value: 'PFE', label: 'PFE' },
  { value: 'EMPLOI', label: 'Job' },
  { value: 'MISSION', label: 'Mission' },
];

const SKILLS = ['React', 'Angular', 'Vue', 'Java', 'Spring', 'Python', 'Django', 'Laravel', 'Node.js', 'C#', '.NET', 'SQL', 'PostgreSQL', 'MongoDB', 'Docker', 'Kubernetes', 'Git', 'Linux', 'AWS', 'Azure', 'IA/ML', 'Data Science', 'Flutter', 'Android', 'iOS', 'TypeScript', 'Networking', 'Cybersecurity', 'MATLAB', 'Power BI'];
const SCHOOLS = [
  'ENSA', 'EMI', 'ENSIAS', 'INPT', 'ENSAM', 'FST', 'EST', 'ENCG',
  'EHTP', 'ISCAE', 'IAV Hassan II', 'ENAM', 'ESITH', 'ENA Rabat',
  'UIC', 'UIR', 'UM6P', 'Al Akhawayn University', 'Université Hassan II',
  'Université Mohammed V', 'Université Cadi Ayyad', 'Université Ibn Zohr',
  'Université Sidi Mohamed Ben Abdellah', 'Université Abdelmalek Essaâdi'
];
const WORK_MODES = ['Remote', 'Hybrid', 'On-site'];
const DURATIONS = ['1 Months', '2 Months', '3 Months', '4 Months', '5 Months'];

export default function OnboardingCompanyNeeds({ form, setForm }) {
  const toggleType = (type) => {
    setForm((prev) => ({ ...prev, opportunityTypes: prev.opportunityTypes.includes(type) ? prev.opportunityTypes.filter((t) => t !== type) : [...prev.opportunityTypes, type] }));
  };
  const toggleSkill = (skill) => {
    setForm((prev) => ({ ...prev, skills: prev.skills.includes(skill) ? prev.skills.filter((s) => s !== skill) : [...prev.skills, skill] }));
  };
  const toggleSchool = (school) => {
    setForm((prev) => ({ ...prev, preferredSchools: prev.preferredSchools.includes(school) ? prev.preferredSchools.filter((s) => s !== school) : [...prev.preferredSchools, school] }));
  };

  return (
    <div className="animate-fadeIn max-h-[650px] overflow-y-auto pr-2 custom-scrollbar">
      <h3 className="text-xl font-semibold text-[#0f2830] mb-6">Publish your first offer</h3>

      <div className="mb-6">
        <p className="text-sm font-medium text-[#304b53] mb-2">Opportunity type</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {TYPES.map((t) => (
            <button key={t.value} type="button" onClick={() => toggleType(t.value)} className={`text-sm font-medium rounded-xl py-2.5 border transition ${form.opportunityTypes.includes(t.value) ? 'border-[#18a4b8] text-[#18a4b8] bg-[#e9f7f8]' : 'border-[#c4d5d9] text-[#71868c] hover:border-[#18a4b8]'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-5">
        <label className="block text-sm font-medium text-[#304b53] mb-2">Offer title</label>
        <input value={form.offerTitle} onChange={(e) => setForm({ ...form, offerTitle: e.target.value })} placeholder="Full-Stack Developer Intern" className="w-full rounded-xl border border-[#c4d5d9] bg-[#fbfdfd] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#18a4b8]" />
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-[#304b53] mb-2">Short description</label>
        <textarea rows={3} value={form.offerDescription} onChange={(e) => setForm({ ...form, offerDescription: e.target.value })} placeholder="Briefly describe the role, team and work environment..." className="w-full rounded-xl border border-[#c4d5d9] bg-[#fbfdfd] px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#18a4b8]" />
      </div>

      <div className="mb-6">
        <p className="text-sm font-medium text-[#304b53] mb-2">Required skills</p>
        <div className="flex flex-wrap gap-2">
          {SKILLS.map((skill) => (
            <button key={skill} type="button" onClick={() => toggleSkill(skill)} className={`text-xs sm:text-sm px-3 py-1.5 rounded-full border transition ${form.skills.includes(skill) ? 'bg-[#18a4b8] text-white border-[#18a4b8]' : 'border-[#c4d5d9] text-[#71868c] hover:border-[#18a4b8]'}`}>
              {skill}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <p className="text-sm font-medium text-[#304b53] mb-2">Preferred schools</p>
        <div className="flex flex-wrap gap-2">
          {SCHOOLS.map((school) => (
            <button key={school} type="button" onClick={() => toggleSchool(school)} className={`text-xs sm:text-sm px-3.5 py-2 rounded-full border transition ${form.preferredSchools.includes(school) ? 'bg-[#18a4b8] text-white border-[#18a4b8]' : 'border-[#c4d5d9] text-[#71868c] hover:border-[#18a4b8]'}`}>
              {school}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <p className="text-sm font-medium text-[#304b53] mb-2">Work mode</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {WORK_MODES.map((mode) => (
            <button key={mode} type="button" onClick={() => setForm({ ...form, workMode: mode })} className={`text-sm font-medium rounded-xl py-2.5 border transition ${form.workMode === mode ? 'border-[#18a4b8] text-[#18a4b8] bg-[#e9f7f8]' : 'border-[#c4d5d9] text-[#71868c] hover:border-[#18a4b8]'}`}>
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pb-2">
        <div>
          <label className="block text-sm font-medium text-[#304b53] mb-2">Duration</label>
          <select value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className="w-full rounded-xl border border-[#c4d5d9] bg-white px-4 py-3 text-sm text-[#304b53] focus:outline-none focus:ring-2 focus:ring-[#18a4b8]">
            <option value="">Choose a duration</option>
            {DURATIONS.map((duration) => <option key={duration}>{duration}</option>)}
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-[#304b53]">Monthly compensation</label>
            <span className="text-sm font-semibold text-[#18a4b8]">{Number(form.salary).toLocaleString('fr-FR')} DH</span>
          </div>
          <input type="range" min="0" max="30000" step="500" value={form.salary} onChange={(e) => setForm({ ...form, salary: Number(e.target.value) })} className="w-full accent-[#18a4b8]" />
          <div className="flex justify-between text-[11px] text-[#a3b2b6] mt-1"><span>0 DH</span><span>30 000 DH</span></div>
        </div>
      </div>
    </div>
  );
}
