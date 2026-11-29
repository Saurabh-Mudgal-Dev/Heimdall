import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Building2, ExternalLink, ScrollText, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { getAdminStats } from '../../services/dashboardService';
import type { AdminStats } from '../../services/dashboardService';
import { getUsers, updateUser } from '../../services/userService';
import { getAuditLogs } from '../../services/auditService';
import { useSocket } from '../../hooks/useSocket';
import { ROLE_LABELS, STATUS_LABELS } from '../../utils/constants';
import { formatRelativeTime } from '../../utils/formatters';
import { DashboardHeader } from './DashboardHeader';
import { StatCard } from '../ui/StatCard';
import { Panel } from '../ui/Panel';
import { DataTable } from '../ui/DataTable';
import type { Column } from '../ui/DataTable';
import { StatusBadge } from '../ui/StatusBadge';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { EmptyState } from '../ui/EmptyState';
import type { AuditLog, User } from '../../types';

export const AdminDashboard = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const { activityEvents, connected } = useSocket();

  const loadData = async () => {
    try {
      const [statsRes, usersRes, logsRes] = await Promise.all([
        getAdminStats(),
        getUsers({ limit: 6 }),
        getAuditLogs({ limit: 15 }),
      ]);
      setStats(statsRes.data.data);
      setUsers(usersRes.data.data || []);
      setAuditLogs(logsRes.data.data || []);
    } catch {
      toast.error('Failed to load admin telemetry');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleUser = async (target: User) => {
    try {
      await updateUser(target._id, { isActive: !target.isActive });
      toast.success(`${target.name} ${target.isActive ? 'deactivated' : 'activated'}`);
      loadData();
    } catch {
      toast.error('Failed to update operator status');
    }
  };

  const mergedAuditFeed = useMemo(() => {
    const live = activityEvents.map((ev, idx) => ({
      id: `live-${ev.timestamp}-${idx}`,
      action: ev.type,
      actor: ev.performedBy?.name || 'System',
      detail: ev.message,
      timestamp: ev.timestamp,
      live: true,
    }));
    const persisted = auditLogs.map((log) => ({
      id: log._id,
      action: log.action,
      actor: log.performedBy?.name || 'System',
      detail: `${log.entity || 'System'} action recorded`,
      timestamp: log.timestamp,
      live: false,
    }));
    return [...live, ...persisted].slice(0, 25);
  }, [activityEvents, auditLogs]);

  if (loading && !stats) {
    return <LoadingSpinner label="LOADING SYSTEM CONSOLE" className="py-20" />;
  }

  const userColumns: Column<User>[] = [
    { key: 'name', header: 'OPERATOR' },
    { key: 'email', header: 'EMAIL', mono: true },
    {
      key: 'role',
      header: 'ROLE',
      render: (row) => (
        <span className="font-mono text-xs uppercase text-vault-green">
          {ROLE_LABELS[row.role] || row.role}
        </span>
      ),
    },
    {
      key: 'department',
      header: 'DEPT',
      render: (row) => (
        <span className="font-mono text-xs text-vault-text-secondary">
          {row.department?.code || '—'}
        </span>
      ),
    },
    {
      key: 'isActive',
      header: 'STATUS',
      render: (row) => (
        <StatusBadge
          status={row.isActive ? 'verified' : 'flagged'}
          label={row.isActive ? 'ACTIVE' : 'DISABLED'}
        />
      ),
    },
    {
      key: '_actions',
      header: 'ACTION',
      sortable: false,
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleToggleUser(row);
          }}
          className="font-mono text-[10px] uppercase tracking-wider px-2 py-1 rounded border border-vault-border hover:border-vault-green text-vault-text-secondary hover:text-vault-green transition-colors cursor-pointer"
        >
          {row.isActive ? 'Deactivate' : 'Activate'}
        </button>
      ),
    },
  ];

  const caseBreakdown = Object.entries(stats?.cases.byStatus || {});
  const totalCases = stats?.cases.total || 1;

  return (
    <div className="p-4 space-y-3">
      <DashboardHeader
        envLabel="SYSTEM OVERSIGHT"
        title="Heimdall Command Console"
        subtitle="Global RBAC enforcement, division metrics, and immutable audit stream"
        chips={[
          { label: '[ RBAC ]', value: 'ENFORCED', icon: 'lock' },
          { label: '[ AUDIT ]', value: 'IMMUTABLE', icon: 'integrity' },
          { label: '[ SESSIONS ]', value: connected ? 'LIVE SYNC' : 'STANDBY', icon: 'session' },
        ]}
      />

      <div className="grid grid-cols-12 gap-3 items-start">
        <div className="col-span-12 xl:col-span-8 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard value={stats?.users.total ?? 0} label="Active Users" />
            <StatCard value={stats?.cases.total ?? 0} label="Total Cases" />
            <StatCard value={stats?.evidence.total ?? 0} label="Total Evidence" />
            <StatCard
              value={stats?.departments.length ?? 0}
              label="Active Divisions"
              trend="99.9% HEALTH"
            />
          </div>

          <Panel
            title="User Management"
            icon={Users}
            headerRight={
              <Link
                to="/admin/users"
                className="text-vault-text-secondary hover:text-vault-green inline-flex items-center gap-1 font-mono text-[10px] uppercase"
              >
                Manage <ExternalLink className="w-3 h-3" />
              </Link>
            }
          >
            <DataTable columns={userColumns} data={users} rowKey={(row) => row._id} />
          </Panel>

          <div className="grid grid-cols-12 gap-3">
            <Panel
              title="Departments"
              icon={Building2}
              className="col-span-12 md:col-span-6"
              headerRight={
                <Link
                  to="/admin/departments"
                  className="text-vault-text-secondary hover:text-vault-green inline-flex items-center gap-1 font-mono text-[10px] uppercase"
                >
                  Open <ExternalLink className="w-3 h-3" />
                </Link>
              }
            >
              {!stats?.departments.length ? (
                <EmptyState message="No active departments" />
              ) : (
                <div className="space-y-2">
                  {stats.departments.map((dept) => (
                    <div
                      key={dept._id}
                      className="flex items-center justify-between px-3 py-2 rounded bg-vault-bg-tertiary border border-vault-border font-mono text-xs"
                    >
                      <div>
                        <span className="text-vault-green mr-2">[{dept.code}]</span>
                        <span className="text-vault-text-primary">{dept.name}</span>
                      </div>
                      <div className="text-[11px] text-vault-text-secondary">
                        {dept.memberCount} agents · {dept.activeCases} cases
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Panel>

            <Panel title="Case Analytics" icon={BarChart3} className="col-span-12 md:col-span-6">
              {caseBreakdown.length === 0 ? (
                <EmptyState message="No case telemetry available" />
              ) : (
                <div className="space-y-3">
                  {caseBreakdown.map(([status, count]) => {
                    const pct = Math.round((count / totalCases) * 100);
                    return (
                      <div key={status} className="space-y-1 font-mono text-xs">
                        <div className="flex items-center justify-between">
                          <span className="uppercase text-vault-text-secondary">
                            {STATUS_LABELS[status] || status}
                          </span>
                          <span className="text-vault-green">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 rounded bg-vault-bg-tertiary overflow-hidden">
                          <div
                            style={{ width: `${pct}%` }}
                            className="h-full bg-vault-green shadow-[0_0_8px_rgba(0,255,136,0.4)]"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Panel>
          </div>
        </div>

        <Panel
          title="Real-Time Audit Log"
          icon={ScrollText}
          className="col-span-12 xl:col-span-4"
          bodyClassName="p-0"
          headerRight={
            <Link
              to="/audit-logs"
              className="text-vault-text-secondary hover:text-vault-green inline-flex items-center gap-1 font-mono text-[10px] uppercase"
            >
              Full Log <ExternalLink className="w-3 h-3" />
            </Link>
          }
        >
          <div className="max-h-[540px] overflow-y-auto divide-y divide-vault-border/50">
            {mergedAuditFeed.length === 0 ? (
              <EmptyState message="No audit entries yet" />
            ) : (
              mergedAuditFeed.map((entry) => (
                <div
                  key={entry.id}
                  className={`px-4 py-2.5 space-y-1 ${entry.live ? 'flash-new' : ''}`}
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                    <span className="text-vault-green uppercase tracking-wider">
                      {entry.action}
                    </span>
                    <span className="text-vault-text-dim">{formatRelativeTime(entry.timestamp)}</span>
                  </div>
                  <p className="text-xs text-vault-text-primary">{entry.detail}</p>
                  <p className="font-mono text-[10px] text-vault-text-secondary">
                    by {entry.actor}
                  </p>
                </div>
              ))
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
};
