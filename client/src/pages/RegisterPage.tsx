import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { RegisterForm } from '../components/auth/RegisterForm';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

export const RegisterPage = () => {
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

  return <RegisterForm />;
};
