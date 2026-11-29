import { useAuth } from '../hooks/useAuth';
import { ROLES } from '../utils/constants';
import { AdminDashboard } from '../components/dashboard/AdminDashboard';
import { InvestigatorDashboard } from '../components/dashboard/InvestigatorDashboard';
import { ProsecutorDashboard } from '../components/dashboard/ProsecutorDashboard';
import { AnalystDashboard } from '../components/dashboard/AnalystDashboard';

export const DashboardPage = () => {
  const { user } = useAuth();

  switch (user?.role) {
    case ROLES.SUPER_ADMIN:
      return <AdminDashboard />;
    case ROLES.INVESTIGATOR:
      return <InvestigatorDashboard />;
    case ROLES.PROSECUTOR:
      return <ProsecutorDashboard />;
    case ROLES.FORENSIC_ANALYST:
      return <AnalystDashboard />;
    default:
      return (
        <div className="p-6 font-mono text-xs text-vault-danger">
          &gt; ERROR: UNKNOWN ROLE CLEARANCE
        </div>
      );
  }
};
