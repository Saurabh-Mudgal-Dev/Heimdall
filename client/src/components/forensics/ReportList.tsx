import { useState } from 'react';
import { CheckCircle2, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import type { AxiosError } from 'axios';
import { useAuth } from '../../hooks/useAuth';
import { reviewReport, updateReport } from '../../services/forensicService';
import { ROLES } from '../../utils/constants';
import { formatConfidence, formatDate } from '../../utils/formatters';
import { Panel } from '../ui/Panel';
import { DataTable } from '../ui/DataTable';
import type { Column, FilterOption } from '../ui/DataTable';
import { StatusBadge } from '../ui/StatusBadge';
import { Modal } from '../ui/Modal';
import type { ForensicReport } from '../../types';

interface ReportListProps {
  reports: ForensicReport[];
  loading?: boolean;
  activeStatus: string;
  onStatusChange: (status: string) => void;
  onRefresh: () => void;
  headerRight?: React.ReactNode;
}

const STATUS_FILTERS: FilterOption[] = [
  { label: 'All', value: 'all' },
  { label: 'Draft', value: 'draft' },
  { label: 'Submitted', value: 'submitted' },
  { label: 'Reviewed', value: 'reviewed' },
  { label: 'Approved', value: 'approved' },
];

export const ReportList = ({
  reports,
  loading = false,
  activeStatus,
  onStatusChange,
  onRefresh,
  headerRight,
}: ReportListProps) => {
  const { user } = useAuth();
  const [selected, setSelected] = useState<ForensicReport | null>(null);
  const [reviewStatus, setReviewStatus] = useState<'reviewed' | 'approved'>('approved');
  const [reviewNotes, setReviewNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const canReview = user?.role === ROLES.PROSECUTOR || user?.role === ROLES.SUPER_ADMIN;
  const isAnalyst = user?.role === ROLES.FORENSIC_ANALYST;

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    try {
      await reviewReport(selected._id, {
        status: reviewStatus,
        ...(reviewNotes.trim() ? { reviewNotes: reviewNotes.trim() } : {}),
      });
      toast.success(`Report ${selected.reportId} marked ${reviewStatus}`);
      setSelected(null);
      setReviewNotes('');
      onRefresh();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      toast.error(axiosErr.response?.data?.message || 'Failed to review report');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitDraft = async (report: ForensicReport) => {
    setSubmitting(true);
    try {
      await updateReport(report._id, { status: 'submitted' });
      toast.success(`Report ${report.reportId} submitted for review`);
      onRefresh();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      toast.error(axiosErr.response?.data?.message || 'Failed to submit draft');
    } finally {
      setSubmitting(false);
    }
  };

  const columns: Column<ForensicReport>[] = [
    {
      key: 'reportId',
      header: 'REPORT_ID',
      render: (row) => <span className="font-mono text-xs text-vault-green">{row.reportId}</span>,
    },
    {
      key: 'evidence',
      header: 'EVIDENCE',
      render: (row) => (
        <span className="font-mono text-xs text-vault-text-primary">
          {row.evidence?.evidenceId || '—'}
        </span>
      ),
    },
    {
      key: 'conclusion',
      header: 'CONCLUSION',
      render: (row) => (
        <StatusBadge
          status={row.conclusion === 'tampered' ? 'flagged' : row.conclusion === 'genuine' ? 'verified' : 'review'}
          label={row.conclusion.replace(/_/g, ' ')}
        />
      ),
    },
    {
      key: 'confidence',
      header: 'CONFIDENCE',
      render: (row) => (
        <span className="font-mono text-xs text-vault-green">{formatConfidence(row.confidence)}</span>
      ),
    },
    { key: 'status', header: 'STATUS', status: true },
    {
      key: 'createdAt',
      header: 'CREATED',
      render: (row) => (
        <span className="font-mono text-xs text-vault-text-dim">{formatDate(row.createdAt)}</span>
      ),
    },
    {
      key: '_actions',
      header: 'ACTION',
      sortable: false,
      render: (row) => {
        if (canReview && (row.status === 'submitted' || row.status === 'reviewed')) {
          return (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelected(row);
                setReviewNotes(row.reviewNotes || '');
              }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded border border-vault-green-dim bg-vault-green-dark text-vault-green font-mono text-[10px] uppercase hover:bg-vault-green/20 cursor-pointer"
            >
              <CheckCircle2 className="w-3 h-3" /> Review
            </button>
          );
        }
        if (isAnalyst && row.status === 'draft') {
          return (
            <button
              type="button"
              disabled={submitting}
              onClick={(e) => {
                e.stopPropagation();
                handleSubmitDraft(row);
              }}
              className="px-2 py-1 rounded border border-vault-green-dim text-vault-green font-mono text-[10px] uppercase hover:bg-vault-green/10 cursor-pointer"
            >
              Submit
            </button>
          );
        }
        return <span className="font-mono text-[10px] text-vault-text-dim">VIEW</span>;
      },
    },
  ];

  return (
    <>
      <Panel title="Forensic Analysis Reports" icon={FileText} headerRight={headerRight}>
        <DataTable
          columns={columns}
          data={reports}
          rowKey={(row) => row._id}
          loading={loading}
          filters={STATUS_FILTERS}
          activeFilter={activeStatus}
          onFilterChange={onStatusChange}
          onRowClick={(row) => {
            setSelected(row);
            setReviewNotes(row.reviewNotes || '');
          }}
          emptyMessage="No forensic reports found"
        />
      </Panel>

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Forensic Report ${selected.reportId}` : 'Report'}
        className="max-w-2xl"
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
              <span className="text-vault-green">
                {selected.evidence?.evidenceId} · {selected.case?.caseNumber}
              </span>
              <div className="flex items-center gap-2">
                <StatusBadge status={selected.status} />
                <span className="text-vault-green">
                  CONFIDENCE: {formatConfidence(selected.confidence)}
                </span>
              </div>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase text-vault-text-secondary mb-1">
                Findings
              </p>
              <p className="text-vault-text-primary bg-vault-bg-tertiary border border-vault-border rounded p-3 leading-relaxed">
                {selected.findings}
              </p>
            </div>

            {selected.methodology && (
              <div>
                <p className="font-mono text-[10px] uppercase text-vault-text-secondary mb-1">
                  Methodology
                </p>
                <p className="text-vault-text-secondary font-mono">{selected.methodology}</p>
              </div>
            )}

            {selected.anomalies?.length > 0 && (
              <div>
                <p className="font-mono text-[10px] uppercase text-vault-text-secondary mb-1.5">
                  Detected Anomalies ({selected.anomalies.length})
                </p>
                <div className="space-y-1.5">
                  {selected.anomalies.map((a, idx) => (
                    <div
                      key={a._id || idx}
                      className="flex items-center justify-between gap-3 px-3 py-2 rounded bg-vault-bg-tertiary border border-vault-border"
                    >
                      <span className="text-vault-text-primary">{a.description}</span>
                      <StatusBadge
                        status={a.severity === 'critical' || a.severity === 'high' ? 'flagged' : 'review'}
                        label={a.severity}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {canReview && (selected.status === 'submitted' || selected.status === 'reviewed') && (
              <form onSubmit={handleReview} className="space-y-3 pt-3 border-t border-vault-border">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-mono text-[10px] uppercase text-vault-text-secondary mb-1">
                      Decision
                    </label>
                    <select
                      value={reviewStatus}
                      onChange={(e) => setReviewStatus(e.target.value as 'reviewed' | 'approved')}
                      className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-2.5 py-1.5 font-mono text-xs text-vault-text-primary focus:outline-none"
                    >
                      <option value="approved">APPROVED</option>
                      <option value="reviewed">REVIEWED</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-mono text-[10px] uppercase text-vault-text-secondary mb-1">
                      Review Notes
                    </label>
                    <input
                      type="text"
                      value={reviewNotes}
                      onChange={(e) => setReviewNotes(e.target.value)}
                      placeholder="Prosecutorial sign-off notes..."
                      className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-1.5 text-xs text-vault-text-primary focus:outline-none"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-1.5 rounded border border-vault-green bg-vault-green/10 text-vault-green font-mono text-xs uppercase cursor-pointer"
                  >
                    {submitting ? 'SAVING...' : 'CONFIRM REVIEW'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </Modal>
    </>
  );
};
