import { useAuth } from './contexts/AuthContext';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import ForgotPasswordPage from './components/ForgotPasswordPage';
import ResetPasswordPage from './components/ResetPasswordPage';
import VerifyEmailPage from './components/VerifyEmailPage';
import Dashboard from './components/Dashboard';
import ToastContainer from './components/ToastContainer';

function LoadingScreen() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--nodex-black)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{ textAlign: 'center' }}>
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" style={{ marginBottom: 16, opacity: 0.8, animation: 'spin 1.2s linear infinite' }}>
          <circle cx="24" cy="24" r="20" stroke="rgba(37,99,235,0.2)" strokeWidth="4" />
          <path d="M44 24 A20 20 0 0 1 24 44" stroke="#3b82f6" strokeWidth="4" strokeLinecap="round" />
        </svg>
        <p style={{ color: 'var(--nodex-muted)', fontSize: 14, margin: 0 }}>Loading Node.X…</p>
      </div>
    </div>
  );
}

function AppRouter() {
  const { currentPage, isLoading, isAuthenticated } = useAuth();

  if (isLoading) return <LoadingScreen />;

  // Protect dashboard
  if (currentPage === 'dashboard' && !isAuthenticated) return <LoginPage />;

  switch (currentPage) {
    case 'login':          return <LoginPage />;
    case 'register':       return <RegisterPage />;
    case 'forgot-password': return <ForgotPasswordPage />;
    case 'reset-password': return <ResetPasswordPage />;
    case 'verify-email':   return <VerifyEmailPage />;
    case 'dashboard':      return <Dashboard />;
    default:               return <LoginPage />;
  }
}

export default function App() {
  return (
    <>
      <AppRouter />
      <ToastContainer />
    </>
  );
}
