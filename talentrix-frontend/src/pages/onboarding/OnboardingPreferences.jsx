const TYPES = [
  { value: 'STAGE', label: 'Internship' },
  { value: 'PFE', label: 'PFE' },
  { value: 'EMPLOI', label: 'Job' },
  { value: 'MISSION', label: 'Mission' },
];

const MODES = [
  { value: 'Remote', label: 'Remote' },
  { value: 'Hybrid', label: 'Hybrid' },
  { value: 'On-site', label: 'On-site' },
];

const SECTORS = ['Technology', 'Finance & Banking', 'Consulting', 'Telecommunications', 'Healthcare', 'Industry'];
const FILIERES = ['Computer Engineering', 'Software Engineering', 'Big Data', 'Artificial Intelligence', 'Cybersecurity', 'Electrical Engineering', 'Industrial Engineering', 'Telecommunications', 'Mechanical Engineering', 'Finance', 'Banking & Finance', 'Accounting', 'Audit & Control', 'Marketing', 'Management', 'Economics'];
const SCHOOLS = ['INSA', 'ENCG', 'ENSA', 'ENSIAS', 'EMI', 'ENSAM', 'ISCAE', 'EST', 'FST', 'Other'];
const NIVEAUX = ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year', 'PhD Student'];

export default function OnboardingPreferences({ preferences, setPreferences, autoDetected }) {
  const toggleSector = (sector) => setPreferences((prev) => ({ ...prev, sectors: prev.sectors.includes(sector) ? prev.sectors.filter((s) => s !== sector) : [...prev.sectors, sector] }));
  const salary = Number(preferences.desiredMonthlySalary || 0);

  return (
    <div className="animate-fadeIn">
      <h3 className="font-semibold text-gray-900 mb-1">Construisez votre profil IA</h3>
      <p className="text-sm text-gray-500 mb-5">Specify your preferences to improve your recommendations.</p>
      {autoDetected && <p className="text-xs text-[#128a9c] mb-4">✓ Field of study and level pre-filled from your CV — edit them if needed.</p>}

      <div className="mb-5">
        <p className="text-sm font-medium text-gray-700 mb-2">School / University</p>
        <select value={preferences.school || ''} onChange={(e) => setPreferences((p) => ({ ...p, school: e.target.value }))} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm bg-white outline-none focus:ring-2 focus:ring-[#128a9c]">
          <option value="">Select your school</option>
          {SCHOOLS.map((school) => <option key={school} value={school}>{school}</option>)}
        </select>
        <p className="text-xs text-gray-400 mt-1.5">This links your Talentrix profile to your school's workspace.</p>
      </div>

      <div className="mb-5">
        <p className="text-sm font-medium text-gray-700 mb-2">Field of study</p>
        <div className="flex flex-wrap gap-2">{FILIERES.map((f) => <button key={f} type="button" onClick={() => setPreferences((p) => ({ ...p, filiere: f }))} className={`text-sm font-medium px-4 py-2 rounded-full transition ${preferences.filiere === f ? 'bg-[#128a9c] text-white' : 'border border-gray-200 text-gray-500 hover:border-[#c4d5d9]'}`}>{f}</button>)}</div>
      </div>

      <div className="mb-5">
        <p className="text-sm font-medium text-gray-700 mb-2">Academic level</p>
        <div className="flex flex-wrap gap-2">{NIVEAUX.map((n) => <button key={n} type="button" onClick={() => setPreferences((p) => ({ ...p, level: n }))} className={`text-sm font-medium px-4 py-2 rounded-full transition ${preferences.level === n ? 'bg-[#128a9c] text-white' : 'border border-gray-200 text-gray-500 hover:border-[#c4d5d9]'}`}>{n}</button>)}</div>
      </div>

      <div className="mb-5">
        <p className="text-sm font-medium text-gray-700 mb-2">Opportunity type</p>
        <div className="flex flex-wrap gap-2">{TYPES.map((t) => <button key={t.value} type="button" onClick={() => setPreferences((p) => ({ ...p, opportunityType: t.value }))} className={`text-sm font-medium px-4 py-2 rounded-full transition ${preferences.opportunityType === t.value ? 'bg-[#128a9c] text-white' : 'border border-gray-200 text-gray-500 hover:border-[#c4d5d9]'}`}>{t.label}</button>)}</div>
      </div>

      <div className="mb-5">
        <p className="text-sm font-medium text-gray-700 mb-2">Mode de Travail</p>
        <div className="flex flex-wrap gap-2">{MODES.map((m) => <button key={m.value} type="button" onClick={() => setPreferences((p) => ({ ...p, workMode: m.value }))} className={`text-sm font-medium px-4 py-2 rounded-full transition ${preferences.workMode === m.value ? 'bg-[#128a9c] text-white' : 'border border-gray-200 text-gray-500 hover:border-[#c4d5d9]'}`}>{m.label}</button>)}</div>
      </div>

      <div className="mb-7 rounded-xl border border-[#c4d5d9] bg-[#f8fcfc] p-5">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold text-gray-700">Desired monthly salary</p>
          <span className="text-lg font-bold text-[#128a9c]">{salary.toLocaleString('fr-FR')} DH</span>
        </div>
        <input type="range" min="0" max="30000" step="500" value={salary} onChange={(e) => setPreferences((p) => ({ ...p, desiredMonthlySalary: Number(e.target.value) }))} className="w-full accent-[#128a9c] cursor-pointer" />
        <div className="flex justify-between text-xs text-gray-400 mt-2"><span>0 DH</span><span>30 000 DH</span></div>
      </div>

      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">Preferred sectors</p>
        <div className="flex flex-wrap gap-2">{SECTORS.map((sector) => <button key={sector} type="button" onClick={() => toggleSector(sector)} className={`text-sm font-medium px-4 py-2 rounded-full transition ${preferences.sectors.includes(sector) ? 'bg-[#128a9c] text-white' : 'border border-gray-200 text-gray-500 hover:border-[#c4d5d9]'}`}>{sector}</button>)}</div>
      </div>
    </div>
  );
}
