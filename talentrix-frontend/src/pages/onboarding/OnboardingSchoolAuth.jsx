import { Shield } from 'lucide-react';

export default function OnboardingSchoolAuth({ form, setForm, error }) {
  return (
    <div className="text-center">
      <div className="h-16 w-16 rounded-full bg-sky-100 flex items-center justify-center mx-auto mb-4">
        <Shield size={24} className="text-teal-600" />
      </div>
      <h3 className="font-semibold text-gray-900 text-lg mb-1">Créez votre compte université</h3>
      <p className="text-sm text-gray-400 mb-6">Accédez au tableau de bord et gérez le suivi de vos étudiants.</p>

      <div className="space-y-3 mb-6">
        <button
          type="button"
          disabled
          title="Bientôt disponible"
          className="w-full flex items-center justify-center gap-2 border border-gray-200 rounded-lg py-2.5 text-sm font-medium text-gray-400 cursor-not-allowed"
        >
          <span className="text-red-400 font-bold text-base">G</span> Continuer avec Google
        </button>
        <button
          type="button"
          disabled
          title="Bientôt disponible"
          className="w-full flex items-center justify-center gap-2 border border-gray-200 rounded-lg py-2.5 text-sm font-medium text-gray-400 cursor-not-allowed"
        >
          <span className="text-blue-500 font-bold">⊞</span> Continuer avec Microsoft
        </button>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 h-px bg-gray-100" />
        <span className="text-xs text-gray-400">ou avec un email</span>
        <div className="flex-1 h-px bg-gray-100" />
      </div>

      <div className="space-y-3 text-left">
        <input
          type="email"
          required
          placeholder="Email de l'université"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
        <input
          type="password"
          required
          minLength={8}
          placeholder="Mot de passe (min. 8 caractères)"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
      </div>

      {error && <p className="text-sm text-red-600 mt-3">{error}</p>}
    </div>
  );
}
