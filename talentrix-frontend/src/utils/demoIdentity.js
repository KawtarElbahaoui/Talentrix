/**
 * Simule la récupération d'identité via Google/LinkedIn (OAuth réel non branché
 * dans cet environnement : nécessiterait un vrai projet Google Cloud Console /
 * LinkedIn Developer Portal avec identifiants client). En attendant, on génère
 * une identité unique à partir des infos déjà collectées par sélection dans
 * l'onboarding, pour que l'utilisateur n'ait STRICTEMENT rien à taper à cette étape.
 */
export function generateDemoIdentity(seed = 'user') {
  const slug = seed
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.|\.$/g, '') || 'user';
  const suffix = Math.random().toString(36).slice(2, 8);
  const email = `${slug}.${suffix}@talentrix-connect.ma`;
  const password = `${Math.random().toString(36).slice(2)}${Date.now().toString(36)}Aa1!`;
  return { email, password };
}
