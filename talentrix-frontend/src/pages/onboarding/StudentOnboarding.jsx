import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';
import { onboardingApi } from '../../api/studentApi';
import { useAuth } from '../../context/AuthContext';
import { generateDemoIdentity } from '../../utils/demoIdentity';
import { oauthUrl } from '../../api/authApi';
import { analyzeText, extractCvText } from '../../utils/cvAnalyzer';
import { getLinkedInIdentity, inferNameFromLinkedIn } from '../../utils/linkedinProfile';
import { registerStudentForSchool } from '../../utils/schoolStudentRegistry';
import OnboardingUploadCV from './OnboardingUploadCV';
import OnboardingPreferences from './OnboardingPreferences';
import OnboardingCompanies from './OnboardingCompanies';
import SocialAuthStep from '../../components/onboarding/SocialAuthStep';

const STEP_LABELS = ['Upload CV', 'Preferences', 'Companies', 'Sign in'];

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

function LoadingScreen({ progress }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 animate-fadeIn">
      <div className="h-24 w-24 rounded-full bg-[#e9f7f8] flex items-center justify-center mb-6 animate-pulseSoft">
        <span className="text-3xl">✨</span>
      </div>
      <p className="text-gray-400 font-medium mb-4">Building your AI profile...</p>
      <div className="w-64 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-[#128a9c] to-[#0a1e24] transition-all" style={{ width: `${progress}%` }} />
      </div>
      <p className="text-xs text-gray-400 mt-2">{progress}%</p>
    </div>
  );
}

