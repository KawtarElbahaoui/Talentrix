const SECTORS = [
  'Technology',
  'Finance & Banking',
  'Consulting',
  'Telecommunications',
  'Offshoring & BPO',
  'Automotive',
  'Aerospace',
  'Renewable Energy',
  'Agri-food',
  'Pharmaceuticals',
  'Construction & Infrastructure',
  'Logistics & Transport',
  'Industry',
  'Healthcare',
  'Education',
  'Real Estate',
  'Mining & Energy',
];
const SIZES = ['1-10', '11-50', '51-200', '201-1000', '1000+'];
const CITIES = [
  'Casablanca', 'Rabat', 'Berrechid', 'Marrakech', 'Fès', 'Tangier', 'Agadir',
  'Meknès', 'Oujda', 'Kénitra', 'El Jadida', 'Safi', 'Tétouan', 'Nador',
  'Béni Mellal', 'Mohammedia', 'Settat', 'Essaouira', 'Ouarzazate', 'Laâyoune',
  'Dakhla', 'Larache', 'Khouribga', 'Témara',
];

export default function OnboardingCompanyInfo({ form, setForm }) {
  return (
    <div className="animate-fadeIn">
      <h3 className="text-xl font-semibold text-[#0f2830] mb-6">Company information</h3>

      <div className="mb-5">
        <label className="block text-sm font-medium text-[#304b53] mb-2">Company name</label>
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Ex : Capgemini Maroc"
          className="w-full rounded-xl border border-[#c4d5d9] bg-[#fbfdfd] px-4 py-3 text-sm text-[#0f2830] focus:outline-none focus:ring-2 focus:ring-[#18a4b8]"
        />
      </div>

      <div className="mb-5">
        <label className="block text-sm font-medium text-[#304b53] mb-2">Company website</label>
        <input
          type="url"
          value={form.website}
          onChange={(e) => setForm({ ...form, website: e.target.value })}
          placeholder="https://www.moncompany.ma"
          className="w-full rounded-xl border border-[#c4d5d9] bg-[#fbfdfd] px-4 py-3 text-sm text-[#0f2830] focus:outline-none focus:ring-2 focus:ring-[#18a4b8]"
        />
        <p className="mt-1.5 text-xs text-[#8ba0a5]">This link may be visible to candidates.</p>
      </div>

      <div className="mb-5">
        <p className="text-sm font-medium text-[#304b53] mb-2">Industry</p>
        <div className="flex flex-wrap gap-2">
          {SECTORS.map((s) => (
            <button key={s} type="button" onClick={() => setForm({ ...form, sector: s })}
              className={`text-xs sm:text-sm font-medium px-3.5 py-2 rounded-full transition ${form.sector === s ? 'bg-[#18a4b8] text-white border border-[#18a4b8]' : 'border border-[#c4d5d9] text-[#71868c] hover:border-[#18a4b8]'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-5">
        <p className="text-sm font-medium text-[#304b53] mb-2">Company size</p>
        <div className="flex flex-wrap gap-2">
          {SIZES.map((s) => (
            <button key={s} type="button" onClick={() => setForm({ ...form, size: s })}
              className={`text-xs sm:text-sm font-medium px-3.5 py-2 rounded-full transition ${form.size === s ? 'bg-[#18a4b8] text-white border border-[#18a4b8]' : 'border border-[#c4d5d9] text-[#71868c] hover:border-[#18a4b8]'}`}>
              {s} employees
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-[#304b53] mb-2">City</p>
        <div className="flex flex-wrap gap-2">
          {CITIES.map((c) => (
            <button key={c} type="button" onClick={() => setForm({ ...form, city: c })}
              className={`text-xs sm:text-sm font-medium px-3.5 py-2 rounded-full transition ${form.city === c ? 'bg-[#18a4b8] text-white border border-[#18a4b8]' : 'border border-[#c4d5d9] text-[#71868c] hover:border-[#18a4b8]'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
