import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCaseById } from '../services/caseService';
import { CaseDetail } from '../components/cases/CaseDetail';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { Panel } from '../components/ui/Panel';
import type { Case } from '../types';

export const CaseDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCase = useCallback(async () => {
    if (!id) return;
    try {
      const res = await getCaseById(id);
      setCaseData(res.data.data);
      setError('');
    } catch {
      setError('Case dossier not found or inaccessible');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    setLoading(true);
    fetchCase();
  }, [fetchCase]);

  if (loading) return <LoadingSpinner label="LOADING CASE DOSSIER" className="py-20" />;

  if (error || !caseData) {
    return (
      <div className="p-6 max-w-lg mx-auto">
        <Panel title="Case Lookup Error">
          <div className="font-mono text-xs space-y-3">
            <p className="text-vault-danger">&gt; {error || 'Case not found'}</p>
            <Link
              to="/cases"
              className="inline-block px-3 py-1.5 rounded border border-vault-green text-vault-green uppercase tracking-wider"
            >
              Back to Cases
            </Link>
          </div>
        </Panel>
      </div>
    );
  }

  return <CaseDetail caseData={caseData} onRefresh={fetchCase} />;
};
