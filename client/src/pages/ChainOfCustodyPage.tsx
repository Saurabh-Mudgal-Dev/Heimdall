import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import type { AxiosError } from 'axios';
import { useAuth } from '../hooks/useAuth';
import { getEvidence, getEvidenceById } from '../services/evidenceService';
import { addCustodyEntry, getCustody } from '../services/custodyService';
import { ROLES } from '../utils/constants';
import { truncateHash } from '../utils/formatters';
import { Panel } from '../components/ui/Panel';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { CustodyTimeline } from '../components/custody/CustodyTimeline';
import type { ChainOfCustody, Evidence } from '../types';

const ROLE_CUSTODY_ACTIONS: Record<string, string[]> = {
  [ROLES.INVESTIGATOR]: ['transfer'],
  [ROLES.FORENSIC_ANALYST]: ['analyze', 'verify'],
  [ROLES.PROSECUTOR]: ['review'],
  [ROLES.SUPER_ADMIN]: ['transfer', 'analyze', 'verify', 'review', 'seal'],
};

export const ChainOfCustodyPage = () => {
  const { evidenceId } = useParams<{ evidenceId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [evidenceList, setEvidenceList] = useState<Evidence[]>([]);
  const [evidence, setEvidence] = useState<Evidence | null>(null);
  const [custody, setCustody] = useState<ChainOfCustody | null>(null);
  const [loading, setLoading] = useState(true);

  const [entryOpen, setEntryOpen] = useState(false);
  const [action, setAction] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const allowedActions = useMemo(
    () => (user ? ROLE_CUSTODY_ACTIONS[user.role] || [] : []),
    [user]
  );

  useEffect(() => {
    if (allowedActions.length > 0 && !allowedActions.includes(action)) {
      setAction(allowedActions[0]);
    }
  }, [allowedActions, action]);

  useEffect(() => {
    if (evidenceId) return;
    getEvidence({ limit: 50 })
      .then((res) => {
        const list = res.data.data || [];
        setEvidenceList(list);
        if (list.length > 0) {
          navigate(`/custody/${list[0]._id}`, { replace: true });
        } else {
          setLoading(false);
        }
      })
      .catch(() => setLoading(false));
  }, [evidenceId, navigate]);

  const loadCustody = useCallback(async () => {
    if (!evidenceId) return;
    setLoading(true);
    try {
      const [evRes, custodyRes] = await Promise.all([
        getEvidenceById(evidenceId),
        getCustody(evidenceId),
      ]);
      setEvidence(evRes.data.data);
      setCustody(custodyRes.data.data);
    } catch {
      toast.error('Failed to load chain of custody');
    } finally {
      setLoading(false);
    }
  }, [evidenceId]);

  useEffect(() => {
    if (evidenceId) loadCustody();
  }, [evidenceId, loadCustody]);

  const handleAddEntry = async (e: FormEvent) => {
    e.preventDefault();
    if (!evidenceId || !action) return;

    setSubmitting(true);
    try {
      await addCustodyEntry(evidenceId, {
        action,
        notes: notes.trim() || undefined,
      });
      toast.success(`Custody action '${action}' recorded`);
      setNotes('');
      setEntryOpen(false);
      loadCustody();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      toast.error(axiosErr.response?.data?.message || 'Failed to record custody entry');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="LOADING CUSTODY LEDGER" className="py-20" />;

  return (
    <div className="p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to={evidence ? `/evidence/${evidence._id}` : '/evidence'}
            className="p-2 rounded bg-vault-bg-secondary border border-vault-border text-vault-text-secondary hover:text-vault-green transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-vault-green/80">
              // IMMUTABLE CUSTODY LEDGER
            </p>
            <h1 className="font-mono text-lg text-vault-text-primary">
              {evidence ? `${evidence.evidenceId} — ${evidence.title}` : 'Chain of Custody'}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {evidenceList.length > 0 && (
            <select
              value={evidenceId || ''}
              onChange={(e) => navigate(`/custody/${e.target.value}`)}
              className="bg-vault-bg-secondary border border-vault-border rounded px-3 py-1.5 font-mono text-xs text-vault-text-primary"
            >
              {evidenceList.map((ev) => (
                <option key={ev._id} value={ev._id}>
                  {ev.evidenceId} — {ev.title}
                </option>
              ))}
            </select>
          )}

          {evidence && !custody?.isSealed && allowedActions.length > 0 && (
            <button
              type="button"
              onClick={() => setEntryOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-vault-green bg-vault-green/10 font-mono text-xs uppercase tracking-wider text-vault-green hover:bg-vault-green/20 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Entry
            </button>
          )}
        </div>
      </div>

      {evidence && (
        <Panel title="Artifact Summary" icon={ShieldCheck}>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
            <div>
              <span className="block text-[10px] text-vault-text-secondary uppercase">Status</span>
              <div className="mt-1">
                <StatusBadge status={evidence.status} />
              </div>
            </div>
            <div>
              <span className="block text-[10px] text-vault-text-secondary uppercase">
                Current Holder
              </span>
              <span className="text-vault-green">{custody?.currentHolder?.name || 'System'}</span>
            </div>
            <div>
              <span className="block text-[10px] text-vault-text-secondary uppercase">SHA-256</span>
              <span className="text-vault-text-primary">
                {truncateHash(evidence.sha256Hash, 10) || '—'}
              </span>
            </div>
            <div>
              <span className="block text-[10px] text-vault-text-secondary uppercase">
                Vault Seal
              </span>
              <span className={custody?.isSealed ? 'text-vault-sealed' : 'text-vault-green'}>
                {custody?.isSealed ? 'SEALED (LOCKED)' : 'ACTIVE CUSTODY'}
              </span>
            </div>
          </div>
        </Panel>
      )}

      <CustodyTimeline
        title="Custody Transfer & Verification History"
        entries={custody?.entries || []}
        isSealed={custody?.isSealed}
      />

      <Modal isOpen={entryOpen} onClose={() => setEntryOpen(false)} title="Record Custody Action">
        <form onSubmit={handleAddEntry} className="space-y-4">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
              Custody Action
            </label>
            <select
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 font-mono text-xs text-vault-text-primary focus:outline-none"
            >
              {allowedActions.map((act) => (
                <option key={act} value={act}>
                  {act.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
              Transfer / Verification Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Document custody handoff, seal integrity, or examination..."
              className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 text-xs text-vault-text-primary focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-vault-border">
            <button
              type="button"
              onClick={() => setEntryOpen(false)}
              className="font-mono text-xs uppercase px-3 py-1.5 rounded border border-vault-border text-vault-text-secondary cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="font-mono text-xs uppercase px-3 py-1.5 rounded bg-vault-green/10 border border-vault-green text-vault-green cursor-pointer"
            >
              {submitting ? 'RECORDING...' : 'APPEND ENTRY'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
