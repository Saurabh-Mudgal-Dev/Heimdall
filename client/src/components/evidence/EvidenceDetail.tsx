import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  Binary,
  Flag,
  Link2,
  MessageSquarePlus,
  Tag,
} from 'lucide-react';
import toast from 'react-hot-toast';
import type { AxiosError } from 'axios';
import { useAuth } from '../../hooks/useAuth';
import { addAnnotation, analyzeEvidence, flagEvidence } from '../../services/evidenceService';
import { ROLES } from '../../utils/constants';
import { formatDate, formatRelativeTime } from '../../utils/formatters';
import { Panel } from '../ui/Panel';
import { StatusBadge } from '../ui/StatusBadge';
import { HexViewer } from '../ui/HexViewer';
import { Modal } from '../ui/Modal';
import { ForensicInspection } from './ForensicInspection';
import { CustodyTimeline } from '../custody/CustodyTimeline';
import type { CustodyEntry, Evidence } from '../../types';

interface EvidenceDetailProps {
  evidence: Evidence;
  custodyEntries: CustodyEntry[];
  isSealed: boolean;
  onRefresh: () => void;
}

export const EvidenceDetail = ({
  evidence,
  custodyEntries,
  isSealed,
  onRefresh,
}: EvidenceDetailProps) => {
  const { user } = useAuth();
  const [annotationText, setAnnotationText] = useState('');
  const [annotating, setAnnotating] = useState(false);

  const [analyzeOpen, setAnalyzeOpen] = useState(false);
  const [analysisStatus, setAnalysisStatus] = useState(evidence.status);
  const [confidence, setConfidence] = useState(evidence.confidence ?? 0.9);
  const [analyzing, setAnalyzing] = useState(false);

  const [flagOpen, setFlagOpen] = useState(false);
  const [flagNote, setFlagNote] = useState('');
  const [flagging, setFlagging] = useState(false);

  const isAnalyst = user?.role === ROLES.FORENSIC_ANALYST;
  const isProsecutor = user?.role === ROLES.PROSECUTOR;

  const parentCase = typeof evidence.case === 'string' ? null : evidence.case;

  const handleAnnotate = async (e: FormEvent) => {
    e.preventDefault();
    if (!annotationText.trim()) return;
    setAnnotating(true);
    try {
      await addAnnotation(evidence._id, annotationText.trim());
      toast.success('Annotation added');
      setAnnotationText('');
      onRefresh();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      toast.error(axiosErr.response?.data?.message || 'Failed to add annotation');
    } finally {
      setAnnotating(false);
    }
  };

  const handleAnalyze = async (e: FormEvent) => {
    e.preventDefault();
    setAnalyzing(true);
    try {
      await analyzeEvidence(evidence._id, { status: analysisStatus, confidence });
      toast.success('Forensic analysis recorded');
      setAnalyzeOpen(false);
      onRefresh();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      toast.error(axiosErr.response?.data?.message || 'Failed to record analysis');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleFlag = async (e: FormEvent) => {
    e.preventDefault();
    setFlagging(true);
    try {
      await flagEvidence(evidence._id, flagNote.trim() || undefined);
      toast.success('Evidence flagged for review');
      setFlagNote('');
      setFlagOpen(false);
      onRefresh();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      toast.error(axiosErr.response?.data?.message || 'Failed to flag evidence');
    } finally {
      setFlagging(false);
    }
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/evidence"
            className="p-2 rounded bg-vault-bg-secondary border border-vault-border text-vault-text-secondary hover:text-vault-green hover:border-vault-green/50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-sm text-vault-green">{evidence.evidenceId}</span>
              <StatusBadge status={evidence.status} />
              {parentCase && (
                <Link
                  to={`/cases/${parentCase._id}`}
                  className="font-mono text-xs text-vault-text-secondary hover:text-vault-green"
                >
                  [{parentCase.caseNumber}]
                </Link>
              )}
            </div>
            <h1 className="font-mono text-lg md:text-xl text-vault-text-primary mt-0.5">
              {evidence.title}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/custody/${evidence._id}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-vault-border bg-vault-bg-secondary font-mono text-xs uppercase tracking-wider text-vault-text-primary hover:border-vault-green hover:text-vault-green transition-colors"
          >
            <Link2 className="w-3.5 h-3.5" /> Full Custody Log
          </Link>

          {isAnalyst && (
            <>
              <button
                type="button"
                onClick={() => setAnalyzeOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-vault-green bg-vault-green/10 font-mono text-xs uppercase tracking-wider text-vault-green hover:bg-vault-green/20 cursor-pointer"
              >
                <Activity className="w-3.5 h-3.5" /> Analyze
              </button>
              <button
                type="button"
                onClick={() => setFlagOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-red-900/60 bg-red-950/20 font-mono text-xs uppercase tracking-wider text-vault-danger hover:bg-red-950/40 cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" /> Flag
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4 items-start">
        <div className="col-span-12 lg:col-span-5 space-y-4">
          <ForensicInspection evidence={evidence} />

          <Panel title="Artifact Context & Tags" icon={Tag}>
            <div className="space-y-3 text-xs">
              <p className="text-vault-text-primary">
                {evidence.description || 'No description provided.'}
              </p>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-vault-border font-mono">
                <div>
                  <span className="block text-[10px] text-vault-text-secondary uppercase">
                    Source
                  </span>
                  <span className="text-vault-text-primary capitalize">
                    {evidence.source.replace(/_/g, ' ')}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-vault-text-secondary uppercase">
                    Ingested By
                  </span>
                  <span className="text-vault-green">{evidence.addedBy?.name || 'System'}</span>
                </div>
                <div className="col-span-2">
                  <span className="block text-[10px] text-vault-text-secondary uppercase">
                    Timestamp
                  </span>
                  <span className="text-vault-text-secondary">{formatDate(evidence.createdAt)}</span>
                </div>
              </div>

              {evidence.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {evidence.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-mono text-[10px] uppercase px-2 py-0.5 rounded bg-vault-bg-tertiary border border-vault-border text-vault-green/80"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </Panel>
        </div>

        <div className="col-span-12 lg:col-span-7 space-y-4">
          <Panel title="Binary / Hex Payload Dump" icon={Binary}>
            <div className="max-h-72 overflow-y-auto bg-vault-bg-primary border border-vault-border rounded p-3">
              <HexViewer content={evidence.content} />
            </div>
          </Panel>

          <Panel title={`Annotations (${evidence.annotations?.length || 0})`} icon={MessageSquarePlus}>
            <div className="space-y-3">
              {evidence.annotations?.length ? (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {evidence.annotations.map((ann, idx) => (
                    <div
                      key={ann._id || idx}
                      className="p-2.5 rounded bg-vault-bg-tertiary border border-vault-border"
                    >
                      <p className="text-xs text-vault-text-primary">{ann.text}</p>
                      <p className="font-mono text-[10px] text-vault-text-secondary mt-1">
                        {ann.addedBy?.name || 'Operator'} · {formatRelativeTime(ann.addedAt)}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="font-mono text-xs text-vault-text-dim">No annotations logged yet.</p>
              )}

              {isProsecutor && (
                <form onSubmit={handleAnnotate} className="flex gap-2 pt-2 border-t border-vault-border">
                  <input
                    type="text"
                    value={annotationText}
                    onChange={(e) => setAnnotationText(e.target.value)}
                    placeholder="Add prosecutorial annotation..."
                    className="vault-input flex-1 bg-vault-bg-tertiary border border-vault-border rounded px-3 py-1.5 font-mono text-xs text-vault-text-primary focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={annotating}
                    className="font-mono text-xs uppercase tracking-wider px-3 py-1.5 rounded bg-vault-green/10 border border-vault-green text-vault-green hover:bg-vault-green/20 disabled:opacity-50 cursor-pointer"
                  >
                    {annotating ? '...' : 'Log'}
                  </button>
                </form>
              )}
            </div>
          </Panel>
        </div>
      </div>

      <CustodyTimeline entries={custodyEntries} isSealed={isSealed} />

      <Modal isOpen={analyzeOpen} onClose={() => setAnalyzeOpen(false)} title="Forensic Analysis">
        <form onSubmit={handleAnalyze} className="space-y-4">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
              Verification Status
            </label>
            <select
              value={analysisStatus}
              onChange={(e) => setAnalysisStatus(e.target.value)}
              className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 font-mono text-xs text-vault-text-primary focus:outline-none"
            >
              {['under_review', 'verified', 'flagged', 'rejected'].map((s) => (
                <option key={s} value={s}>
                  {s.replace(/_/g, ' ').toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between font-mono text-[11px] mb-1.5">
              <span className="uppercase tracking-wider text-vault-text-secondary">
                Integrity Confidence
              </span>
              <span className="text-vault-green">{Math.round(confidence * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={confidence}
              onChange={(e) => setConfidence(Number(e.target.value))}
              className="w-full accent-vault-green"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-vault-border">
            <button
              type="button"
              onClick={() => setAnalyzeOpen(false)}
              className="font-mono text-xs uppercase px-3 py-1.5 rounded border border-vault-border text-vault-text-secondary cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={analyzing}
              className="font-mono text-xs uppercase px-3 py-1.5 rounded bg-vault-green/10 border border-vault-green text-vault-green cursor-pointer"
            >
              {analyzing ? 'SAVING...' : 'RECORD ANALYSIS'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={flagOpen} onClose={() => setFlagOpen(false)} title="Flag Evidence Anomaly">
        <form onSubmit={handleFlag} className="space-y-4">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
              Anomaly Note
            </label>
            <textarea
              rows={3}
              value={flagNote}
              onChange={(e) => setFlagNote(e.target.value)}
              placeholder="Describe metadata mismatch or suspected tampering..."
              className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 text-xs text-vault-text-primary focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-vault-border">
            <button
              type="button"
              onClick={() => setFlagOpen(false)}
              className="font-mono text-xs uppercase px-3 py-1.5 rounded border border-vault-border text-vault-text-secondary cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={flagging}
              className="font-mono text-xs uppercase px-3 py-1.5 rounded bg-red-950/30 border border-vault-danger text-vault-danger cursor-pointer"
            >
              {flagging ? 'FLAGGING...' : 'FLAG ARTIFACT'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
