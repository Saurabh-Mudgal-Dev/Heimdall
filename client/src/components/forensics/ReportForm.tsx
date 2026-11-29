import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import type { AxiosError } from 'axios';
import { Modal } from '../ui/Modal';
import { createReport } from '../../services/forensicService';
import { getEvidence } from '../../services/evidenceService';
import { REPORT_CONCLUSIONS, SEVERITIES } from '../../utils/constants';
import type { Anomaly, Evidence } from '../../types';

interface ReportFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const ReportForm = ({ isOpen, onClose, onSuccess }: ReportFormProps) => {
  const [evidenceId, setEvidenceId] = useState('');
  const [findings, setFindings] = useState('');
  const [methodology, setMethodology] = useState('');
  const [conclusion, setConclusion] = useState<string>('genuine');
  const [confidence, setConfidence] = useState(0.92);
  const [status, setStatus] = useState<'draft' | 'submitted'>('submitted');
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [evidenceList, setEvidenceList] = useState<Evidence[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    getEvidence({ limit: 50 })
      .then((res) => {
        const list = res.data.data || [];
        setEvidenceList(list);
        if (list.length > 0) setEvidenceId((prev) => prev || list[0]._id);
      })
      .catch(() => setEvidenceList([]));
  }, [isOpen]);

  const addAnomaly = () => {
    setAnomalies((prev) => [...prev, { description: '', severity: 'medium' }]);
  };

  const updateAnomaly = (index: number, patch: Partial<Anomaly>) => {
    setAnomalies((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const removeAnomaly = (index: number) => {
    setAnomalies((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!evidenceId || !findings.trim()) {
      toast.error('Evidence artifact and findings are required');
      return;
    }

    const cleanAnomalies = anomalies.filter((a) => a.description.trim());

    setSubmitting(true);
    try {
      await createReport({
        evidenceId,
        findings: findings.trim(),
        methodology: methodology.trim() || undefined,
        conclusion,
        confidence,
        anomalies: cleanAnomalies,
        status,
      });
      toast.success(`Forensic report ${status === 'draft' ? 'saved as draft' : 'submitted'}`);
      setFindings('');
      setMethodology('');
      setAnomalies([]);
      onSuccess();
      onClose();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      toast.error(axiosErr.response?.data?.message || 'Failed to create report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Submit Forensic Report" className="max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-4 max-h-[80vh] overflow-y-auto pr-1">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
              Evidence Artifact
            </label>
            <select
              value={evidenceId}
              onChange={(e) => setEvidenceId(e.target.value)}
              className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 font-mono text-xs text-vault-text-primary focus:outline-none"
            >
              <option value="">Select artifact...</option>
              {evidenceList.map((ev) => (
                <option key={ev._id} value={ev._id}>
                  {ev.evidenceId} — {ev.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
              Conclusion
            </label>
            <select
              value={conclusion}
              onChange={(e) => setConclusion(e.target.value)}
              className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 font-mono text-xs text-vault-text-primary focus:outline-none"
            >
              {REPORT_CONCLUSIONS.map((c) => (
                <option key={c} value={c}>
                  {c.replace(/_/g, ' ').toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
            Forensic Findings
          </label>
          <textarea
            rows={4}
            value={findings}
            onChange={(e) => setFindings(e.target.value)}
            placeholder="Detail cryptographic verification, timeline consistency, and structural findings..."
            className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 text-xs text-vault-text-primary focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
              Methodology
            </label>
            <input
              type="text"
              value={methodology}
              onChange={(e) => setMethodology(e.target.value)}
              placeholder="SHA-256 verification, EXIF extraction"
              className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 font-mono text-xs text-vault-text-primary focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between font-mono text-[11px] mb-1.5">
              <span className="uppercase tracking-wider text-vault-text-secondary">Confidence</span>
              <span className="text-vault-green">{Math.round(confidence * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={confidence}
              onChange={(e) => setConfidence(Number(e.target.value))}
              className="w-full accent-vault-green mt-1.5"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary">
              Anomalies ({anomalies.length})
            </span>
            <button
              type="button"
              onClick={addAnomaly}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-vault-border hover:border-vault-green font-mono text-[10px] uppercase text-vault-green cursor-pointer"
            >
              <Plus className="w-3 h-3" /> Add Anomaly
            </button>
          </div>

          {anomalies.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={item.description}
                onChange={(e) => updateAnomaly(idx, { description: e.target.value })}
                placeholder="Anomaly description..."
                className="vault-input flex-1 bg-vault-bg-tertiary border border-vault-border rounded px-2.5 py-1.5 text-xs text-vault-text-primary focus:outline-none"
              />
              <select
                value={item.severity}
                onChange={(e) => updateAnomaly(idx, { severity: e.target.value })}
                className="vault-input bg-vault-bg-tertiary border border-vault-border rounded px-2 py-1.5 font-mono text-xs text-vault-text-primary focus:outline-none"
              >
                {SEVERITIES.map((s) => (
                  <option key={s} value={s}>
                    {s.toUpperCase()}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => removeAnomaly(idx)}
                className="p-1.5 text-vault-text-secondary hover:text-vault-danger cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-vault-border">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as 'draft' | 'submitted')}
            className="bg-vault-bg-tertiary border border-vault-border rounded px-3 py-1.5 font-mono text-xs text-vault-text-primary"
          >
            <option value="submitted">SUBMIT IMMEDIATELY</option>
            <option value="draft">SAVE AS DRAFT</option>
          </select>

          <div className="flex gap-2">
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
              {submitting ? 'SAVING...' : 'SAVE REPORT'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
