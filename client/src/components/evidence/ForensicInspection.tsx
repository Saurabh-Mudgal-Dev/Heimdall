import { ExternalLink, ScanSearch } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Panel } from '../ui/Panel';
import { StatusBadge } from '../ui/StatusBadge';
import { EmptyState } from '../ui/EmptyState';
import { formatConfidence, formatFileSize, truncateHash } from '../../utils/formatters';
import type { Evidence } from '../../types';

interface ForensicInspectionProps {
  evidence: Evidence | null;
  className?: string;
}

export const ForensicInspection = ({ evidence, className = '' }: ForensicInspectionProps) => {
  const title = evidence ? `Forensic Inspection — ${evidence.evidenceId}` : 'Forensic Inspection';

  return (
    <Panel
      title={title}
      icon={ScanSearch}
      className={className}
      headerRight={
        evidence && (
          <Link
            to={`/evidence/${evidence._id}`}
            title="View full detail"
            className="text-vault-text-secondary hover:text-vault-green transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        )
      }
    >
      {!evidence ? (
        <EmptyState message="No artifact selected" hint="Select a row in the evidence matrix" />
      ) : (
        <div className="space-y-2 font-mono text-xs">
          <div className="grid grid-cols-[100px_1fr] gap-2 items-center">
            <span className="text-vault-text-secondary">Type</span>
            <span className="text-vault-text-primary truncate">
              : {evidence.type} {evidence.mimeType ? `(${evidence.mimeType})` : ''}
            </span>
          </div>
          <div className="grid grid-cols-[100px_1fr] gap-2 items-center">
            <span className="text-vault-text-secondary">Size</span>
            <span className="text-vault-text-primary">: {formatFileSize(evidence.fileSize)}</span>
          </div>
          <div className="grid grid-cols-[100px_1fr] gap-2 items-center">
            <span className="text-vault-text-secondary">SHA-256</span>
            <span className="text-vault-green/90 truncate" title={evidence.sha256Hash}>
              : {truncateHash(evidence.sha256Hash, 14) || '—'}
            </span>
          </div>
          <div className="grid grid-cols-[100px_1fr] gap-2 items-center">
            <span className="text-vault-text-secondary">MD5</span>
            <span className="text-vault-text-primary truncate" title={evidence.md5Hash}>
              : {truncateHash(evidence.md5Hash, 12) || '—'}
            </span>
          </div>
          <div className="grid grid-cols-[100px_1fr] gap-2 items-center">
            <span className="text-vault-text-secondary">Status</span>
            <div className="flex items-center gap-1.5">
              <span>:</span>
              <StatusBadge status={evidence.status} />
            </div>
          </div>
          <div className="grid grid-cols-[100px_1fr] gap-2 items-center">
            <span className="text-vault-text-secondary">Confidence</span>
            <span className="text-vault-green">: {formatConfidence(evidence.confidence)}</span>
          </div>
        </div>
      )}
    </Panel>
  );
};
