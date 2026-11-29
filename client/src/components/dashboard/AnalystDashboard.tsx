import { useEffect, useState } from 'react';
import { getAnalystStats } from '../../services/dashboardService';
import type { AnalystStats } from '../../services/dashboardService';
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

export const AnalystDashboard = () => {
  const [stats, setStats] = useState<AnalystStats | null>(null);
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
  } = useSelectedEvidence('under_review', 8);

  useEffect(() => {
    getAnalystStats()
      .then((res) => setStats(res.data.data))
      .catch(() => setStats(null))
      .finally(() => setStatsLoading(false));
  }, []);

  if (statsLoading && !stats) {
    return <LoadingSpinner label="LOADING FORENSIC LAB" className="py-20" />;
  }

  return (
    <div className="p-4 space-y-3">
      <DashboardHeader
        envLabel="DIGITAL FORENSICS LAB"
        title="Forensic Analysis Workstation"
        subtitle="Artifact verification, anomaly detection, and binary inspection"
        chips={[
          { label: '[ HASH ENGINE ]', value: 'SHA-256 / MD5', icon: 'lock' },
          { label: '[ QUEUE ]', value: `${stats?.evidenceQueue ?? 0} PENDING`, icon: 'integrity' },
          { label: '[ SESSIONS ]', value: connected ? 'LIVE SYNC' : 'STANDBY', icon: 'session' },
        ]}
      />

      <div className="grid grid-cols-12 gap-3 items-start">
        <div className="col-span-12 xl:col-span-8 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard value={stats?.evidenceQueue ?? 0} label="Evidence Queue" />
            <StatCard value={stats?.analyzedToday ?? 0} label="Analyzed Today" />
            <StatCard
              value={stats?.reports.total ?? 0}
              label="Total Reports"
              trend={`${stats?.reports.byStatus?.submitted ?? 0} submitted`}
            />
            <StatCard
              value={stats?.anomaliesFound ?? 0}
              label="Anomalies Found"
              trendUp={(stats?.anomaliesFound ?? 0) === 0}
            />
          </div>

          <EvidenceMatrix
            title="Evidence Analysis Queue"
            evidence={evidence}
            loading={evidenceLoading}
            activeFilter={filter}
            onFilterChange={setFilter}
            selectedId={selected?._id}
            onSelect={setSelected}
          />

          <div className="grid grid-cols-12 gap-3">
            <ForensicInspection evidence={selected} className="col-span-12 md:col-span-6" />
            <ContentAnalysis
              title="Content Analysis + Hex Viewer"
              content={selected?.content}
              className="col-span-12 md:col-span-6"
            />
          </div>

          <CustodyTimeline
            title="Chain-of-Custody Timeline"
            entries={custodyEntries}
            loading={custodyLoading}
            isSealed={custodySealed}
          />
        </div>

        <div className="col-span-12 xl:col-span-4">
          <ActivityFeed title="Activity Stream" />
        </div>
      </div>
    </div>
  );
};
