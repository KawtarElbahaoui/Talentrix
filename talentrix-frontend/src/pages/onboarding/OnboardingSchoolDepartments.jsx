const PROGRAMS = {
  engineering: ['Computer Engineering','Software Engineering','Artificial Intelligence','Big Data & Data Science','Cybersecurity','Telecommunications & Networks','Electrical Engineering','Industrial Engineering','Mechanical Engineering','Civil Engineering','Mechatronics','Aerospace Engineering'],
  business: ['Finance','Banking & Finance','Accounting','Audit & Control','Marketing','Business Administration','Management','International Business','Human Resources','Entrepreneurship','Supply Chain Management'],
  lawEconomics: ['Economics','Finance','Banking & Finance','Accounting','Audit','Business Law','Public Law','Private Law','International Law','Economics & Management'],
  science: ['Mathematics','Applied Mathematics','Physics','Chemistry','Computer Science','Data Science','Biotechnology','Environmental Sciences','Geosciences'],
  health: ['Medicine','Pharmacy','Dentistry','Nursing','Public Health','Biomedical Sciences'],
  architecture: ['Architecture','Urban Planning','Landscape Architecture','Interior Architecture'],
  agriculture: ['Agronomy','Agricultural Engineering','Food Science','Animal Production','Plant Production'],
  general: ['Finance','Banking & Finance','Accounting','Audit','Marketing','Management','Economics','Computer Science','Data Science','Artificial Intelligence','Law','Human Resources','International Business'],
};
function getProgramCategory(name='', type='') {
  const value = `${name} ${type}`.toLowerCase();
  if (/encg|iscae|commerce|business|management|gestion|esca|supdeco/.test(value)) return 'business';
  if (/fsjes|econom|droit|law|juridique/.test(value)) return 'lawEconomics';
  if (/ensa|ensias|emi|ensam|engineering|ingenieur|école d'ingénieur|ecole d'ingénieur|ecole d'ingenieur|school d'ingénieurs/.test(value)) return 'engineering';
  if (/fst|science|scientifique|faculté des sciences|faculte des sciences/.test(value)) return 'science';
  if (/medecine|médecine|pharmacie|pharmacy|health|sante|santé|dent/.test(value)) return 'health';
  if (/architecture|ena.*arch|archi/.test(value)) return 'architecture';
  if (/agri|agriculture|agronomie|agronomy|iav/.test(value)) return 'agriculture';
  return 'general';
}
export default function OnboardingSchoolDepartments({ departments, setDepartments, schoolName='', institutionType='' }) {
  const category = getProgramCategory(schoolName, institutionType); const available = PROGRAMS[category];
  const toggle = program => setDepartments(prev => prev.includes(program) ? prev.filter(d => d !== program) : [...prev, program]);
  const label = {business:'Business & Finance',lawEconomics:'Law & Economics',engineering:'Engineering & Technology',science:'Science & Data',health:'Health Sciences',architecture:'Architecture',agriculture:'Agriculture',general:'General academic programs'}[category];
  return <div>
    <div className="mb-6"><p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#128a9c] mb-2">Academic programs</p><h3 className="font-semibold text-gray-900">Select your programs and departments</h3><p className="text-sm text-gray-400 mt-1">Programs adapt automatically to the institution you entered.</p><p className="text-xs text-[#128a9c] mt-3">{departments.length} program{departments.length > 1 ? 's' : ''} selected</p></div>
    <div className="grid sm:grid-cols-2 gap-3">{available.map(program => <button key={program} type="button" onClick={() => toggle(program)} className={`text-left px-4 py-3 rounded-xl border transition ${departments.includes(program) ? 'bg-[#e9f7f8] border-[#128a9c] text-[#0f6f7c]' : 'border-gray-200 text-gray-600 hover:border-[#b8d8dc] hover:bg-gray-50'}`}><span className="font-medium text-sm">{program}</span></button>)}</div>
    <div className="mt-5 rounded-xl bg-gray-50 border border-gray-100 p-4 text-xs text-gray-500"><strong className="text-gray-700">Program category:</strong> {label}</div>
  </div>;
}
