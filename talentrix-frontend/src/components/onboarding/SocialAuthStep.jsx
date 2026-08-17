import { Shield, Loader2 } from 'lucide-react';

/**
 * Étape finale d'onboarding : connexion via Google ou LinkedIn.
 * Nonee saisie requise — toutes les infos ont déjà été collectées par sélection
 * dans les étapes précédentes. Le clic déclenche directement la création du compte.
 */
export default function SocialAuthStep({ title, subtitle, onGoogle, onLinkedIn, loading, error }) {
  return (
    <div className="text-center animate-fadeIn">
      <div className="h-16 w-16 rounded-full bg-[#e9f7f8] flex items-center justify-center mx-auto mb-4">
        <Shield size={24} className="text-[#128a9c]" />
      </div>
      <h3 className="font-semibold text-gray-900 text-lg mb-1">{title}</h3>
      <p className="text-sm text-gray-400 mb-8">{subtitle}</p>

      <div className="space-y-3 max-w-xs mx-auto">
        <button
          type="button"
          disabled={loading}
          onClick={onGoogle}
          className="w-full flex items-center justify-center gap-3 border border-gray-200 rounded-xl py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 hover-lift transition disabled:opacity-60"
        >
          {loading ? (
            <Loader2 size={18} className="animate-spin text-gray-400" />
          ) : (
            <span className="text-base font-bold" style={{ color: '#4285F4' }}>
              G
            </span>
          )}
          Continue with Google
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={onLinkedIn}
          className="w-full flex items-center justify-center gap-3 border border-gray-200 rounded-xl py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 hover-lift transition disabled:opacity-60"
        >
          {loading ? (
            <Loader2 size={18} className="animate-spin text-gray-400" />
          ) : (
            <span className="h-5 w-5 rounded bg-[#0A66C2] text-white text-xs font-bold flex items-center justify-center">in</span>
          )}
          Continue with LinkedIn
        </button>
      </div>

      {error && <p className="text-sm text-red-600 mt-4">{error}</p>}
    </div>
  );
}
