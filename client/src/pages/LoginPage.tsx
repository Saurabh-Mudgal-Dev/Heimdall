import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { LoginTerminal } from '../components/auth/LoginTerminal';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

export const LoginPage = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-vault-bg-primary flex items-center justify-center">
        <LoadingSpinner label="VERIFYING SESSION" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <LoginTerminal />;
};
