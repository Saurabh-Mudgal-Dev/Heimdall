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
                <Route
                  path="/"
                  element={
                    <ModulePlaceholder
                      title="Evidence Command Matrix"
                      subtitle="OPERATIONS DASHBOARD"
                    />
                  }
                />

                <Route
                  path="/cases"
                  element={<ModulePlaceholder title="Case Registry" subtitle="CASES MODULE" />}
                />
                <Route
                  path="/cases/:id"
                  element={<ModulePlaceholder title="Case Dossier" subtitle="CASE DETAIL" />}
                />

                <Route
                  path="/evidence"
                  element={
                    <ModulePlaceholder title="Encrypted Evidence Matrix" subtitle="EVIDENCE VAULT" />
                  }
                />
                <Route
                  path="/evidence/:id"
                  element={
                    <ModulePlaceholder title="Forensic Inspection" subtitle="EVIDENCE DETAIL" />
                  }
                />
                <Route
                  path="/analysis"
                  element={
                    <ModulePlaceholder title="Content Analysis Queue" subtitle="FORENSIC ANALYSIS" />
                  }
                />

                <Route
                  path="/custody"
                  element={
                    <ModulePlaceholder title="Chain of Custody" subtitle="CUSTODY LEDGER" />
                  }
                />
                <Route
                  path="/custody/:evidenceId"
                  element={
                    <ModulePlaceholder title="Chain of Custody" subtitle="EVIDENCE CUSTODY" />
                  }
                />

                <Route
                  path="/chat"
                  element={
                    <ModulePlaceholder title="Encrypted Comms" subtitle="INTER-DEPT CHAT" />
                  }
                />
                <Route
                  path="/chat/:room"
                  element={
                    <ModulePlaceholder title="Encrypted Comms" subtitle="SECURE CHANNEL" />
                  }
                />

                <Route
                  element={
                    <RoleGuard
                      roles={[ROLES.FORENSIC_ANALYST, ROLES.PROSECUTOR, ROLES.SUPER_ADMIN]}
                    />
                  }
                >
                  <Route
                    path="/reports"
                    element={
                      <ModulePlaceholder title="Forensic Reports" subtitle="LAB FINDINGS" />
                    }
                  />
                </Route>

                <Route
                  element={
                    <RoleGuard
                      roles={[ROLES.INVESTIGATOR, ROLES.PROSECUTOR, ROLES.SUPER_ADMIN]}
                    />
                  }
                >
                  <Route
                    path="/warrants"
                    element={
                      <ModulePlaceholder title="Warrant Requests" subtitle="JUDICIAL AUTHORIZATION" />
                    }
                  />
                </Route>

                <Route element={<RoleGuard roles={[ROLES.SUPER_ADMIN]} />}>
                  <Route
                    path="/admin/users"
                    element={
                      <ModulePlaceholder title="Operator Management" subtitle="ADMIN // USERS" />
                    }
                  />
                  <Route
                    path="/admin/departments"
                    element={
                      <ModulePlaceholder
                        title="Department Management"
                        subtitle="ADMIN // DEPARTMENTS"
                      />
                    }
                  />
                  <Route
                    path="/audit-logs"
                    element={
                      <ModulePlaceholder title="Immutable Audit Log" subtitle="ADMIN // AUDIT" />
                    }
                  />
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
