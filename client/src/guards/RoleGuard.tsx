import { Link, Outlet } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { CornerBorder } from '../components/ui/CornerBorder';
import { ROLE_LABELS } from '../utils/constants';

interface RoleGuardProps {
  roles: string[];
}

export const RoleGuard = ({ roles }: RoleGuardProps) => {
  const { user } = useAuth();

  if (!user || !roles.includes(user.role)) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <CornerBorder
          className="w-full max-w-md bg-vault-bg-secondary border border-red-900/60 rounded-lg"
          bodyClassName="p-6 space-y-4 font-mono"
        >
          <div className="flex items-center gap-2.5 text-vault-danger border-b border-vault-border pb-3">
            <ShieldAlert className="w-5 h-5" />
            <h2 className="text-sm uppercase tracking-[0.2em]">ACCESS DENIED // 403</h2>
          </div>
          <p className="text-xs text-vault-text-secondary leading-relaxed">
            &gt; CLEARANCE INSUFFICIENT FOR THIS MODULE.
          </p>
          <p className="text-xs text-vault-text-dim">
            CURRENT ROLE: {user ? ROLE_LABELS[user.role] || user.role : 'UNKNOWN'}
          </p>
          <Link
            to="/"
            className="inline-block px-4 py-2 rounded border border-vault-green text-vault-green text-xs uppercase tracking-widest hover:bg-vault-green/10 transition-colors"
          >
            RETURN TO OPERATIONS
          </Link>
        </CornerBorder>
      </div>
    );
  }

  return <Outlet />;
};
