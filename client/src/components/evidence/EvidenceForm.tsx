import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import toast from 'react-hot-toast';
import type { AxiosError } from 'axios';
import { Modal } from '../ui/Modal';
import { createEvidence } from '../../services/evidenceService';
import { getCases } from '../../services/caseService';
import { EVIDENCE_SOURCES, EVIDENCE_TYPES } from '../../utils/constants';
import type { Case } from '../../types';

interface EvidenceFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  defaultCaseId?: string;
}

export const EvidenceForm = ({
  isOpen,
  onClose,
  onSuccess,
  defaultCaseId = '',
}: EvidenceFormProps) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<string>('document');
  const [source, setSource] = useState<string>('manual_upload');
  const [caseId, setCaseId] = useState(defaultCaseId);
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [cases, setCases] = useState<Case[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setCaseId(defaultCaseId);

    if (!defaultCaseId) {
      getCases({ limit: 50 })
        .then((res) => {
          const list = res.data.data || [];
          setCases(list);
          if (list.length > 0) setCaseId((prev) => prev || list[0]._id);
        })
        .catch(() => setCases([]));
    }
  }, [isOpen, defaultCaseId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !caseId) {
      toast.error('Title and parent case are required');
      return;
    }

    setSubmitting(true);
    try {
      const tags = tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      await createEvidence({
        title: title.trim(),
        type,
        source,
        caseId,
        description: description.trim() || undefined,
        content: content.trim() || `HEIMDALL ARTIFACT: ${title.trim()}`,
        tags,
      });

      toast.success('Evidence ingested & SHA-256 computed');
      setTitle('');
      setDescription('');
      setContent('');
      setTagsText('');
      onSuccess();
      onClose();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      toast.error(axiosErr.response?.data?.message || 'Failed to ingest evidence');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Ingest Digital Evidence" className="max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
            Artifact Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Suspect Encrypted Chat Logs"
            className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 font-mono text-xs text-vault-text-primary focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
              Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 font-mono text-xs text-vault-text-primary focus:outline-none"
            >
              {EVIDENCE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
              Source
            </label>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 font-mono text-xs text-vault-text-primary focus:outline-none"
            >
              {EVIDENCE_SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s.replace(/_/g, ' ').toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          {!defaultCaseId && (
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
                Parent Case
              </label>
              <select
                value={caseId}
                onChange={(e) => setCaseId(e.target.value)}
                className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 font-mono text-xs text-vault-text-primary focus:outline-none"
              >
                <option value="">Select case...</option>
                {cases.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.caseNumber} — {c.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
            Description
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Acquisition context and chain notes..."
            className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 text-xs text-vault-text-primary focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
            Raw Payload / Content <span className="text-vault-text-dim">(Decoded in Hex Viewer)</span>
          </label>
          <textarea
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Paste log text, headers, or payload excerpt..."
            className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 font-mono text-xs text-vault-green focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
            Tags <span className="text-vault-text-dim">(Comma-separated)</span>
          </label>
          <input
            type="text"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="encrypted, device-x100, priority"
            className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 font-mono text-xs text-vault-text-primary focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2 border-t border-vault-border">
          <button
            type="button"
            onClick={onClose}
            className="font-mono text-xs uppercase tracking-widest px-4 py-2 rounded border border-vault-border text-vault-text-secondary hover:text-vault-text-primary cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="font-mono text-xs uppercase tracking-widest px-4 py-2 rounded bg-vault-green/10 border border-vault-green text-vault-green hover:bg-vault-green/20 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'INGESTING...' : 'INGEST ARTIFACT'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
