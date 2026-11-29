import { Clock } from 'lucide-react';
import { Panel } from '../ui/Panel';
import { formatDate } from '../../utils/formatters';
import type { Case } from '../../types';

interface TimelineNode {
  id: string;
  label: string;
  detail: string;
  timestamp: string;
  dotColor: string;
}

export const CaseTimeline = ({ caseData }: { caseData: Case }) => {
  const events: TimelineNode[] = [
    {
      id: 'created',
      label: 'CASE OPENED',
      detail: `${caseData.caseNumber} initialized by ${caseData.createdBy?.name || 'System'}`,
      timestamp: caseData.createdAt,
      dotColor: 'bg-vault-green',
    },
    ...(caseData.evidence || []).map((ev) => ({
      id: `ev-${ev._id}`,
      label: 'EVIDENCE INGESTED',
      detail: `${ev.evidenceId} — ${ev.title} (${ev.type})`,
      timestamp: ev.createdAt,
      dotColor: 'bg-vault-info',
    })),
  ];

  if (caseData.updatedAt && caseData.updatedAt !== caseData.createdAt) {
    events.push({
      id: 'updated',
      label: `STATUS: ${caseData.status.replace(/_/g, ' ').toUpperCase()}`,
      detail: 'Latest dossier update recorded',
      timestamp: caseData.updatedAt,
      dotColor: 'bg-vault-warning',
    });
  }

  if (caseData.closedAt) {
    events.push({
      id: 'closed',
      label: 'CASE CLOSED',
      detail: 'Investigation concluded',
      timestamp: caseData.closedAt,
      dotColor: 'bg-vault-sealed',
    });
  }

  events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <Panel title="Case Timeline" icon={Clock}>
      <div className="relative pl-4 border-l border-vault-green/30 space-y-4">
        {events.map((item) => (
          <div key={item.id} className="relative">
            <span
              className={`absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full border border-vault-bg-secondary ${item.dotColor}`}
            />
            <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
              <span className="text-vault-green tracking-wider">{item.label}</span>
              <span className="text-vault-text-dim">{formatDate(item.timestamp)}</span>
            </div>
            <p className="text-xs text-vault-text-primary mt-0.5">{item.detail}</p>
          </div>
        ))}
      </div>
    </Panel>
  );
};
