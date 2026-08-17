import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { LanguageProvider } from './context/LanguageContext';

import Login from './pages/Login';
import OAuthCallback from './pages/OAuthCallback';
import LandingPage from './pages/landing/LandingPage';

import AcademicSelect from './pages/onboarding/AcademicSelect';
import CompanyOnboarding from './pages/onboarding/CompanyOnboarding';
import PrivacyPolicy from './pages/legal/PrivacyPolicy';
import CookiesPolicy from './pages/legal/CookiesPolicy';
import TermsOfUse from './pages/legal/TermsOfUse';

import CompanyLayout from './layouts/CompanyLayout';
import CompanyDashboard from './pages/company/CompanyDashboard';
import CompanyOffers from './pages/company/CompanyOffers';
import NewOffer from './pages/company/NewOffer';
import RecommendedCandidates from './pages/company/RecommendedCandidates';
import CandidateProfile from './pages/company/CandidateProfile';
import CompanyInterviews from './pages/company/CompanyInterviews';
import CompanyAnalytics from './pages/company/CompanyAnalytics';
import CompanySettings from './pages/company/CompanySettings';

import StudentOnboarding from './pages/onboarding/StudentOnboarding';
import StudentLayout from './layouts/StudentLayout';
import StudentDashboard from './pages/student/StudentDashboard';
import RecommendedOffers from './pages/student/RecommendedOffers';
import OfferDetail from './pages/student/OfferDetail';
import MyApplications from './pages/student/MyApplications';
import AssistantAI from './pages/student/AssistantAI';
import CVAnalysis from './pages/student/CVAnalysis';
import StudentProfile from './pages/student/StudentProfile';
import StudentSettings from './pages/student/StudentSettings';

import SchoolOnboarding from './pages/onboarding/SchoolOnboarding';
import SchoolLayout from './layouts/SchoolLayout';
import SchoolDashboard from './pages/school/SchoolDashboard';
import SchoolDepartments from './pages/school/SchoolDepartments';
import SchoolStudentsSearching from './pages/school/SchoolStudentsSearching';
import SchoolStudentProfile from './pages/school/SchoolStudentProfile';
import SchoolStudentsInInternship from './pages/school/SchoolStudentsInInternship';
import SchoolPartners from './pages/school/SchoolPartners';
import SchoolAnalytics from './pages/school/SchoolAnalytics';
import SchoolProfile from './pages/school/SchoolProfile';
import SchoolSettings from './pages/school/SchoolSettings';
import CompanyProfile from './pages/company/CompanyProfile';
import Notifications from './pages/Notifications';

// --- Garde-fous par rôle ---
function RequireCompany({ children }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'COMPANY') return <Navigate to="/" replace />;
  return children;
}

function RequireStudent({ children }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'STUDENT') return <Navigate to="/" replace />;
  return children;
}

function RequireSchool({ children }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'SCHOOL') return <Navigate to="/" replace />;
  return children;
}

// "/" affiche la landing page publique ; si l'utilisateur est déjà connecté,
// on le redirige directement vers son espace au lieu de lui remontrer l'accueil.
function RootRedirect() {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;
  if (!user) return <LandingPage />;
  if (user.role === 'STUDENT') return <Navigate to="/student/dashboard" replace />;
  if (user.role === 'COMPANY') return <Navigate to="/company/dashboard" replace />;
  if (user.role === 'SCHOOL') return <Navigate to="/school/dashboard" replace />;
  return <LandingPage />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <LanguageProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/oauth/callback" element={<OAuthCallback />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/cookies" element={<CookiesPolicy />} />
            <Route path="/terms" element={<TermsOfUse />} />
            <Route path="/onboarding/academic" element={<AcademicSelect />} />
            <Route path="/onboarding/company" element={<CompanyOnboarding />} />
            <Route path="/onboarding/student" element={<StudentOnboarding />} />
            <Route path="/onboarding/school" element={<SchoolOnboarding />} />

            {/* --- Espace School --- */}
            <Route
              path="/school"
              element={
                <RequireSchool>
                  <SchoolLayout />
                </RequireSchool>
              }
            >
              <Route path="dashboard" element={<SchoolDashboard />} />
              <Route path="departments" element={<SchoolDepartments />} />
              <Route path="students-searching" element={<SchoolStudentsSearching />} />
              <Route path="students-searching/:id" element={<SchoolStudentProfile />} />
              <Route path="students-internship" element={<SchoolStudentsInInternship />} />
              <Route path="partners" element={<SchoolPartners />} />
              <Route path="analytics" element={<SchoolAnalytics />} />
              <Route path="profile" element={<SchoolProfile />} />
              <Route path="settings" element={<SchoolSettings />} />
              <Route path="notifications" element={<Notifications />} />
              <Route index element={<Navigate to="dashboard" replace />} />
            </Route>

            {/* --- Espace Student --- */}
            <Route
              path="/student"
              element={
                <RequireStudent>
                  <StudentLayout />
                </RequireStudent>
              }
            >
              <Route path="dashboard" element={<StudentDashboard />} />
              <Route path="recommendations" element={<RecommendedOffers />} />
              <Route path="offers/:id" element={<OfferDetail />} />
              <Route path="applications" element={<MyApplications />} />
              <Route path="assistant" element={<AssistantAI />} />
              <Route path="cv-analysis" element={<CVAnalysis />} />
              <Route path="profile" element={<StudentProfile />} />
              <Route path="settings" element={<StudentSettings />} />
              <Route path="notifications" element={<Notifications />} />
              <Route index element={<Navigate to="dashboard" replace />} />
            </Route>

            {/* --- Espace Company --- */}
            <Route
              path="/company"
              element={
                <RequireCompany>
                  <CompanyLayout />
                </RequireCompany>
              }
            >
              <Route path="dashboard" element={<CompanyDashboard />} />
              <Route path="offers" element={<CompanyOffers />} />
              <Route path="offers/new" element={<NewOffer />} />
              <Route path="candidates" element={<RecommendedCandidates />} />
              <Route path="candidates/:id" element={<CandidateProfile />} />
              <Route path="interviews" element={<CompanyInterviews />} />
              <Route path="analytics" element={<CompanyAnalytics />} />
              <Route path="profile" element={<CompanyProfile />} />
              <Route path="settings" element={<CompanySettings />} />
              <Route path="notifications" element={<Notifications />} />
              <Route index element={<Navigate to="dashboard" replace />} />
            </Route>

            <Route path="/" element={<RootRedirect />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </LanguageProvider>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
