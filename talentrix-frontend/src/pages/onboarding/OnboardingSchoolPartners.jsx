import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import CompanyLogo from '../../components/CompanyLogo';

export default function OnboardingSchoolPartners({ selectedCompanyIds, setSelectedCompanyIds }) {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosClient
      .get('/companies/suggested')
      .then((res) => setCompanies(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  const toggle = (id) => {
    setSelectedCompanyIds((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));
  };

  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <Sparkles size={18} className="text-[#128a9c]" />
        <h3 className="font-semibold text-gray-900">Recommended partner companies</h3>
      </div>
      <p className="text-sm text-gray-500 mb-5">Select the companies you want to collaborate with</p>

      {loading && <p className="text-sm text-gray-400">Loading...</p>}
      {!loading && companies.length === 0 && (
        <p className="text-sm text-gray-400">
          No companies are currently available. Please seed the backend database.
        </p>
      )}

      <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
        {companies.map((company) => {
          const selected = selectedCompanyIds.includes(company.id);
          return (
            <label
              key={company.id}
              className={`flex items-center justify-between rounded-xl p-4 cursor-pointer border transition ${
                selected ? 'bg-[#e9f7f8]/50 border-[#c4d5d9]' : 'bg-white border-gray-100 hover:border-[#c4d5d9]'
              }`}
            >
              <div className="flex items-center gap-3">
                <CompanyLogo name={company.name} size={40} />
                <div>
                  <p className="font-semibold text-gray-900">{company.name}</p>
                  <p className="text-xs text-gray-400">{company.sector}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() => toggle(company.id)}
                  className="h-5 w-5 rounded border-gray-300 text-[#128a9c] focus:ring-[#128a9c]"
                />
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
}
