const INSTITUTION_TYPES = ["Engineering School", 'University', 'School de Commerce', 'Institut Spécialisé'];
const CITIES = ['Casablanca', 'Rabat', 'Berrechid', 'Marrakech', 'Fès', 'Tanger', 'Agadir'];

export default function OnboardingSchoolInfo({ form, setForm }) {
  return (
    <div>
      <h3 className="font-semibold text-gray-900 mb-5">University information</h3>

      <div className="space-y-4">
        <div>
          <label className="block text-sm text-gray-500 mb-1.5">University name</label>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="ex: ENSA Berrechid"
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#128a9c]"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-500 mb-1.5">Type d'Institution</label>
          <select
            value={form.institutionType}
            onChange={(e) => setForm({ ...form, institutionType: e.target.value })}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#128a9c] bg-white"
          >
            {INSTITUTION_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm text-gray-500 mb-1.5">Ville</label>
          <select
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#128a9c] bg-white"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm text-gray-500 mb-1.5">Site Web</label>
          <input
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
            placeholder="ex: ensa-berrechid.ac.ma"
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#128a9c]"
          />
        </div>
      </div>
    </div>
  );
}
