import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { getReports } from '../services/forensicService';
import { useAuth } from '../hooks/useAuth';
import { ROLES } from '../utils/constants';
import { ReportList } from '../components/forensics/ReportList';
import { ReportForm } from '../components/forensics/ReportForm';
import type { ForensicReport } from '../types';

export const ForensicReportsPage = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState<ForensicReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getReports({
        limit: 50,
        ...(status !== 'all' ? { status } : {}),
      });
      setReports(res.data.data || []);
    } catch {
      toast.error('Failed to load forensic reports');
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const isAnalyst = user?.role === ROLES.FORENSIC_ANALYST;

  return (
    <div className="p-4 space-y-4">
      <ReportList
        reports={reports}
        loading={loading}
        activeStatus={status}
        onStatusChange={setStatus}
        onRefresh={fetchReports}
        headerRight={
          isAnalyst && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-vault-green bg-vault-green/10 font-mono text-[11px] uppercase tracking-wider text-vault-green hover:bg-vault-green/20 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> New Report
            </button>
          )
        }
      />

      <ReportForm
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSuccess={fetchReports}
      />
    </div>
  );
};
