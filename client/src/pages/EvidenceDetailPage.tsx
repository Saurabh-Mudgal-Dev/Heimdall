import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getEvidenceById } from '../services/evidenceService';
import { getCustody } from '../services/custodyService';
import { EvidenceDetail } from '../components/evidence/EvidenceDetail';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { Panel } from '../components/ui/Panel';
import type { CustodyEntry, Evidence } from '../types';

export const EvidenceDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const [evidence, setEvidence] = useState<Evidence | null>(null);
  const [custodyEntries, setCustodyEntries] = useState<CustodyEntry[]>([]);
  const [isSealed, setIsSealed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDetail = useCallback(async () => {
    if (!id) return;
    try {
      const [evRes, custodyRes] = await Promise.all([
        getEvidenceById(id),
        getCustody(id).catch(() => null),
      ]);
      setEvidence(evRes.data.data);
      setCustodyEntries(custodyRes?.data.data?.entries || []);
      setIsSealed(Boolean(custodyRes?.data.data?.isSealed));
      setError('');
    } catch {
      setError('Evidence artifact not found or inaccessible');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    setLoading(true);
    fetchDetail();
  }, [fetchDetail]);

  if (loading) return <LoadingSpinner label="DECRYPTING ARTIFACT" className="py-20" />;

  if (error || !evidence) {
    return (
      <div className="p-6 max-w-lg mx-auto">
        <Panel title="Artifact Lookup Error">
          <div className="font-mono text-xs space-y-3">
            <p className="text-vault-danger">&gt; {error || 'Evidence not found'}</p>
            <Link
              to="/evidence"
              className="inline-block px-3 py-1.5 rounded border border-vault-green text-vault-green uppercase tracking-wider"
            >
              Back to Matrix
            </Link>
          </div>
        </Panel>
      </div>
    );
  }

  return (
    <EvidenceDetail
      evidence={evidence}
      custodyEntries={custodyEntries}
      isSealed={isSealed}
      onRefresh={fetchDetail}
    />
  );
};
