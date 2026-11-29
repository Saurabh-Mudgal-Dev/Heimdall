import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import toast from 'react-hot-toast';
import type { AxiosError } from 'axios';
import { Modal } from '../ui/Modal';
import { createWarrant } from '../../services/warrantService';
import { getCases } from '../../services/caseService';
import { URGENCY_LEVELS, WARRANT_TYPES } from '../../utils/constants';
import type { Case } from '../../types';

interface WarrantFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const WarrantForm = ({ isOpen, onClose, onSuccess }: WarrantFormProps) => {
  const [caseId, setCaseId] = useState('');
  const [type, setType] = useState<string>(WARRANT_TYPES[0]);
  const [urgency, setUrgency] = useState<string>('routine');
  const [targetDescription, setTargetDescription] = useState('');
  const [justification, setJustification] = useState('');
  const [cases, setCases] = useState<Case[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    getCases({ limit: 50 })
      .then((res) => {
        const list = res.data.data || [];
        setCases(list);
        if (list.length > 0) setCaseId((prev) => prev || list[0]._id);
      })
      .catch(() => setCases([]));
  }, [isOpen]);

  const justificationLen = justification.trim().length;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!caseId || !targetDescription.trim()) {
      toast.error('Case and target description are required');
      return;
    }
    if (justificationLen < 20) {
      toast.error('Justification must be at least 20 characters');
      return;
    }

    setSubmitting(true);
    try {
      await createWarrant({
        caseId,
        type,
        urgency,
        targetDescription: targetDescription.trim(),
        justification: justification.trim(),
      });
      toast.success('Warrant request submitted');
      setTargetDescription('');
      setJustification('');
      onSuccess();
      onClose();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      toast.error(axiosErr.response?.data?.message || 'Failed to submit warrant request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Request Judicial Warrant" className="max-w-xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
              Case
            </label>
            <select
              value={caseId}
              onChange={(e) => setCaseId(e.target.value)}
              className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 font-mono text-xs text-vault-text-primary focus:outline-none"
            >
              <option value="">Select case...</option>
              {cases.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.caseNumber}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
              Warrant Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 font-mono text-xs text-vault-text-primary focus:outline-none"
            >
              {WARRANT_TYPES.map((w) => (
                <option key={w} value={w}>
                  {w.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
              Urgency
            </label>
            <select
              value={urgency}
              onChange={(e) => setUrgency(e.target.value)}
              className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 font-mono text-xs text-vault-text-primary focus:outline-none"
            >
              {URGENCY_LEVELS.map((u) => (
                <option key={u} value={u}>
                  {u.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
            Target Description
          </label>
          <input
            type="text"
            value={targetDescription}
            onChange={(e) => setTargetDescription(e.target.value)}
            placeholder="Cloud storage account & workstation at 420 Oak Ave"
            className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 text-xs text-vault-text-primary focus:outline-none"
          />
        </div>

        <div>
          <div className="flex items-center justify-between font-mono text-[11px] mb-1.5">
            <span className="uppercase tracking-wider text-vault-text-secondary">
              Justification
            </span>
            <span className={justificationLen >= 20 ? 'text-vault-green' : 'text-vault-warning'}>
              {justificationLen}/20 chars min
            </span>
          </div>
          <textarea
            rows={4}
            value={justification}
            onChange={(e) => setJustification(e.target.value)}
            placeholder="Detail probable cause and specific evidence sought..."
            className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 text-xs text-vault-text-primary focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2 border-t border-vault-border">
          <button
            type="button"
            onClick={onClose}
            className="font-mono text-xs uppercase tracking-widest px-4 py-2 rounded border border-vault-border text-vault-text-secondary cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="font-mono text-xs uppercase tracking-widest px-4 py-2 rounded bg-vault-green/10 border border-vault-green text-vault-green hover:bg-vault-green/20 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'SUBMITTING...' : 'SUBMIT REQUEST'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
