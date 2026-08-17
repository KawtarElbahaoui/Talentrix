import { useNavigate, Link } from 'react-router-dom';
import { GraduationCap, Building2, School } from 'lucide-react';

const ROLES = [
  { value: 'STUDENT', label: 'Étudiant', desc: 'Trouvez des stages, PFE et emplois adaptés à votre profil.', icon: GraduationCap, path: '/onboarding/student' },
  { value: 'COMPANY', label: 'Entreprise', desc: 'Publiez des offres et recrutez avec le matching IA.', icon: Building2, path: '/register/company' },
  { value: 'SCHOOL', label: 'Université', desc: 'Suivez le parcours carrière de vos étudiants.', icon: School, path: '/onboarding/school' },
];

export default function Register() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-10">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold text-gray-900 mb-1">Rejoindre Talentrix</h1>
          <p className="text-sm text-gray-500">Choisissez votre profil pour commencer.</p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {ROLES.map(({ value, label, desc, icon: Icon, path }) => (
            <button
              key={value}
              onClick={() => navigate(path)}
              className="bg-white rounded-2xl border border-gray-100 p-6 text-left hover:border-teal-300 hover:shadow-sm transition"
            >
              <div className="h-11 w-11 rounded-xl bg-teal-50 flex items-center justify-center mb-4">
                <Icon size={20} className="text-teal-600" />
              </div>
              <p className="font-semibold text-gray-900 mb-1">{label}</p>
              <p className="text-xs text-gray-400">{desc}</p>
            </button>
          ))}
        </div>

        <p className="text-sm text-gray-500 mt-8 text-center">
          Vous avez déjà un compte ?{' '}
          <Link to="/login" className="text-teal-600 font-medium hover:underline">
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
