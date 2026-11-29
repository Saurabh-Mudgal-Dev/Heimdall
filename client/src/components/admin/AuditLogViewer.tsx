import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ScrollText } from 'lucide-react';
import toast from 'react-hot-toast';
import { getAuditLogs } from '../../services/auditService';
import { formatDate } from '../../utils/formatters';
import { Panel } from '../ui/Panel';
import { DataTable } from '../ui/DataTable';
import type { Column } from '../ui/DataTable';
import { StatusBadge } from '../ui/StatusBadge';
import type { AuditLog } from '../../types';

const AUDIT_ACTIONS = [
  'USER_REGISTERED',
  'USER_LOGIN',
  'USER_LOGOUT',
  'USER_UPDATED',
  'USER_DEACTIVATED',
  'DEPARTMENT_CREATED',
  'DEPARTMENT_UPDATED',
  'CASE_CREATED',
  'CASE_UPDATED',
  'CASE_STATUS_CHANGED',
  'CASE_ARCHIVED',
  'EVIDENCE_CREATED',
  'EVIDENCE_UPDATED',
  'EVIDENCE_STATUS_CHANGED',
  'EVIDENCE_FLAGGED',
  'CUSTODY_ENTRY_ADDED',
  'CUSTODY_SEALED',
  'REPORT_CREATED',
  'REPORT_REVIEWED',
  'WARRANT_REQUESTED',
  'WARRANT_REVIEWED',
];

const actionTone = (action: string) => {
  if (action.includes('FLAGGED') || action.includes('DEACTIVATED') || action.includes('ARCHIVED')) {
    return 'flagged';
  }
  if (action.includes('CREATED') || action.includes('REGISTERED') || action.includes('SEALED')) {
    return 'verified';
  }
  if (action.includes('UPDATED') || action.includes('CHANGED') || action.includes('REVIEWED')) {
    return 'review';
  }
  return 'ingested';
};

export const AuditLogViewer = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAuditLogs({
        page,
        limit: 20,
        ...(action ? { action } : {}),
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
      });
      setLogs(res.data.data || []);
      setPages(res.data.pagination?.pages || 1);
      setTotal(res.data.pagination?.total || 0);
    } catch {
      toast.error('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  }, [page, action, startDate, endDate]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const columns: Column<AuditLog>[] = [
    {
      key: 'timestamp',
      header: 'TIMESTAMP',
      render: (row) => (
        <span className="font-mono text-xs text-vault-text-secondary whitespace-nowrap">
          {formatDate(row.timestamp)}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'ACTION',
      render: (row) => <StatusBadge status={actionTone(row.action)} label={row.action} />,
    },
    {
      key: 'entity',
      header: 'ENTITY',
      render: (row) => (
        <span className="font-mono text-xs text-vault-green">{row.entity || 'System'}</span>
      ),
    },
    {
      key: 'performedBy',
      header: 'OPERATOR',
      render: (row) => (
        <span className="text-xs text-vault-text-primary">
          {row.performedBy?.name || 'System'}
        </span>
      ),
    },
    {
      key: 'ipAddress',
      header: 'SOURCE IP',
      render: (row) => (
        <span className="font-mono text-xs text-vault-text-dim">{row.ipAddress || '—'}</span>
      ),
    },
    {
      key: 'details',
      header: 'DETAILS',
      sortable: false,
      render: (row) => (
        <span className="font-mono text-[11px] text-vault-text-secondary block max-w-xs truncate">
          {row.details ? JSON.stringify(row.details) : '—'}
        </span>
      ),
    },
  ];

  return (
    <Panel
      title={`Immutable Audit Trail (${total})`}
      icon={ScrollText}
      headerRight={
        <div className="flex items-center gap-2 font-mono text-[11px]">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="p-1 rounded border border-vault-border text-vault-text-secondary hover:text-vault-green disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="text-vault-text-secondary">
            {page} / {pages}
          </span>
          <button
            type="button"
            disabled={page >= pages}
            onClick={() => setPage((p) => Math.min(pages, p + 1))}
            className="p-1 rounded border border-vault-border text-vault-text-secondary hover:text-vault-green disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      }
    >
      <div className="mb-3 flex flex-wrap items-center gap-3 font-mono text-xs">
        <select
          value={action}
          onChange={(e) => {
            setPage(1);
            setAction(e.target.value);
          }}
          className="bg-vault-bg-tertiary border border-vault-border rounded px-3 py-1.5 text-vault-text-primary focus:outline-none"
        >
          <option value="">ALL ACTIONS</option>
          {AUDIT_ACTIONS.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <span className="text-[10px] text-vault-text-secondary uppercase">From</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => {
              setPage(1);
              setStartDate(e.target.value);
            }}
            className="bg-vault-bg-tertiary border border-vault-border rounded px-2.5 py-1 text-vault-text-primary focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] text-vault-text-secondary uppercase">To</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => {
              setPage(1);
              setEndDate(e.target.value);
            }}
            className="bg-vault-bg-tertiary border border-vault-border rounded px-2.5 py-1 text-vault-text-primary focus:outline-none"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={logs}
        rowKey={(row) => row._id}
        loading={loading}
        emptyMessage="No audit records match filter"
      />
    </Panel>
  );
};
