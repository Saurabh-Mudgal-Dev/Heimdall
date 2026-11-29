import { useNavigate } from 'react-router-dom';
import { FolderKanban, Search } from 'lucide-react';
import { Panel } from '../ui/Panel';
import { DataTable } from '../ui/DataTable';
import type { Column, FilterOption } from '../ui/DataTable';
import { StatusBadge } from '../ui/StatusBadge';
import { formatDate } from '../../utils/formatters';
import type { Case } from '../../types';

interface CaseListProps {
  cases: Case[];
  loading?: boolean;
  activeStatus: string;
  onStatusChange: (status: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  headerRight?: React.ReactNode;
}

const STATUS_FILTERS: FilterOption[] = [
  { label: 'All', value: 'all' },
  { label: 'Open', value: 'open' },
  { label: 'Investigating', value: 'under_investigation' },
  { label: 'Pending Review', value: 'pending_review' },
  { label: 'Closed', value: 'closed' },
  { label: 'Archived', value: 'archived' },
];

export const CaseList = ({
  cases,
  loading = false,
  activeStatus,
  onStatusChange,
  search,
  onSearchChange,
  headerRight,
}: CaseListProps) => {
  const navigate = useNavigate();

  const columns: Column<Case>[] = [
    {
      key: 'caseNumber',
      header: 'CASE_ID',
      render: (row) => <span className="font-mono text-xs text-vault-green">{row.caseNumber}</span>,
    },
    { key: 'title', header: 'TITLE' },
    {
      key: 'category',
      header: 'CATEGORY',
      render: (row) => (
        <span className="font-mono text-xs uppercase text-vault-text-secondary">
          {row.category}
        </span>
      ),
    },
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
      header: 'AGENTS',
      render: (row) => (
        <span className="font-mono text-xs text-vault-text-secondary">
          {row.assignedInvestigators?.length || 0}
        </span>
      ),
    },
    {
      key: 'updatedAt',
      header: 'UPDATED',
      render: (row) => (
        <span className="font-mono text-xs text-vault-text-dim">{formatDate(row.updatedAt)}</span>
      ),
    },
  ];

  return (
    <Panel title="Case Registry" icon={FolderKanban} headerRight={headerRight}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-vault-green absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search case number or title..."
            className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded pl-9 pr-3 py-1.5 font-mono text-xs text-vault-text-primary placeholder:text-vault-text-dim focus:outline-none"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={cases}
        rowKey={(row) => row._id}
        loading={loading}
        filters={STATUS_FILTERS}
        activeFilter={activeStatus}
        onFilterChange={onStatusChange}
        onRowClick={(row) => navigate(`/cases/${row._id}`)}
        emptyMessage="No cases found"
        emptyHint="Adjust filters or open a new case"
      />
    </Panel>
  );
};
