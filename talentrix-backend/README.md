# Talentrix — Backend + Auth + IA + Upload CV (fondations)

Ce package contient les **fondations complètes et fonctionnelles** de Talentrix :
authentification (JWT + refresh + rôles), base de données MySQL (Prisma), upload de CV,
analyse IA du CV (Claude API), matching IA candidat ↔ offre, notifications temps réel (Socket.IO),
et le client API React prêt à brancher sur ton frontend Vite existant.

## 1. Installer les dépendances

```bash
cd talentrix-backend
npm install
```

## 2. Configurer la base de données MySQL

1. Crée une base MySQL (ex: via XAMPP, WampServer, ou MySQL en local) :
```sql
CREATE DATABASE talentrix;
```

2. Copie `.env.example` en `.env` et renseigne :
```bash
cp .env.example .env
```
- `DATABASE_URL` → tes identifiants MySQL réels
- `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` → deux chaînes aléatoires longues (ex: générées avec `openssl rand -hex 32`)
- `ANTHROPIC_API_KEY` → ta clé API Claude (console.anthropic.com) pour que l'analyse CV fonctionne réellement

## 3. Créer les tables (migration Prisma)

```bash
npm run prisma:generate
npm run prisma:migrate
```

Ceci crée automatiquement toutes les tables : users, students, companies, schools,
cvs, offers, applications, interviews, notifications.

## 4. (Optionnel) Peupler avec des données de démo

```bash
npm run seed
```
Crée 3 comptes prêts à l'emploi (mot de passe `Password123!`) :
- `etudiant@talentrix.demo`
- `entreprise@talentrix.demo`
- `ensa@talentrix.demo`

## 5. Lancer le serveur

```bash
npm run dev
```
→ API disponible sur `http://localhost:5000/api`
→ Test rapide : `http://localhost:5000/api/health`

## 6. Lancer le frontend React (Vite)

Le dossier `talentrix-frontend` est un projet Vite autonome, prêt à l'emploi.

```bash
cd talentrix-frontend
npm install
cp .env.example .env
npm run dev
```
→ Application disponible sur `http://localhost:5173`

`App.jsx` câble déjà toutes les routes (Login, Register, onboarding Étudiant/École,
Espace Entreprise, Espace Étudiant, Espace École) avec `AuthProvider` et
`NotificationProvider`. Rien à modifier pour démarrer.

Les pages `Login.jsx`, `Register.jsx` et `CVUpload.jsx` fournies sont prêtes à l'emploi
(stylées en Tailwind, cohérentes avec ton design system existant) — tu peux les copier
directement ou t'en inspirer pour tes pages actuelles.

## 7. Espace Entreprise (nouveau)

Aucune installation supplémentaire nécessaire (déjà dans `package.json`).

Fichiers ajoutés (fidèles à tes maquettes `les_pages.docx`) :

| Fichier | Rôle |
|---|---|
| `layouts/CompanyLayout.jsx` | Sidebar + topbar (recherche, notifications, avatar) |
| `pages/company/CompanyDashboard.jsx` | Tableau de bord (stats + top candidats) |
| `pages/company/CompanyOffers.jsx` | Liste des offres publiées |
| `pages/company/NewOffer.jsx` | Formulaire de création d'offre |
| `pages/company/RecommendedCandidates.jsx` | Candidats recommandés par l'IA (grille) |
| `pages/company/CandidateProfile.jsx` | Profil détaillé + explication du matching IA |
| `components/ScheduleInterviewModal.jsx` | Modal de planification (Online/Présentiel) |
| `pages/company/CompanyInterviews.jsx` | Liste des entretiens planifiés |
| `pages/company/CompanyAnalytics.jsx` | Graphiques (Recharts) : candidatures, score, compétences |
| `pages/company/CompanySettings.jsx` | Paramètres entreprise + changement de mot de passe |
| `App.jsx` | Toutes les routes déjà câblées avec protection par rôle |

`App.jsx` est déjà à jour et fonctionnel, rien à copier.

**Logique métier respectée** (comme sur tes maquettes) :
- Le champ "Lien de réunion" disparaît automatiquement quand on choisit "Présentiel" (remplacé par "Lieu")
- "Candidats Recommandés" affiche uniquement les candidatures encore en attente, triées par score IA décroissant
- "Refuser" un candidat le retire de la liste et notifie l'étudiant en temps réel

## 8. Espace Étudiant (nouveau)

