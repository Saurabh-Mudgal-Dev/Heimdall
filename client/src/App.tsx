import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { LoadingSpinner } from './components/ui/LoadingSpinner';
import { CornerBorder } from './components/ui/CornerBorder';
import { ROLE_LABELS } from './utils/constants';
import './index.css';

const AuthenticatedPreview = () => {
  const { user, isAuthenticated, loading, logout } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-vault-bg-primary flex items-center justify-center">
        <LoadingSpinner label="INITIALIZING VAULT" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-vault-bg-primary vault-grid-bg flex items-center justify-center p-6">
      <div className="scanline-overlay" />
      <CornerBorder
        className="w-full max-w-lg bg-vault-bg-secondary border border-vault-border rounded-lg shadow-[0_0_25px_rgba(0,255,136,0.06)]"
        bodyClassName="p-6 space-y-4 font-mono"
      >
        <div className="flex items-center justify-between border-b border-vault-border pb-3">
          <span className="text-sm uppercase tracking-[0.2em] text-vault-green">
            ◈ HEIMDALL // SESSION ACTIVE
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-vault-green-dark text-vault-green border border-vault-green-dim">
            LEVEL {user.clearanceLevel}
          </span>
        </div>
        <div className="space-y-1.5 text-xs">
          <p className="text-vault-text-secondary">
            OPERATOR: <span className="text-vault-text-primary">{user.name}</span>
          </p>
          <p className="text-vault-text-secondary">
            ROLE:{' '}
            <span className="text-vault-green uppercase">
              {ROLE_LABELS[user.role] || user.role}
            </span>
          </p>
          <p className="text-vault-text-secondary">
            EMAIL: <span className="text-vault-text-primary">{user.email}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          className="w-full py-2.5 px-4 rounded bg-vault-bg-tertiary border border-vault-border text-vault-text-primary hover:border-vault-danger hover:text-vault-danger text-xs uppercase tracking-widest transition-colors cursor-pointer"
        >
          TERMINATE SESSION
        </button>
      </CornerBorder>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<AuthenticatedPreview />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#0A0F0A',
              color: '#D0F0D0',
              border: '1px solid #1A2F1A',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '12px',
            },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
