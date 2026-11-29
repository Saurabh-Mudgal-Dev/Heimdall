import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { ProtectedRoute } from './guards/ProtectedRoute';
import { RoleGuard } from './guards/RoleGuard';
import { AppShell } from './components/layout/AppShell';
import { Panel } from './components/ui/Panel';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { CasesPage } from './pages/CasesPage';
import { CaseDetailPage } from './pages/CaseDetailPage';
import { EvidencePage } from './pages/EvidencePage';
import { EvidenceDetailPage } from './pages/EvidenceDetailPage';
import { ChainOfCustodyPage } from './pages/ChainOfCustodyPage';
import { ForensicReportsPage } from './pages/ForensicReportsPage';
import { WarrantsPage } from './pages/WarrantsPage';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { AdminDepartmentsPage } from './pages/AdminDepartmentsPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ROLES } from './utils/constants';
import './index.css';

const ModulePlaceholder = ({ title, subtitle }: { title: string; subtitle: string }) => (
  <div className="p-6 max-w-4xl mx-auto">
    <Panel title={title}>
      <div className="font-mono space-y-2 py-4">
        <p className="text-xs text-vault-green uppercase tracking-widest">
          &gt; MODULE ONLINE // {subtitle}
        </p>
        <p className="text-xs text-vault-text-secondary">
          Awaiting feature module integration in subsequent build commits.
        </p>
      </div>
    </Panel>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<AppShell />}>
                <Route path="/" element={<DashboardPage />} />

                <Route path="/cases" element={<CasesPage />} />
                <Route path="/cases/:id" element={<CaseDetailPage />} />

                <Route path="/evidence" element={<EvidencePage />} />
                <Route path="/evidence/:id" element={<EvidenceDetailPage />} />
                <Route path="/analysis" element={<EvidencePage initialStatus="under_review" />} />

                <Route path="/custody" element={<ChainOfCustodyPage />} />
                <Route path="/custody/:evidenceId" element={<ChainOfCustodyPage />} />

                <Route
                  path="/chat"
                  element={<ModulePlaceholder title="Encrypted Comms" subtitle="INTER-DEPT CHAT" />}
                />
                <Route
                  path="/chat/:room"
                  element={<ModulePlaceholder title="Encrypted Comms" subtitle="SECURE CHANNEL" />}
                />

                <Route
                  element={
                    <RoleGuard
                      roles={[ROLES.FORENSIC_ANALYST, ROLES.PROSECUTOR, ROLES.SUPER_ADMIN]}
                    />
                  }
                >
                  <Route path="/reports" element={<ForensicReportsPage />} />
                </Route>

                <Route
                  element={
                    <RoleGuard
                      roles={[ROLES.INVESTIGATOR, ROLES.PROSECUTOR, ROLES.SUPER_ADMIN]}
                    />
                  }
                >
                  <Route path="/warrants" element={<WarrantsPage />} />
                </Route>

                <Route element={<RoleGuard roles={[ROLES.SUPER_ADMIN]} />}>
                  <Route path="/admin/users" element={<AdminUsersPage />} />
                  <Route path="/admin/departments" element={<AdminDepartmentsPage />} />
                  <Route path="/audit-logs" element={<AuditLogsPage />} />
                </Route>

                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Route>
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
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