export default function StudentOnboarding() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const [cvFile, setCvFile] = useState(null);
  const [extracted, setExtracted] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');

  const [preferences, setPreferences] = useState({
    filiere: '',
    level: '',
    opportunityType: 'STAGE',
    workMode: 'Hybrid',
    sectors: [],
    desiredMonthlySalary: 0,
  });
  const [selectedCompanyIds, setSelectedCompanyIds] = useState([]);

  const handleCvSelected = async (file) => {
    setCvFile(file);
    setAnalyzing(true);
    setAnalysisError('');
    setError('');

    try {
      // Toujours extraire le texte localement en premier : cela garantit que le
      // nom complet, le niveau et l'éducation sont disponibles même si le backend
      // renvoie une analyse partielle.
      const text = await extractCvText(file);
      const localData = analyzeText(text);
      let merged = localData;

      // Le backend peut enrichir l'analyse, mais il ne doit jamais écraser une
      // information locale fiable par une valeur vide ou un champ manquant.
      try {
        const formData = new FormData();
        formData.append('cv', file);
        const res = await axiosClient.post('/cv/preview-analyze', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const serverData = res.data?.data || res.data || {};
        merged = {
          ...localData,
          ...serverData,
          fullName: serverData.fullName || serverData.name || localData.fullName,
          firstName: serverData.firstName || localData.firstName,
          lastName: serverData.lastName || localData.lastName,
          education: serverData.education || localData.education,
          level: serverData.level || localData.level,
          filiere: serverData.filiere || serverData.fieldOfStudy || localData.filiere,
          skills: Array.isArray(serverData.skills) && serverData.skills.length ? serverData.skills : localData.skills,
          languages: Array.isArray(serverData.languages) && serverData.languages.length ? serverData.languages : localData.languages,
        };
      } catch (backendError) {
        console.info('Backend CV analysis unavailable/partial; using local extraction.', backendError?.response?.status || backendError?.message);
      }

      if (!merged.fullName && !merged.email && !merged.education && !merged.level) {
        throw new Error('No readable CV information was detected.');
      }

      setExtracted(merged);
      localStorage.setItem('talentrixLatestCVAnalysis', JSON.stringify(merged));
      setPreferences((prev) => ({
        ...prev,
        filiere: merged?.filiere || prev.filiere,
        level: merged?.level || prev.level,
      }));
      setAnalysisError('');
    } catch (error) {
      console.error('CV PDF/DOCX analysis error:', error);
      setExtracted(null);
      setAnalysisError("Impossible d'analyser ce CV. Vérifiez que le fichier est un PDF ou DOCX lisible, qu'il contient du texte sélectionnable et qu'il ne dépasse pas 5 Mo.");
    } finally {
      setAnalyzing(false);
    }
  };

  const goNext = () => setStep((s) => Math.min(4, s + 1));
  const goBack = () => setStep((s) => Math.max(1, s - 1));

  const finish = async (provider) => {
    setError('');
    setSubmitting(true);
    const linkedin = getLinkedInIdentity(linkedinUrl);
    const detectedName = extracted?.fullName?.trim() || linkedin.linkedinName?.trim();
    const [firstName, ...rest] = detectedName ? detectedName.split(' ') : ['Student'];
    const lastName = rest.join(' ') || 'Talentrix';
    const selectedCatalog = (() => { try { return JSON.parse(localStorage.getItem('talentrixCompanyRecommendations') || '[]'); } catch { return []; } })();
    const selectedCompanies = selectedCatalog.filter((company) => selectedCompanyIds.map(String).includes(String(company.id)));
    localStorage.setItem('talentrixSelectedOnboardingCompanies', JSON.stringify(selectedCompanies));
    localStorage.setItem('talentrixSelectedOnboardingCompanyIds', JSON.stringify(selectedCompanyIds));
    localStorage.setItem('talentrixSelectedOnboardingCompanyNames', JSON.stringify(selectedCompanies.map((company) => company.name)));
    const data = {
      role: 'STUDENT', school: preferences.school || '', schoolName: preferences.school || '', firstName, lastName,
      filiere: preferences.filiere, level: preferences.level, preferredOpportunityType: preferences.opportunityType,
      preferredWorkMode: preferences.workMode, preferredSectors: preferences.sectors.join(', '),
      companyIds: selectedCompanyIds.filter((id) => /^\d+$/.test(String(id))).join(','),
      linkedinUrl: linkedin.linkedinUrl || undefined, linkedinUsername: linkedin.linkedinUsername || undefined,
      linkedinImage: linkedin.linkedinImage || undefined,
    };
    window.location.href = oauthUrl(provider === 'Google' ? 'google' : 'linkedin', 'STUDENT', data);
  };

  if (submitting) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <LoadingScreen progress={progress} />
      </div>
    );
  }

  const canContinueStep2 = !!(preferences.filiere && preferences.level);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="text-center mb-8 animate-fadeInUp">
        <p className="text-xs font-semibold text-[#128a9c] tracking-wide uppercase mb-2">Onboarding Student</p>
        <h1 className="text-3xl font-bold text-gray-900">Build your AI profile</h1>
      </div>

      <StepIndicator current={step} />

      <div className="bg-white rounded-2xl border border-gray-100 p-8 max-w-2xl mx-auto shadow-sm">
        {step === 1 && (
          <>
            <OnboardingUploadCV file={cvFile} onFileSelected={handleCvSelected} extracted={extracted} analyzing={analyzing} analysisError={analysisError} linkedinUrl={linkedinUrl} onLinkedInChange={(value) => { setLinkedinUrl(value); }} />
          </>
        )}
        {step === 2 && <OnboardingPreferences preferences={preferences} setPreferences={setPreferences} autoDetected={!!(extracted?.filiere || extracted?.level)} />}
        {step === 3 && (
          <OnboardingCompanies
            preferences={preferences}
            selectedCompanyIds={selectedCompanyIds}
            setSelectedCompanyIds={setSelectedCompanyIds}
          />
        )}
        {step === 4 && (
          <SocialAuthStep
            title="Create your student account"
            subtitle="Accédez à vos recommandations IA en un clic."
            loading={submitting}
            error={error}
            onGoogle={() => finish('Google')}
            onLinkedIn={() => finish('LinkedIn')}
          />
        )}

        {error && step !== 4 && <p className="text-sm text-red-600 mt-4">{error}</p>}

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
              disabled={(step === 1 && (!cvFile || analyzing)) || (step === 2 && !canContinueStep2)}
              className="flex-1 bg-[#128a9c] text-white text-sm font-semibold py-3 rounded-lg hover:bg-[#0a1e24] hover-lift transition disabled:opacity-50"
            >
              Continue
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
