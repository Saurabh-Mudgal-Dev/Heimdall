import { useState } from 'react';
import { Check, Scale, X } from 'lucide-react';
import toast from 'react-hot-toast';
import type { AxiosError } from 'axios';
import { useAuth } from '../../hooks/useAuth';
import { reviewWarrant } from '../../services/warrantService';
import { ROLES } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';
import { Panel } from '../ui/Panel';
import { DataTable } from '../ui/DataTable';
import type { Column, FilterOption } from '../ui/DataTable';
import { StatusBadge } from '../ui/StatusBadge';
import { Modal } from '../ui/Modal';
import type { WarrantRequest } from '../../types';

interface WarrantListProps {
  warrants: WarrantRequest[];
  loading?: boolean;
  activeStatus: string;
  onStatusChange: (status: string) => void;
  onRefresh: () => void;
  headerRight?: React.ReactNode;
}

const STATUS_FILTERS: FilterOption[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Approved', value: 'approved' },
  { label: 'Denied', value: 'denied' },
];

export const WarrantList = ({
  warrants,
  loading = false,
  activeStatus,
  onStatusChange,
  onRefresh,
  headerRight,
}: WarrantListProps) => {
  const { user } = useAuth();
  const [selected, setSelected] = useState<WarrantRequest | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const canReview = user?.role === ROLES.PROSECUTOR || user?.role === ROLES.SUPER_ADMIN;

  const handleDecision = async (id: string, status: 'approved' | 'denied', notes?: string) => {
    setSubmitting(true);
    try {
      await reviewWarrant(id, {
        status,
        ...(notes?.trim() ? { reviewNotes: notes.trim() } : {}),
      });
      toast.success(`Warrant ${status}`);
      setSelected(null);
      setReviewNotes('');
      onRefresh();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      toast.error(axiosErr.response?.data?.message || 'Failed to update warrant');
    } finally {
      setSubmitting(false);
    }
  };

  const columns: Column<WarrantRequest>[] = [
    {
      key: 'requestId',
      header: 'REQUEST_ID',
      render: (row) => <span className="font-mono text-xs text-vault-green">{row.requestId}</span>,
    },
    {
      key: 'type',
      header: 'TYPE',
      render: (row) => (
        <span className="font-mono text-xs uppercase text-vault-text-primary">{row.type}</span>
      ),
    },
    {
      key: 'case',
      header: 'CASE',
      render: (row) => (
        <span className="font-mono text-xs text-vault-text-secondary">
          {row.case?.caseNumber || '—'}
        </span>
      ),
    },
    {
      key: 'urgency',
      header: 'URGENCY',
      render: (row) => (
        <StatusBadge
          status={row.urgency === 'emergency' ? 'flagged' : row.urgency === 'urgent' ? 'review' : 'ingested'}
          label={row.urgency}
        />
      ),
    },
    { key: 'status', header: 'STATUS', status: true },
    {
      key: 'requestedBy',
      header: 'REQUESTED BY',
      render: (row) => (
        <span className="text-xs text-vault-text-secondary">
          {row.requestedBy?.name || '—'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'DATE',
      render: (row) => (
        <span className="font-mono text-xs text-vault-text-dim">{formatDate(row.createdAt)}</span>
      ),
    },
    ...(canReview
      ? [
          {
            key: '_actions',
            header: 'DECISION',
            sortable: false,
            render: (row: WarrantRequest) =>
              row.status === 'pending' ? (
                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDecision(row._id, 'approved')}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-vault-green-dim bg-vault-green-dark text-vault-green font-mono text-[10px] uppercase hover:bg-vault-green/20 cursor-pointer"
                  >
                    <Check className="w-3 h-3" /> Approve
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDecision(row._id, 'denied')}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-red-800 bg-red-900/30 text-red-400 font-mono text-[10px] uppercase hover:bg-red-900/50 cursor-pointer"
                  >
                    <X className="w-3 h-3" /> Deny
                  </button>
                </div>
              ) : (
                <span className="font-mono text-[10px] text-vault-text-dim">CLOSED</span>
              ),
          },
        ]
      : []),
  ];

  return (
    <>
      <Panel title="Warrant Authorization Queue" icon={Scale} headerRight={headerRight}>
        <DataTable
          columns={columns}
          data={warrants}
          rowKey={(row) => row._id}
          loading={loading}
          filters={STATUS_FILTERS}
          activeFilter={activeStatus}
          onFilterChange={onStatusChange}
          onRowClick={(row) => {
            setSelected(row);
            setReviewNotes(row.reviewNotes || '');
          }}
          emptyMessage="No warrant requests found"
        />
      </Panel>

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Warrant ${selected.requestId}` : 'Warrant Details'}
        className="max-w-xl"
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between font-mono">
              <span className="text-vault-green uppercase">
                {selected.type} · {selected.urgency}
              </span>
              <StatusBadge status={selected.status} />
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase text-vault-text-secondary mb-1">
                Target Description
              </p>
              <p className="text-vault-text-primary bg-vault-bg-tertiary border border-vault-border rounded p-2.5">
                {selected.targetDescription}
              </p>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase text-vault-text-secondary mb-1">
                Probable Cause / Justification
              </p>
              <p className="text-vault-text-primary bg-vault-bg-tertiary border border-vault-border rounded p-2.5 leading-relaxed">
                {selected.justification}
              </p>
            </div>

            {selected.validUntil && (
              <p className="font-mono text-[11px] text-vault-green">
                VALID UNTIL: {formatDate(selected.validUntil)}
              </p>
            )}

            {canReview && selected.status === 'pending' && (
              <div className="space-y-3 pt-2 border-t border-vault-border">
                <div>
                  <label className="block font-mono text-[10px] uppercase text-vault-text-secondary mb-1">
                    Review Notes
                  </label>
                  <textarea
                    rows={2}
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    placeholder="Judicial authorization notes..."
                    className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 text-xs text-vault-text-primary focus:outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDecision(selected._id, 'denied', reviewNotes)}
                    className="px-3 py-1.5 rounded border border-red-800 bg-red-900/30 text-red-400 font-mono text-xs uppercase cursor-pointer"
                  >
                    Deny Warrant
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDecision(selected._id, 'approved', reviewNotes)}
                    className="px-3 py-1.5 rounded border border-vault-green bg-vault-green/10 text-vault-green font-mono text-xs uppercase cursor-pointer"
                  >
                    Approve Warrant
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
};
