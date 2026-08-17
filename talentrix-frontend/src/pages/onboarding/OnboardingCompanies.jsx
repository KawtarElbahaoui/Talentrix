import { useEffect, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import CompanyLogo from '../../components/CompanyLogo';

const FALLBACK_COMPANIES = [
  { id: 'capgemini', name: 'Capgemini', sector: 'Technology & Consulting', matchScore: 98, matchReason: 'Excellent match with your technology profile.' },
  { id: 'cgi', name: 'CGI', sector: 'Technology & Consulting', matchScore: 97, matchReason: 'High match with your skills and preferences.' },
  { id: 'cisco', name: 'Cisco', sector: 'Networkingx & Technology', matchScore: 96, matchReason: 'Votre profil correspond fortement aux besoins techniques.' },
  { id: 'leighton', name: 'Leighton', sector: 'Engineering & Technology', matchScore: 94, matchReason: 'Strong alignment with your background and goals.' },
  { id: 'dxc-technology', name: 'DXC Technology', sector: 'IT & Services', matchScore: 93, matchReason: 'High match for the required skills.' },
  { id: 'orange', name: 'Orange', sector: 'Telecommunications', matchScore: 92, matchReason: 'Your profile shows strong compatibility.' },
  { id: 'sopra-steria', name: 'Sopra Steria', sector: 'IT & Consulting', matchScore: 91, matchReason: 'Good match with your digital skills.' },
  { id: 'vinci', name: 'VINCI', sector: 'Engineering & Industry', matchScore: 89, matchReason: 'Opportunities compatible with your profile.' },
  { id: 'oracle', name: 'Oracle', sector: 'Cloud & Technology', matchScore: 88, matchReason: 'Interesting match with your career direction.' },
  { id: 'ibm', name: 'IBM', sector: 'Technology & IA', matchScore: 87, matchReason: 'Profile compatible with technology opportunities.' },
];

export default function OnboardingCompanies({ preferences, selectedCompanyIds, setSelectedCompanyIds }) {
  const [companies, setCompanies] = useState(FALLBACK_COMPANIES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const sectors = preferences.sectors.join(',');
    const url = `/companies/suggested${sectors ? `?sectors=${encodeURIComponent(sectors)}` : ''}`;
    axiosClient.get(url)
      .then((res) => {
        const apiCompanies = Array.isArray(res.data?.data) ? res.data.data : [];
        if (apiCompanies.length) {
          const sorted = apiCompanies.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
          setCompanies(sorted);
          localStorage.setItem('talentrixCompanyRecommendations', JSON.stringify(sorted));
        }
      })
      .catch(() => { setCompanies(FALLBACK_COMPANIES); localStorage.setItem('talentrixCompanyRecommendations', JSON.stringify(FALLBACK_COMPANIES)); })
      .finally(() => setLoading(false));
  }, [preferences.sectors]);

  const toggle = (id) => {
    setSelectedCompanyIds((prev) => {
      const next = prev.includes(id) ? prev.filter((c) => c !== id) : (prev.length >= 6 ? prev : [...prev, id]);
      const selected = companies.filter((company) => next.includes(company.id));
      localStorage.setItem('talentrixSelectedOnboardingCompanies', JSON.stringify(selected));
      localStorage.setItem('talentrixSelectedOnboardingCompanyIds', JSON.stringify(next));
      localStorage.setItem('talentrixSelectedOnboardingCompanyNames', JSON.stringify(selected.map((company) => company.name)));
      return next;
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <Sparkles size={18} className="text-[#128a9c]" />
          <h3 className="font-semibold text-gray-900">AI-recommended companies</h3>
        </div>
        <span className="text-sm font-semibold text-[#128a9c]">{selectedCompanyIds.length} selected</span>
      </div>
      <p className="text-sm text-gray-500 mb-5">These companies match your profile best. Select the ones that interest you.</p>

      {loading && <p className="text-sm text-gray-400 mb-3">Analyzing matches...</p>}

      <div className="space-y-3 max-h-[430px] overflow-y-auto pr-1">
        {companies.map((company) => {
          const selected = selectedCompanyIds.includes(company.id);
          return (
            <label key={company.id} className={`flex items-center justify-between rounded-xl p-4 cursor-pointer transition hover-lift ${selected ? 'border border-[#128a9c] bg-[#e9f7f8]/50' : 'border border-gray-100 bg-white hover:border-[#c4d5d9]'}`}>
              <div className="flex items-center gap-3 min-w-0">
                <CompanyLogo name={company.name} size={42} />
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900">{company.name}</p>
                  <p className="text-xs text-gray-400">{company.sector}</p>
                  <p className="text-xs text-gray-500 mt-1 truncate">{company.matchReason}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0 pl-3">
                <div className="text-right"><p className="text-sm font-bold text-emerald-600">{company.matchScore}%</p><p className="text-[10px] text-gray-400">Match IA</p></div>
                <input type="checkbox" checked={selected} onChange={() => toggle(company.id)} className="sr-only" />
                <span className={`h-6 w-6 rounded-md border flex items-center justify-center transition ${selected ? 'bg-[#128a9c] border-[#128a9c] text-white' : 'border-[#c4d5d9] bg-white'}`}>{selected && <Check size={15} />}</span>
              </div>
            </label>
          );
        })}
      </div>
      <p className="text-xs text-gray-400 mt-3">You can select up to 6 companies.</p>
    </div>
  );
}