Aucune dépendance supplémentaire nécessaire (déjà installées avec l'Espace Entreprise).

| Fichier | Rôle |
|---|---|
| `pages/onboarding/StudentOnboarding.jsx` | Wizard 4 étapes (conteneur) |
| `pages/onboarding/OnboardingUploadCV.jsx` | Étape 1 : upload + aperçu extraction IA |
| `pages/onboarding/OnboardingPreferences.jsx` | Étape 2 : type d'opportunité, mode, secteurs |
| `pages/onboarding/OnboardingCompanies.jsx` | Étape 3 : entreprises suggérées (secteurs) |
| `pages/onboarding/OnboardingAuth.jsx` | Étape 4 : création du compte |
| `layouts/StudentLayout.jsx` | Sidebar + topbar étudiant |
| `pages/student/StudentDashboard.jsx` | Tableau de bord (stats + top recommandations) |
| `pages/student/RecommendedOffers.jsx` | Recommandations IA (grille, favoris) |
| `pages/student/OfferDetail.jsx` | Détail d'une offre + modal "Postuler" |
| `pages/student/MyApplications.jsx` | Mes Candidatures (statuts, entretien, refus) |
| `pages/student/AssistantAI.jsx` | Assistant IA Carrière (chat + actions rapides) |
| `pages/student/CVAnalysis.jsx` | Score CV, points forts/à améliorer, compétences manquantes |
| `pages/student/StudentProfile.jsx` | Profil (compétences/langues extraites du CV) |
| `pages/student/StudentSettings.jsx` | Paramètres + suppression de compte |

La route `/onboarding/student` (inscription complète) est déjà câblée vers `StudentOnboarding.jsx` dans `App.jsx`.

**Points clés de l'implémentation :**
- L'onboarding crée le compte **à la toute dernière étape** (comme sur ta maquette) : le CV est analysé "à chaud" via une route publique (`/api/cv/preview-analyze`, non persistée) dès l'étape 1, puis tout (compte + CV définitif + préférences + entreprises suivies) est envoyé en une seule requête à la fin (`/api/auth/register/student-onboarding`).
- Les recommandations IA (`/api/offers/recommended`) comparent le CV actif de l'étudiant à chaque offre publiée non encore postulée, en temps réel via l'API Claude.
- "Préparer avec l'IA" (page Candidatures) renvoie directement vers l'Assistant avec l'action "Préparer un entretien" pré-lancée.

## 9. Espace École (nouveau)

Aucune dépendance supplémentaire nécessaire.

| Fichier | Rôle |
|---|---|
| `pages/onboarding/SchoolOnboarding.jsx` | Wizard 4 étapes (conteneur) |
| `pages/onboarding/OnboardingSchoolInfo.jsx` | Étape 1 : nom, type d'institution, ville, site web |
| `pages/onboarding/OnboardingSchoolDepartments.jsx` | Étape 2 : sélection des départements |
| `pages/onboarding/OnboardingSchoolPartners.jsx` | Étape 3 : entreprises partenaires recommandées |
| `pages/onboarding/OnboardingSchoolAuth.jsx` | Étape 4 : création du compte (email/mot de passe ; boutons Google/Microsoft en placeholder) |
| `layouts/SchoolLayout.jsx` | Sidebar + topbar université |
| `pages/school/SchoolDashboard.jsx` | Vue d'Ensemble (stats + résumé par département) |
| `pages/school/SchoolDepartments.jsx` | Suivi détaillé par département |
| `pages/school/SchoolStudentsSearching.jsx` | Étudiants Sans Stage (recherche/filtre) |
| `pages/school/SchoolStudentsInInternship.jsx` | Étudiants En Stage (progression calculée sur dates réelles) |
| `pages/school/SchoolPartners.jsx` | Entreprises Partenaires (offres/acceptés/taux succès) |
| `pages/school/SchoolAnalytics.jsx` | 4 graphiques Recharts (placement, évolution, secteurs, partenaires actifs) |

**Points clés de l'implémentation :**
- Comme pour l'onboarding étudiant, le compte université est créé **à la dernière étape** en une seule requête (`/api/auth/register/school-onboarding`), avec départements et partenariats sélectionnés envoyés en même temps.
- Les boutons "Continuer avec Google/Microsoft" sont volontairement désactivés (`disabled`, "Bientôt disponible") — une vraie intégration OAuth demanderait des identifiants Google/Microsoft que je ne peux pas générer ici. Le formulaire email/mot de passe en dessous est pleinement fonctionnel.
- Le statut d'un étudiant (Placé / En Cours / En Recherche) est calculé automatiquement à partir de ses candidatures — aucune saisie manuelle nécessaire.
- Le suivi "En Stage" (superviseur, dates, % complété) se remplit automatiquement dès qu'une entreprise accepte une candidature avec ces informations (à ajouter côté formulaire `updateApplicationStatus` de l'Espace Entreprise si tu veux les saisir depuis là).

## Ce qui est fonctionnel dès maintenant

| Fonctionnalité | Statut |
|---|---|
| Inscription / Connexion (3 rôles) | ✅ Fonctionnel (JWT + refresh token en cookie httpOnly) |
| Upload CV (PDF/DOC/DOCX, 5 Mo max) | ✅ Fonctionnel (Multer) |
| Analyse IA du CV (compétences, score, résumé) | ✅ Fonctionnel (Claude API réelle) |
| Matching IA candidat ↔ offre | ✅ Fonctionnel (score + raisons via Claude API) |
| Notifications temps réel | ✅ Fonctionnel (Socket.IO) |
| Publication / consultation d'offres | ✅ Fonctionnel |
| Candidature + suivi de statut | ✅ Fonctionnel |
| Communication Front ↔ Back | ✅ Fonctionnel (Axios + refresh auto + Socket.IO) |
| **Espace Entreprise complet** (dashboard, offres, candidats IA, entretiens, analytics, paramètres) | ✅ Fonctionnel |
| **Espace Étudiant complet** (onboarding IA, dashboard, recommandations, candidatures, assistant IA, analyse CV, profil) | ✅ Fonctionnel |
| **Espace École complet** (onboarding, dashboard, départements, suivi étudiants, partenaires, analytics) | ✅ Fonctionnel |

## Prochaines étapes suggérées (pour compléter "tout le site")

- Dashboards détaillés par rôle (analytics, graphiques Recharts)
- Gestion des entretiens (planification, visio)
- Espace École (départements, suivi étudiants sans/en stage)
- Emails transactionnels (confirmation de compte, relances)

Dis-moi quand tu veux qu'on attaque l'un de ces blocs, je fais pareil : du code réel,
prêt à copier-coller, connecté à cette même base.
