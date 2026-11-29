import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Archive,
  ArrowLeft,
  Edit3,
  FileSearch,
  FolderOpen,
  MessageSquare,
  Plus,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import type { AxiosError } from 'axios';
import { useAuth } from '../../hooks/useAuth';
import { archiveCase, updateCaseStatus } from '../../services/caseService';
import { CASE_ROOM, ROLE_LABELS, ROLES, STATUS_LABELS } from '../../utils/constants';
import { formatDate, truncateHash } from '../../utils/formatters';
import { Panel } from '../ui/Panel';
import { StatusBadge } from '../ui/StatusBadge';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { EmptyState } from '../ui/EmptyState';
import { CaseForm } from './CaseForm';
import { CaseTimeline } from './CaseTimeline';
import { EvidenceForm } from '../evidence/EvidenceForm';
import type { Case } from '../../types';

const STATUS_TRANSITIONS: Record<string, string[]> = {
  open: ['under_investigation', 'archived'],
  under_investigation: ['pending_review', 'closed', 'archived'],
  pending_review: ['under_investigation', 'closed', 'archived'],
  closed: ['archived'],
  archived: [],
};

interface CaseDetailProps {
  caseData: Case;
  onRefresh: () => void;
}

export const CaseDetail = ({ caseData, onRefresh }: CaseDetailProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [editOpen, setEditOpen] = useState(false);
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const canEdit = user?.role === ROLES.INVESTIGATOR || user?.role === ROLES.SUPER_ADMIN;
  const canChangeStatus = user?.role === ROLES.PROSECUTOR || user?.role === ROLES.SUPER_ADMIN;
  const canIngestEvidence = user?.role === ROLES.INVESTIGATOR;

  const nextStatuses = STATUS_TRANSITIONS[caseData.status] || [];

  const handleStatusChange = async (nextStatus: string) => {
    if (!nextStatus) return;
    setUpdatingStatus(true);
    try {
      await updateCaseStatus(caseData._id, nextStatus);
      toast.success(`Case status updated to ${STATUS_LABELS[nextStatus] || nextStatus}`);
      onRefresh();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      toast.error(axiosErr.response?.data?.message || 'Status update failed');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleArchive = async () => {
    setArchiving(true);
    try {
      await archiveCase(caseData._id);
      toast.success(`Case ${caseData.caseNumber} archived`);
      setArchiveOpen(false);
      navigate('/cases');
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      toast.error(axiosErr.response?.data?.message || 'Failed to archive case');
    } finally {
      setArchiving(false);
    }
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/cases"
            className="p-2 rounded bg-vault-bg-secondary border border-vault-border text-vault-text-secondary hover:text-vault-green hover:border-vault-green/50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-sm text-vault-green">{caseData.caseNumber}</span>
              <StatusBadge status={caseData.status} />
            </div>
            <h1 className="font-mono text-lg md:text-xl text-vault-text-primary mt-0.5">
              {caseData.title}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/chat/${CASE_ROOM(caseData._id)}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-vault-border bg-vault-bg-secondary font-mono text-xs uppercase tracking-wider text-vault-text-primary hover:border-vault-green hover:text-vault-green transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5" /> Case Comms
          </Link>

          {canIngestEvidence && (
            <button
              type="button"
              onClick={() => setEvidenceOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-vault-green bg-vault-green/10 font-mono text-xs uppercase tracking-wider text-vault-green hover:bg-vault-green/20 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Ingest Evidence
            </button>
          )}

          {canEdit && (
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-vault-border bg-vault-bg-secondary font-mono text-xs uppercase tracking-wider text-vault-text-primary hover:border-vault-green hover:text-vault-green cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit
            </button>
          )}

          {canEdit && caseData.status !== 'archived' && (
            <button
              type="button"
              onClick={() => setArchiveOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-red-900/60 bg-red-950/20 font-mono text-xs uppercase tracking-wider text-vault-danger hover:bg-red-950/40 cursor-pointer"
            >
              <Archive className="w-3.5 h-3.5" /> Archive
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4 items-start">
        <div className="col-span-12 lg:col-span-7 space-y-4">
          <Panel
            title="Case Dossier"
            icon={FolderOpen}
            headerRight={
              canChangeStatus &&
              nextStatuses.length > 0 && (
                <select
                  aria-label="Transition case status"
                  disabled={updatingStatus}
                  value=""
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className="bg-vault-bg-tertiary border border-vault-green/40 rounded px-2 py-1 font-mono text-[10px] uppercase text-vault-green focus:outline-none cursor-pointer"
                >
                  <option value="" disabled>
                    Transition Status...
                  </option>
                  {nextStatuses.map((s) => (
                    <option key={s} value={s}>
                      → {STATUS_LABELS[s] || s}
                    </option>
                  ))}
                </select>
              )
            }
          >
            <div className="space-y-4">
              <p className="text-sm text-vault-text-primary leading-relaxed">
                {caseData.description}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-vault-border font-mono text-xs">
                <div>
                  <span className="block text-[10px] text-vault-text-secondary uppercase">
                    Category
                  </span>
                  <span className="text-vault-text-primary uppercase">{caseData.category}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-vault-text-secondary uppercase">
                    Priority
                  </span>
                  <span className="text-vault-warning uppercase">{caseData.priority}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-vault-text-secondary uppercase">
                    Division
                  </span>
                  <span className="text-vault-green">
                    {caseData.department?.code || caseData.department?.name || '—'}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-vault-text-secondary uppercase">
                    Opened
                  </span>
                  <span className="text-vault-text-secondary">{formatDate(caseData.createdAt)}</span>
                </div>
              </div>

              {caseData.notes && (
                <div className="p-3 rounded bg-vault-bg-tertiary border border-vault-border font-mono text-xs text-vault-text-secondary">
                  <span className="text-vault-green mr-2">&gt; NOTES:</span>
                  {caseData.notes}
                </div>
              )}
            </div>
          </Panel>

          <Panel title={`Linked Evidence (${caseData.evidence?.length || 0})`} icon={FileSearch}>
            {!caseData.evidence?.length ? (
              <EmptyState
                message="No evidence attached to this case"
                hint={canIngestEvidence ? 'Use Ingest Evidence to log artifacts' : undefined}
              />
            ) : (
              <div className="space-y-2">
                {caseData.evidence.map((ev) => (
                  <Link
                    key={ev._id}
                    to={`/evidence/${ev._id}`}
                    className="flex items-center justify-between gap-3 p-3 rounded bg-vault-bg-tertiary border border-vault-border hover:border-vault-green/50 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 font-mono text-xs">
                        <span className="text-vault-green">{ev.evidenceId}</span>
                        <span className="text-vault-text-secondary uppercase">[{ev.type}]</span>
                      </div>
                      <p className="text-sm text-vault-text-primary truncate mt-0.5">{ev.title}</p>
                      <p className="font-mono text-[10px] text-vault-text-dim mt-0.5">
                        SHA-256: {truncateHash(ev.sha256Hash, 10) || '—'}
                      </p>
                    </div>
                    <StatusBadge status={ev.status} />
                  </Link>
                ))}
              </div>
            )}
          </Panel>
        </div>

        <div className="col-span-12 lg:col-span-5 space-y-4">
          <Panel title="Assigned Personnel" icon={Users}>
            <div className="space-y-3 font-mono text-xs">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
                  Investigators
                </p>
                {!caseData.assignedInvestigators?.length ? (
                  <p className="text-vault-text-dim">None assigned</p>
                ) : (
                  <div className="space-y-1.5">
                    {caseData.assignedInvestigators.map((inv) => (
                      <div
                        key={inv._id}
                        className="flex items-center justify-between px-3 py-2 rounded bg-vault-bg-tertiary border border-vault-border"
                      >
                        <span className="text-vault-text-primary">{inv.name}</span>
                        <span className="text-[10px] text-vault-green">
                          {inv.badgeNumber || ROLE_LABELS[inv.role]}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
                  Assigned Prosecutor
                </p>
                <div className="px-3 py-2 rounded bg-vault-bg-tertiary border border-vault-border flex items-center justify-between">
                  <span className="text-vault-text-primary">
                    {caseData.assignedProsecutor?.name || 'Unassigned'}
                  </span>
                  {caseData.assignedProsecutor && (
                    <span className="text-[10px] text-vault-green">
                      {caseData.assignedProsecutor.badgeNumber || 'PROS'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Panel>

          <CaseTimeline caseData={caseData} />
        </div>
      </div>

      <CaseForm
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        onSuccess={onRefresh}
        initialCase={caseData}
      />

      <EvidenceForm
        isOpen={evidenceOpen}
        onClose={() => setEvidenceOpen(false)}
        onSuccess={onRefresh}
        defaultCaseId={caseData._id}
      />

      <ConfirmDialog
        isOpen={archiveOpen}
        title={`Archive ${caseData.caseNumber}`}
        message="This will mark the case as archived. Linked evidence remains preserved in the immutable vault."
        confirmLabel="ARCHIVE CASE"
        loading={archiving}
        onConfirm={handleArchive}
        onCancel={() => setArchiveOpen(false)}
      />
    </div>
  );
};
