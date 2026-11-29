import { useEffect, useState } from 'react';
import { getInvestigatorStats } from '../../services/dashboardService';
import type { InvestigatorStats } from '../../services/dashboardService';
import { useSelectedEvidence } from '../../hooks/useSelectedEvidence';
import { useSocket } from '../../hooks/useSocket';
import { DashboardHeader } from './DashboardHeader';
import { StatCard } from '../ui/StatCard';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { ActivityFeed } from '../shared/ActivityFeed';
import { EvidenceMatrix } from '../evidence/EvidenceMatrix';
import { ForensicInspection } from '../evidence/ForensicInspection';
import { ContentAnalysis } from '../forensics/ContentAnalysis';
import { CustodyTimeline } from '../custody/CustodyTimeline';

export const InvestigatorDashboard = () => {
  const [stats, setStats] = useState<InvestigatorStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const { connected } = useSocket();
  const {
    evidence,
    filter,
    setFilter,
    loading: evidenceLoading,
    selected,
    setSelected,
    custodyEntries,
    custodySealed,
    custodyLoading,
  } = useSelectedEvidence('all', 8);

  useEffect(() => {
    getInvestigatorStats()
      .then((res) => setStats(res.data.data))
      .catch(() => setStats(null))
      .finally(() => setStatsLoading(false));
  }, []);

  if (statsLoading && !stats) {
    return <LoadingSpinner label="LOADING COMMAND MATRIX" className="py-20" />;
  }

  const verifiedCount = stats?.evidence.byStatus?.verified || 0;
  const flaggedCount = stats?.evidence.byStatus?.flagged || 0;
  const reviewCount = stats?.evidence.byStatus?.under_review || 0;
  const ingestedCount = stats?.evidence.byStatus?.ingested || 0;
  const totalEvidence = stats?.evidence.total || 0;

  return (
    <div className="p-4 space-y-3">
      <DashboardHeader
        envLabel="SECURE LAB ENVIRONMENT"
        title="Evidence Command Matrix"
        subtitle="Unified analysis, verification, and custody for digital evidence"
        chips={[
          { label: '[ VAULT: ENCRYPTED ]', value: 'AES-256', icon: 'lock' },
          {
            label: '[ INTEGRITY ]',
            value: `${stats?.verificationRate ?? 0}%`,
            icon: 'integrity',
          },
          {
            label: '[ SESSIONS ]',
            value: connected ? 'LIVE SYNC' : 'STANDBY',
            icon: 'session',
          },
        ]}
      />

      <div className="grid grid-cols-12 gap-3 items-start">
        <div className="col-span-12 xl:col-span-8 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard value={totalEvidence} label="Artifacts Ingested" trend="ACTIVE VAULT" />
            <StatCard
              value={verifiedCount}
              label="Verified (Genuine)"
              trend={`${stats?.verificationRate ?? 0}% rate`}
            />
            <StatCard
              value={flaggedCount}
              label="Flagged (Review)"
              trend={`${stats?.pendingWarrants ?? 0} warrants pending`}
              trendUp={flaggedCount === 0}
            />
            <StatCard
              value={stats?.cases.total ?? 0}
              label="Assigned Cases"
              trend={`${stats?.cases.byStatus?.open ?? 0} open`}
            />
          </div>

          <EvidenceMatrix
            evidence={evidence}
            loading={evidenceLoading}
            activeFilter={filter}
            onFilterChange={setFilter}
            selectedId={selected?._id}
            onSelect={setSelected}
            counts={{
              all: totalEvidence || evidence.length,
              verified: verifiedCount,
              flagged: flaggedCount,
              under_review: reviewCount,
              ingested: ingestedCount,
            }}
          />
        </div>

        <div className="col-span-12 xl:col-span-4">
          <ActivityFeed title="Activity Stream" className="h-full" />
        </div>
      </div>

      <div className="grid grid-cols-12 gap-3">
        <ForensicInspection evidence={selected} className="col-span-12 lg:col-span-4" />
        <ContentAnalysis content={selected?.content} className="col-span-12 lg:col-span-4" />
        <CustodyTimeline
          entries={custodyEntries}
          loading={custodyLoading}
          isSealed={custodySealed}
          className="col-span-12 lg:col-span-4"
        />
      </div>
    </div>
  );
};
