import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { useNotificationStore } from './store/notificationStore';
import { useSocket } from './hooks/useSocket';
import { useToast } from './hooks/useToast';
import { ToastContainer } from './components/ui/toast';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';

// Lazy-loaded pages
const HomePage = lazy(() => import('./pages/HomePage'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const SignupPage = lazy(() => import('./pages/auth/SignupPage'));
const FreelancerDashboard = lazy(() => import('./pages/dashboard/FreelancerDashboard'));
const ClientDashboard = lazy(() => import('./pages/dashboard/ClientDashboard'));
const AdminDashboard = lazy(() => import('./pages/dashboard/AdminDashboard'));

// Placeholder pages for sections with their own full implementations
const FreelancersPage = lazy(() => import('./pages/FreelancersPage'));
const GigsPage = lazy(() => import('./pages/GigsPage'));
const JobsPage = lazy(() => import('./pages/JobsPage'));
const ChatPage = lazy(() => import('./pages/ChatPage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));

const Loading = () => (
  <div className="flex items-center justify-center h-64">
    <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

// Layout wrapper for public pages with navbar/footer
const PublicLayout = ({ children }) => (
  <div className="flex flex-col min-h-screen">
    <Navbar />
    <main className="flex-1">{children}</main>
    <Footer />
  </div>
);

export default function App() {
  const { fetchMe, isAuthenticated } = useAuthStore();
  const { fetch: fetchNotifications } = useNotificationStore();
  const { toasts, toast, dismiss } = useToast();

  // Initialize app
  useEffect(() => { fetchMe(); }, []);
  useEffect(() => { if (isAuthenticated) fetchNotifications(); }, [isAuthenticated]);

  // Init socket
  useSocket();

  // Make toast available globally
  useEffect(() => { window.__toast = toast; }, [toast]);

  return (
    <>
      <Suspense fallback={<Loading />}>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/freelancers" element={<PublicLayout><FreelancersPage /></PublicLayout>} />
          <Route path="/gigs" element={<PublicLayout><GigsPage /></PublicLayout>} />
          <Route path="/jobs" element={<PublicLayout><JobsPage /></PublicLayout>} />

          {/* OAuth callback */}
          <Route path="/oauth/callback" element={<OAuthCallback />} />

          {/* Protected: Freelancer Dashboard */}
          <Route path="/dashboard/freelancer/*" element={
            <ProtectedRoute roles={['freelancer']}>
              <FreelancerDashboard />
            </ProtectedRoute>
          } />

          {/* Protected: Client Dashboard */}
          <Route path="/dashboard/client/*" element={
            <ProtectedRoute roles={['client']}>
              <ClientDashboard />
            </ProtectedRoute>
          } />

          {/* Protected: Admin */}
          <Route path="/admin/*" element={
            <ProtectedRoute roles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />

          {/* Protected: Chat */}
          <Route path="/chat" element={
            <ProtectedRoute>
              <ChatPage />
            </ProtectedRoute>
          } />

          {/* Protected: Notifications */}
          <Route path="/notifications" element={
            <ProtectedRoute>
              <NotificationsPage />
            </ProtectedRoute>
          } />

          {/* Catch all */}
          <Route path="*" element={
            <PublicLayout>
              <div className="flex flex-col items-center justify-center py-32 text-center">
                <h1 className="text-8xl font-bold gradient-text mb-4">404</h1>
                <p className="text-xl text-muted-foreground mb-8">Page not found</p>
                <a href="/" className="text-primary hover:underline">Go home</a>
              </div>
            </PublicLayout>
          } />
        </Routes>
      </Suspense>

      <ToastContainer toasts={toasts} dismiss={dismiss} />
    </>
  );
}

// OAuth callback handler
function OAuthCallback() {
  const { fetchMe } = useAuthStore();
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (token) {
      localStorage.setItem('ss_access_token', token);
      fetchMe().then(() => { window.location.href = '/'; });
    } else {
      window.location.href = '/login?error=oauth_failed';
    }
  }, []);
  return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-muted-foreground">Completing sign in...</p>
      </div>
    </div>
  );
}
