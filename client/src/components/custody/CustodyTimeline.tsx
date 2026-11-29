import { Link2 } from 'lucide-react';
import { Panel } from '../ui/Panel';
import { EmptyState } from '../ui/EmptyState';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { formatDate } from '../../utils/formatters';
import type { CustodyEntry } from '../../types';

interface CustodyTimelineProps {
  entries: CustodyEntry[];
  loading?: boolean;
  isSealed?: boolean;
  title?: string;
  className?: string;
}

const ACTION_DOT: Record<string, string> = {
  ingested: 'bg-vault-info',
  analyzed: 'bg-vault-warning',
  transferred: 'bg-vault-text-secondary',
  reviewed: 'bg-vault-warning',
  verified: 'bg-vault-green',
  sealed: 'bg-vault-sealed',
};

export const CustodyTimeline = ({
  entries,
  loading = false,
  isSealed = false,
  title = 'Chain-of-Custody',
  className = '',
}: CustodyTimelineProps) => (
  <Panel
    title={title}
    icon={Link2}
    className={className}
    headerRight={
      isSealed && (
        <span className="font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 rounded bg-purple-900/30 text-purple-400 border border-purple-800">
          SEALED
        </span>
      )
    }
  >
    {loading ? (
      <LoadingSpinner label="LOADING CUSTODY" />
    ) : entries.length === 0 ? (
      <EmptyState message="No custody records" hint="Select an evidence artifact" />
    ) : (
      <div className="relative pl-4 border-l border-vault-green/30 space-y-3 max-h-48 overflow-y-auto">
        {entries.map((entry, idx) => (
          <div key={`${entry.timestamp}-${idx}`} className="relative flex items-start justify-between gap-3">
            <span
              className={`absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full border border-vault-bg-secondary ${
                ACTION_DOT[entry.action] || 'bg-vault-green'
              }`}
            />
            <div className="min-w-0">
              <span className="inline-block font-mono text-[11px] uppercase tracking-wider text-vault-text-primary bg-vault-bg-tertiary border border-vault-border px-2.5 py-0.5 rounded">
                {entry.action}
              </span>
              {entry.notes && (
                <p className="text-xs text-vault-text-secondary mt-1.5 truncate">{entry.notes}</p>
              )}
            </div>
            <div className="text-right font-mono text-[11px] shrink-0">
              <p className="text-vault-text-secondary">{formatDate(entry.timestamp)}</p>
              <p className="text-vault-green/80 mt-0.5">
                by {entry.performedBy?.name || 'System'}
              </p>
            </div>
          </div>
        ))}
      </div>
    )}
  </Panel>
);
