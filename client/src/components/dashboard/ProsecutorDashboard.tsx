import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, ExternalLink, FolderKanban, MessageSquarePlus, Scale, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { getProsecutorStats } from '../../services/dashboardService';
import type { ProsecutorStats } from '../../services/dashboardService';
import { getCases } from '../../services/caseService';
import { getWarrants, reviewWarrant } from '../../services/warrantService';
import { getEvidence } from '../../services/evidenceService';
import { useSocket } from '../../hooks/useSocket';
import { formatRelativeTime } from '../../utils/formatters';
import { DashboardHeader } from './DashboardHeader';
import { StatCard } from '../ui/StatCard';
import { Panel } from '../ui/Panel';
import { DataTable } from '../ui/DataTable';
import type { Column } from '../ui/DataTable';
import { StatusBadge } from '../ui/StatusBadge';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { EmptyState } from '../ui/EmptyState';
import { ActivityFeed } from '../shared/ActivityFeed';
import type { Case, Evidence, WarrantRequest } from '../../types';

export const ProsecutorDashboard = () => {
  const navigate = useNavigate();
  const { connected } = useSocket();
  const [stats, setStats] = useState<ProsecutorStats | null>(null);
  const [cases, setCases] = useState<Case[]>([]);
  const [warrants, setWarrants] = useState<WarrantRequest[]>([]);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [statsRes, casesRes, warrantsRes, evidenceRes] = await Promise.all([
        getProsecutorStats(),
        getCases({ limit: 6 }),
        getWarrants({ status: 'pending', limit: 5 }),
        getEvidence({ limit: 12 }),
      ]);
      setStats(statsRes.data.data);
      setCases(casesRes.data.data || []);
      setWarrants(warrantsRes.data.data || []);
      setEvidence(evidenceRes.data.data || []);
    } catch {
      toast.error('Failed to load prosecutorial dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleWarrantDecision = async (id: string, status: 'approved' | 'denied') => {
    try {
      await reviewWarrant(id, { status });
      toast.success(`Warrant ${status}`);
      loadData();
    } catch {
      toast.error('Failed to process warrant decision');
    }
  };

  const recentAnnotations = useMemo(
    () =>
      evidence
        .flatMap((ev) =>
          (ev.annotations || []).map((ann, idx) => ({
            id: `${ev._id}-${idx}`,
            evidenceId: ev.evidenceId,
            evidenceObjectId: ev._id,
            text: ann.text,
            author: ann.addedBy?.name || 'Prosecutor',
            addedAt: ann.addedAt,
          }))
        )
        .slice(0, 6),
    [evidence]
  );

  if (loading && !stats) {
    return <LoadingSpinner label="LOADING JUDICIAL DESK" className="py-20" />;
  }

  const caseColumns: Column<Case>[] = [
    { key: 'caseNumber', header: 'CASE ID', mono: true },
    { key: 'title', header: 'TITLE' },
    {
      key: 'priority',
      header: 'PRIORITY',
      render: (row) => (
        <StatusBadge
          status={row.priority === 'critical' || row.priority === 'high' ? 'flagged' : 'review'}
          label={row.priority}
        />
      ),
    },
    { key: 'status', header: 'STATUS', status: true },
    {
      key: 'assignedInvestigators',
      header: 'INVESTIGATOR',
      render: (row) => (
        <span className="text-xs text-vault-text-secondary">
          {row.assignedInvestigators?.[0]?.name || 'Unassigned'}
        </span>
      ),
    },
  ];

  return (
    <div className="p-4 space-y-3">
      <DashboardHeader
        envLabel="JUDICIAL REVIEW DESK"
        title="Prosecutorial Command Matrix"
        subtitle="Case docket review, warrant authorization, and evidentiary annotations"
        chips={[
          { label: '[ CLEARANCE ]', value: 'LEVEL 4', icon: 'lock' },
          { label: '[ QUEUE ]', value: `${stats?.warrantQueue ?? 0} WARRANTS`, icon: 'integrity' },
          { label: '[ SESSIONS ]', value: connected ? 'LIVE SYNC' : 'STANDBY', icon: 'session' },
        ]}
      />

      <div className="grid grid-cols-12 gap-3 items-start">
        <div className="col-span-12 xl:col-span-8 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard value={stats?.assignedCases ?? 0} label="Assigned Cases" />
            <StatCard value={stats?.pendingReviews ?? 0} label="Pending Review" />
            <StatCard value={stats?.warrantQueue ?? 0} label="Warrant Queue" />
            <StatCard
              value={stats?.reportsAwaitingReview ?? 0}
              label="Reports Ready"
              trend={`${stats?.approvedWarrants ?? 0} approved`}
            />
          </div>

          <Panel
            title="Cases Assigned for Review"
            icon={FolderKanban}
            headerRight={
              <Link
                to="/cases"
                className="text-vault-text-secondary hover:text-vault-green inline-flex items-center gap-1 font-mono text-[10px] uppercase"
              >
                All Cases <ExternalLink className="w-3 h-3" />
              </Link>
            }
          >
            <DataTable
              columns={caseColumns}
              data={cases}
              rowKey={(row) => row._id}
              onRowClick={(row) => navigate(`/cases/${row._id}`)}
              emptyMessage="No assigned cases"
            />
          </Panel>

          <div className="grid grid-cols-12 gap-3">
            <Panel
              title="Warrant Review Queue"
              icon={Scale}
              className="col-span-12 md:col-span-6"
              headerRight={
                <Link
                  to="/warrants"
                  className="text-vault-text-secondary hover:text-vault-green inline-flex items-center gap-1 font-mono text-[10px] uppercase"
                >
                  Queue <ExternalLink className="w-3 h-3" />
                </Link>
              }
            >
              {warrants.length === 0 ? (
                <EmptyState message="No pending warrants" />
              ) : (
                <div className="space-y-2.5">
                  {warrants.map((w) => (
                    <div
                      key={w._id}
                      className="p-3 rounded bg-vault-bg-tertiary border border-vault-border space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-xs">
                        <span className="text-vault-green">{w.requestId}</span>
                        <StatusBadge
                          status={w.urgency === 'emergency' ? 'flagged' : 'review'}
                          label={`${w.type} · ${w.urgency}`}
                        />
                      </div>
                      <p className="text-xs text-vault-text-primary line-clamp-2">
                        {w.targetDescription}
                      </p>
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="font-mono text-[10px] text-vault-text-secondary">
                          by {w.requestedBy?.name || 'Investigator'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleWarrantDecision(w._id, 'approved')}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-vault-green-dim bg-vault-green-dark text-vault-green font-mono text-[10px] uppercase hover:bg-vault-green/20 cursor-pointer"
                          >
                            <Check className="w-3 h-3" /> Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleWarrantDecision(w._id, 'denied')}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-red-800 bg-red-900/30 text-red-400 font-mono text-[10px] uppercase hover:bg-red-900/50 cursor-pointer"
                          >
                            <X className="w-3 h-3" /> Deny
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Panel>

            <Panel
              title="Evidence Annotations"
              icon={MessageSquarePlus}
              className="col-span-12 md:col-span-6"
            >
              {recentAnnotations.length === 0 ? (
                <EmptyState
                  message="No annotations recorded"
                  hint="Annotate artifacts from Evidence Detail"
                />
              ) : (
                <div className="space-y-2.5">
                  {recentAnnotations.map((ann) => (
                    <Link
                      key={ann.id}
                      to={`/evidence/${ann.evidenceObjectId}`}
                      className="block p-3 rounded bg-vault-bg-tertiary border border-vault-border hover:border-vault-green/50 transition-colors"
                    >
                      <div className="flex items-center justify-between font-mono text-[10px] mb-1">
                        <span className="text-vault-green">{ann.evidenceId}</span>
                        <span className="text-vault-text-dim">{formatRelativeTime(ann.addedAt)}</span>
                      </div>
                      <p className="text-xs text-vault-text-primary line-clamp-2">{ann.text}</p>
                      <p className="font-mono text-[10px] text-vault-text-secondary mt-1">
                        — {ann.author}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </Panel>
          </div>
        </div>

        <div className="col-span-12 xl:col-span-4">
          <ActivityFeed title="Activity Stream" />
        </div>
      </div>
    </div>
  );
};
