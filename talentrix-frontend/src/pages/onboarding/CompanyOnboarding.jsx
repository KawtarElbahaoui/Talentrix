import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../api/authApi';
import { generateDemoIdentity } from '../../utils/demoIdentity';
import { oauthUrl } from '../../api/authApi';
import OnboardingCompanyInfo from './OnboardingCompanyInfo';
import OnboardingCompanyNeeds from './OnboardingCompanyNeeds';
import OnboardingRecommendedCandidates from './OnboardingRecommendedCandidates';
import SocialAuthStep from '../../components/onboarding/SocialAuthStep';

const STEP_LABELS = ['Information', 'First Offer', 'Candidates', 'Authentication'];

function StepIndicator({ current }) {
  return (
    <div className="flex items-start justify-center gap-2 sm:gap-4 mb-9 overflow-x-auto pb-1">
      {STEP_LABELS.map((label, i) => {
        const stepNum = i + 1;
        const done = stepNum < current;
        const active = stepNum === current;
        return (
          <div key={label} className="flex items-start gap-2 sm:gap-4 shrink-0">
            <div className="flex flex-col items-center gap-1.5 min-w-[66px]">
              <div className={`h-9 w-9 rounded-full flex items-center justify-center text-xs font-semibold border-2 transition-all duration-300 ${done ? 'bg-[#18a4b8] border-[#18a4b8] text-white' : active ? 'border-[#18a4b8] text-[#18a4b8] scale-110 bg-white' : 'border-[#c4d5d9] text-[#b2c0c4] bg-white'}`}>
                {done ? '✓' : stepNum}
              </div>
              <span className={`text-[10px] sm:text-[11px] font-medium whitespace-nowrap ${active ? 'text-[#18a4b8]' : done ? 'text-[#a1b2b6]' : 'text-[#c1cccf]'}`}>{label}</span>
            </div>
            {i < STEP_LABELS.length - 1 && <div className={`w-10 sm:w-20 h-px mt-[18px] ${stepNum < current ? 'bg-[#18a4b8]' : 'bg-[#c4d5d9]'}`} />}
          </div>
        );
      })}
    </div>
  );
}

export default function CompanyOnboarding() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedCandidates, setSelectedCandidates] = useState([]);

  const [form, setForm] = useState({
    name: '', sector: '', size: '', city: '', website: '',
    opportunityTypes: ['STAGE'], skills: ['React', 'Python', 'TypeScript'],
    offerTitle: '', offerDescription: '', preferredSchools: ['ENSA', 'ENSIAS'],
    workMode: 'Hybrid', duration: '3 Months', salary: 5000,
  });

  const goNext = () => setStep((s) => Math.min(4, s + 1));
  const goBack = () => setStep((s) => Math.max(1, s - 1));

  const finish = async (provider) => {
    setError('');
    setLoading(true);
    localStorage.setItem('talentrix_company_selected_candidates', JSON.stringify(selectedCandidates.map(Number)));
    const data = { role: 'COMPANY', name: form.name, sector: form.sector, size: form.size, city: form.city, website: form.website,
      opportunityType: form.opportunityTypes?.[0] || 'STAGE', opportunityTypes: form.opportunityTypes, skills: form.skills,
      offerTitle: form.offerTitle, offerDescription: form.offerDescription, preferredSchools: form.preferredSchools,
      workMode: form.workMode, duration: form.duration, salary: form.salary, selectedCandidateIds: selectedCandidates.map(Number) };
    window.location.href = oauthUrl(provider === 'Google' ? 'google' : 'linkedin', 'COMPANY', data);
  };

  const canContinueStep1 = !!(form.name && form.sector && form.size && form.city && form.website);
  const canContinueStep2 = !!(form.opportunityTypes.length && form.offerTitle && form.offerDescription && form.skills.length && form.duration);

  return (
    <div className="min-h-screen bg-white py-5 px-4 sm:py-8">
      <button type="button" onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-[#a1b0b4] hover:text-[#18a4b8] transition mb-8">‹ <span>Back</span></button>

      <div className="text-center mb-7">
        <p className="text-[10px] sm:text-xs font-semibold text-[#18a4b8] tracking-[0.14em] uppercase mb-2">Onboarding Company</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0f2830]">Set up your company</h1>
      </div>

      <StepIndicator current={step} />

      <div className={`bg-white rounded-2xl border border-[#d7e3e6] max-w-[600px] mx-auto shadow-sm ${step === 2 ? 'p-5 sm:p-6' : 'p-6 sm:p-7'}`}>
        {step === 1 && <OnboardingCompanyInfo form={form} setForm={setForm} />}
        {step === 2 && <OnboardingCompanyNeeds form={form} setForm={setForm} />}
        {step === 3 && <OnboardingRecommendedCandidates selectedCandidates={selectedCandidates} setSelectedCandidates={setSelectedCandidates} />}
        {step === 4 && <SocialAuthStep title="Create your company account" subtitle="Access your dashboard and find your future talent." loading={loading} error={error} onGoogle={() => finish('Google')} onLinkedIn={() => finish('LinkedIn')} />}

        {step < 4 && (
          <div className="flex gap-3 mt-7">
            {step > 1 && <button type="button" onClick={goBack} className="px-6 py-3 rounded-xl border border-[#c4d5d9] text-sm font-medium text-[#61777d] hover:bg-[#f7fbfb] transition">Back</button>}
            <button type="button" onClick={goNext} disabled={(step === 1 && !canContinueStep1) || (step === 2 && !canContinueStep2)} className="flex-1 bg-[#18a4b8] text-white text-sm font-semibold py-3 rounded-xl hover:bg-[#0f6f7c] hover-lift transition disabled:opacity-40 disabled:cursor-not-allowed">
              {step === 2 ? 'Publish & Find Candidates' : step === 3 ? `Continue (${selectedCandidates.length} selected${selectedCandidates.length > 1 ? 's' : ''})` : 'Continue'}
            </button>
          </div>
        )}
        {step === 4 && <button type="button" onClick={goBack} className="w-full mt-6 text-sm font-medium text-[#9aaeb3] hover:text-[#61777d] transition">‹ Back</button>}
      </div>
    </div>
  );
}
