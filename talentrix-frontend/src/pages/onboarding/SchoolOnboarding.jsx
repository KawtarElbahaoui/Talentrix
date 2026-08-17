import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { schoolOnboardingApi } from '../../api/schoolApi';
import { useAuth } from '../../context/AuthContext';
import { generateDemoIdentity } from '../../utils/demoIdentity';
import { oauthUrl } from '../../api/authApi';
import OnboardingSchoolInfo from './OnboardingSchoolInfo';
import OnboardingSchoolDepartments from './OnboardingSchoolDepartments';
import OnboardingSchoolPartners from './OnboardingSchoolPartners';
import SocialAuthStep from '../../components/onboarding/SocialAuthStep';

const STEP_LABELS = ['Information', 'Departments', 'Partners', 'Sign in'];

function StepIndicator({ current }) {
  return (
    <div className="flex items-center justify-center gap-3 mb-10 animate-fadeInUp">
      {STEP_LABELS.map((label, i) => {
        const stepNum = i + 1;
        const done = stepNum < current;
        const active = stepNum === current;
        return (
          <div key={label} className="flex items-center gap-3">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={`h-9 w-9 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-all duration-300 ${
                  done ? 'bg-[#128a9c] border-[#128a9c] text-white' : active ? 'border-[#128a9c] text-[#128a9c] scale-110' : 'border-gray-200 text-gray-300'
                }`}
              >
                {done ? '✓' : stepNum}
              </div>
              <span className={`text-xs font-medium ${active ? 'text-[#128a9c]' : 'text-gray-400'}`}>{label}</span>
            </div>
            {i < STEP_LABELS.length - 1 && <div className="w-16 h-px bg-gray-200 mb-5" />}
          </div>
        );
      })}
    </div>
  );
}

export default function SchoolOnboarding() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    institutionType: "School d'Ingénieurs",
    city: 'Berrechid',
    website: '',
  });
  const [departments, setDepartments] = useState([]);
  const [selectedCompanyIds, setSelectedCompanyIds] = useState([]);

  const goNext = () => setStep((s) => Math.min(4, s + 1));
  const goBack = () => setStep((s) => Math.max(1, s - 1));

  const finish = async (provider) => {
    setError('');
    setSubmitting(true);
    localStorage.setItem('talentrixSchoolName', form.name);
    localStorage.setItem('talentrixSchoolDepartments', JSON.stringify(departments));
    localStorage.setItem('talentrixSchoolProfile', JSON.stringify({ ...form, departments, updatedAt: new Date().toISOString() }));
    const data = { role: 'SCHOOL', name: form.name, institutionType: form.institutionType, city: form.city, website: form.website, departments, partnerCompanyIds: selectedCompanyIds };
    window.location.href = oauthUrl(provider === 'Google' ? 'google' : 'linkedin', 'SCHOOL', data);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="text-center mb-8 animate-fadeInUp">
        <p className="text-xs font-semibold text-[#128a9c] tracking-wide uppercase mb-2">University onboarding</p>
        <h1 className="text-3xl font-bold text-gray-900">Set up your university</h1>
      </div>

      <StepIndicator current={step} />

      <div className="bg-white rounded-2xl border border-gray-100 p-8 max-w-2xl mx-auto shadow-sm">
        {step === 1 && <OnboardingSchoolInfo form={form} setForm={setForm} />}
        {step === 2 && <OnboardingSchoolDepartments departments={departments} setDepartments={setDepartments} schoolName={form.name} institutionType={form.institutionType} />}
        {step === 3 && (
          <OnboardingSchoolPartners selectedCompanyIds={selectedCompanyIds} setSelectedCompanyIds={setSelectedCompanyIds} />
        )}
        {step === 4 && (
          <SocialAuthStep
            title="Create your university account"
            subtitle="Access your dashboard and manage student career tracking."
            loading={submitting}
            error={error}
            onGoogle={() => finish('Google')}
            onLinkedIn={() => finish('LinkedIn')}
          />
        )}

        {step < 4 && (
          <div className="flex gap-3 mt-8">
            {step > 1 && (
              <button
                type="button"
                onClick={goBack}
                className="px-6 py-3 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition"
              >
                Back
              </button>
            )}
            <button
              type="button"
              onClick={goNext}
              disabled={step === 1 && !form.name}
              className="flex-1 bg-[#128a9c] text-white text-sm font-semibold py-3 rounded-lg hover:bg-[#0a1e24] hover-lift transition disabled:opacity-50"
            >
              {step === 2 && `Continue (${departments.length} departments)`}
              {step === 3 && `Continue (${selectedCompanyIds.length} partners)`}
              {step === 1 && 'Continue'}
            </button>
          </div>
        )}
        {step === 4 && (
          <button type="button" onClick={goBack} className="w-full mt-6 text-sm font-medium text-gray-400 hover:text-gray-600 transition">
            ‹ Back
          </button>
        )}
      </div>
    </div>
  );
}
