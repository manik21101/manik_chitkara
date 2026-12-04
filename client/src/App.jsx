import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuthLoader } from './hooks/useAuthLoader';
import Navbar from './components/layout/Navbar';
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute from './components/layout/ProtectedRoute';

import HomePage from './pages/public/HomePage';
import JobsBrowsePage from './pages/public/JobsBrowsePage';
import JobDetailPage from './pages/public/JobDetailPage';
import CompanyDetailPage from './pages/public/CompanyDetailPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import ForgotPasswordPage from './pages/public/ForgotPasswordPage';
import ResetPasswordPage from './pages/public/ResetPasswordPage';

import AccountSettingsPage from './pages/shared/AccountSettingsPage';
import NotificationsPage from './pages/shared/NotificationsPage';

import CandidateOverviewPage from './pages/candidate/CandidateOverviewPage';
import CandidateProfilePage from './pages/candidate/CandidateProfilePage';
import CandidateSavedJobsPage from './pages/candidate/CandidateSavedJobsPage';
import CandidateApplicationsPage from './pages/candidate/CandidateApplicationsPage';
import CandidateInterviewsPage from './pages/candidate/CandidateInterviewsPage';

import RecruiterOverviewPage from './pages/recruiter/RecruiterOverviewPage';
import RecruiterCompanyPage from './pages/recruiter/RecruiterCompanyPage';
import RecruiterJobsPage from './pages/recruiter/RecruiterJobsPage';
import RecruiterApplicantsPage from './pages/recruiter/RecruiterApplicantsPage';
import RecruiterInterviewsPage from './pages/recruiter/RecruiterInterviewsPage';
import RecruiterActivityPage from './pages/recruiter/RecruiterActivityPage';

import AdminOverviewPage from './pages/admin/AdminOverviewPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminCompaniesPage from './pages/admin/AdminCompaniesPage';
import AdminJobsPage from './pages/admin/AdminJobsPage';
import AdminReportsLogsPage from './pages/admin/AdminReportsLogsPage';

const AppRoutes = () => {
  const location = useLocation();
  useAuthLoader();

  const segments = location.pathname.split('/').filter(Boolean);
  let pageClass = 'page-home';
  if (segments[0] === 'candidate' || segments[0] === 'recruiter' || segments[0] === 'admin') {
    pageClass = `page-${segments[0]} page-${segments[0]}-${segments[1] || 'overview'}`;
  } else if (segments[0] === 'jobs') {
    pageClass = segments[1] ? 'page-job-detail' : 'page-jobs';
  } else if (segments[0] === 'companies') {
    pageClass = 'page-company-detail';
  } else if (['login', 'register', 'forgot-password', 'reset-password'].includes(segments[0])) {
    pageClass = `page-auth page-${segments[0]}`;
  } else if (segments[0] === 'notifications') {
    pageClass = 'page-shared page-notifications';
  } else if (segments[0] === 'settings') {
    pageClass = 'page-shared page-settings';
  }

  return (
    <div className="app-shell">
      <Navbar />
      <div className={`app-content ${pageClass}`}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/jobs" element={<JobsBrowsePage />} />
          <Route path="/jobs/:id" element={<JobDetailPage />} />
          <Route path="/companies/:id" element={<CompanyDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

          {/* Candidate Protected Nested Routes */}
          <Route element={<ProtectedRoute allowedRoles={['candidate']} />}>
            <Route path="/candidate" element={<DashboardLayout />}>
              <Route index element={<Navigate to="overview" replace />} />
              <Route path="overview" element={<CandidateOverviewPage />} />
              <Route path="profile" element={<CandidateProfilePage />} />
              <Route path="saved-jobs" element={<CandidateSavedJobsPage />} />
              <Route path="applications" element={<CandidateApplicationsPage />} />
              <Route path="interviews" element={<CandidateInterviewsPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="settings" element={<AccountSettingsPage />} />
            </Route>
          </Route>

          {/* Recruiter Protected Nested Routes */}
          <Route element={<ProtectedRoute allowedRoles={['recruiter']} />}>
            <Route path="/recruiter" element={<DashboardLayout />}>
              <Route index element={<Navigate to="overview" replace />} />
              <Route path="overview" element={<RecruiterOverviewPage />} />
              <Route path="company" element={<RecruiterCompanyPage />} />
              <Route path="jobs" element={<RecruiterJobsPage />} />
              <Route path="applicants" element={<RecruiterApplicantsPage />} />
              <Route path="interviews" element={<RecruiterInterviewsPage />} />
              <Route path="activity" element={<RecruiterActivityPage />} />
              <Route path="settings" element={<AccountSettingsPage />} />
            </Route>
          </Route>

          {/* Admin Protected Nested Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<DashboardLayout />}>
              <Route index element={<Navigate to="overview" replace />} />
              <Route path="overview" element={<AdminOverviewPage />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="companies" element={<AdminCompaniesPage />} />
              <Route path="jobs" element={<AdminJobsPage />} />
              <Route path="reports" element={<AdminReportsLogsPage />} />
              <Route path="settings" element={<AccountSettingsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
};

const App = () => (
  <BrowserRouter>
    <AppRoutes />
  </BrowserRouter>
);

export default App;
