import { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { SocketProvider } from './context/SocketContext.jsx';
import ProtectedRoute from './components/auth/ProtectedRoute.jsx';

import PublicLayout from './components/layout/PublicLayout.jsx';
import AuthenticatedLayout from './components/layout/AuthenticatedLayout.jsx';
import HomePage from './pages/public/HomePage.jsx';

// Public Marketing & Discovery Pages (code-split)
const AboutPage = lazy(() => import('./pages/public/AboutPage.jsx'));
const SpecializationsPage = lazy(() => import('./pages/public/SpecializationsPage.jsx'));
const ClinicsPage = lazy(() => import('./pages/public/ClinicsPage.jsx'));
const ClinicDetailPage = lazy(() => import('./pages/public/ClinicDetailPage.jsx'));
const DoctorsPage = lazy(() => import('./pages/public/DoctorsPage.jsx'));
const DoctorProfilePage = lazy(() => import('./pages/public/DoctorProfilePage.jsx'));
const DoctorApplyPage = lazy(() => import('./pages/public/DoctorApplyPage.jsx'));
const BlogPage = lazy(() => import('./pages/public/BlogPage.jsx'));
const BlogDetailPage = lazy(() => import('./pages/public/BlogDetailPage.jsx'));
const ContactPage = lazy(() => import('./pages/public/ContactPage.jsx'));
const PrivacyPage = lazy(() => import('./pages/public/PrivacyPage.jsx'));
const TermsPage = lazy(() => import('./pages/public/TermsPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/public/NotFoundPage.jsx'));

// Auth Pages (code-split)
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage.jsx'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage.jsx'));
const VerifyEmailPage = lazy(() => import('./pages/auth/VerifyEmailPage.jsx'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage.jsx'));
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage.jsx'));

// Patient Portal Pages (code-split)
const DashboardPage = lazy(() => import('./pages/patient/DashboardPage.jsx'));
const BookingFlowPage = lazy(() => import('./pages/patient/BookingFlowPage.jsx'));
const AppointmentDetailPage = lazy(() => import('./pages/patient/AppointmentDetailPage.jsx'));
const WaitlistPage = lazy(() => import('./pages/patient/WaitlistPage.jsx'));
const DependentsPage = lazy(() => import('./pages/patient/DependentsPage.jsx'));
const ReviewsPage = lazy(() => import('./pages/patient/ReviewsPage.jsx'));
const NotificationsPage = lazy(() => import('./pages/patient/NotificationsPage.jsx'));
const ProfilePage = lazy(() => import('./pages/patient/ProfilePage.jsx'));
const PrivacyDataPage = lazy(() => import('./pages/patient/PrivacyDataPage.jsx'));

function RouteLoader() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-neutral-text-secondary">
        <div className="w-7 h-7 border-2 border-brand-primary border-t-transparent rounded-full animate-spin" />
        <span className="text-xs">Loading view...</span>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Suspense fallback={<RouteLoader />}>
          <Routes>
            {/* Public Marketing & Discovery Routes with PublicLayout */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/specializations" element={<SpecializationsPage />} />
              <Route path="/clinics" element={<ClinicsPage />} />
              <Route path="/clinics/:id" element={<ClinicDetailPage />} />
              <Route path="/doctors" element={<DoctorsPage />} />
              <Route path="/doctors/:id" element={<DoctorProfilePage />} />
              <Route path="/doctors/apply" element={<DoctorApplyPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<BlogDetailPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />

              {/* Auth Routes */}
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
            </Route>

            {/* Authenticated Patient Portal Routes */}
            <Route
              element={
                <ProtectedRoute>
                  <AuthenticatedLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/book" element={<BookingFlowPage />} />
              <Route path="/appointments/:id" element={<AppointmentDetailPage />} />
              <Route path="/waitlist" element={<WaitlistPage />} />
              <Route path="/dependents" element={<DependentsPage />} />
              <Route path="/reviews" element={<ReviewsPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/privacy-data" element={<PrivacyDataPage />} />
            </Route>

            {/* Catch-all 404 Route */}
            <Route
              path="*"
              element={
                <PublicLayout>
                  <NotFoundPage />
                </PublicLayout>
              }
            />
          </Routes>
        </Suspense>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
