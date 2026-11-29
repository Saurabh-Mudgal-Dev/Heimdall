import { ExternalLink, Grid } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Panel } from '../ui/Panel';
import { DataTable } from '../ui/DataTable';
import type { Column, FilterOption } from '../ui/DataTable';
import { StatusBadge } from '../ui/StatusBadge';
import { truncateHash } from '../../utils/formatters';
import type { Evidence } from '../../types';

interface EvidenceMatrixProps {
  evidence: Evidence[];
  loading?: boolean;
  activeFilter: string;
  onFilterChange: (filter: string) => void;
  selectedId?: string;
  onSelect?: (item: Evidence) => void;
  counts?: {
    all: number;
    verified: number;
    flagged: number;
    under_review: number;
    ingested: number;
  };
  title?: string;
  headerRight?: React.ReactNode;
  className?: string;
}

export const EvidenceMatrix = ({
  evidence,
  loading = false,
  activeFilter,
  onFilterChange,
  selectedId,
  onSelect,
  counts,
  title = 'Encrypted Evidence Matrix',
  headerRight,
  className = '',
}: EvidenceMatrixProps) => {
  const filters: FilterOption[] = [
    { label: 'All', value: 'all', count: counts?.all },
    { label: 'Verified', value: 'verified', count: counts?.verified },
    { label: 'Review', value: 'under_review', count: counts?.under_review },
    { label: 'Flagged', value: 'flagged', count: counts?.flagged },
    { label: 'Ingested', value: 'ingested', count: counts?.ingested },
  ];

  const columns: Column<Evidence>[] = [
    {
      key: 'evidenceId',
      header: 'EVIDENCE_ID',
      render: (row) => (
        <span
          className={`font-mono text-xs ${
            selectedId === row._id ? 'text-vault-green font-semibold' : 'text-vault-green/85'
          }`}
        >
          {row.evidenceId}
        </span>
      ),
    },
    {
      key: 'type',
      header: 'TYPE',
      render: (row) => (
        <span className="font-mono text-xs uppercase text-vault-text-primary">{row.type}</span>
      ),
    },
    {
      key: 'source',
      header: 'SOURCE',
      render: (row) => (
        <span className="text-xs text-vault-text-secondary capitalize">
          {row.source.replace(/_/g, ' ')}
        </span>
      ),
    },
    {
      key: 'sha256Hash',
      header: 'SHA-256 (TRUNCATED)',
      render: (row) => (
        <span className="font-mono text-xs text-vault-text-secondary">
          {truncateHash(row.sha256Hash, 10) || '—'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'STATUS',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: '_actions',
      header: '',
      sortable: false,
      render: (row) => (
        <Link
          to={`/evidence/${row._id}`}
          onClick={(e) => e.stopPropagation()}
          title="Open full inspection"
          className="text-vault-text-secondary hover:text-vault-green transition-colors inline-flex"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      ),
    },
  ];

  return (
    <Panel title={title} icon={Grid} headerRight={headerRight} className={className}>
      <DataTable
        columns={columns}
        data={evidence}
        rowKey={(row) => row._id}
        loading={loading}
        filters={filters}
        activeFilter={activeFilter}
        onFilterChange={onFilterChange}
        onRowClick={onSelect}
        emptyMessage="No evidence artifacts match filter"
        emptyHint="Ingest evidence or switch filter tab"
      />
    </Panel>
  );
};
