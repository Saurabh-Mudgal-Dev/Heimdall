import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { getCases } from '../services/caseService';
import { useAuth } from '../hooks/useAuth';
import { ROLES } from '../utils/constants';
import { CaseList } from '../components/cases/CaseList';
import { CaseForm } from '../components/cases/CaseForm';
import type { Case } from '../types';

export const CasesPage = () => {
  const { user } = useAuth();
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const fetchCases = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getCases({
        limit: 50,
        ...(status !== 'all' ? { status } : {}),
        ...(search.trim() ? { search: search.trim() } : {}),
      });
      setCases(res.data.data || []);
    } catch {
      toast.error('Failed to load cases');
    } finally {
      setLoading(false);
    }
  }, [status, search]);

  useEffect(() => {
    const timer = window.setTimeout(fetchCases, search ? 250 : 0);
    return () => clearTimeout(timer);
  }, [fetchCases, search]);

  const canCreate = user?.role === ROLES.INVESTIGATOR;

  return (
    <div className="p-4 space-y-4">
      <CaseList
        cases={cases}
        loading={loading}
        activeStatus={status}
        onStatusChange={setStatus}
        search={search}
        onSearchChange={setSearch}
        headerRight={
          canCreate && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-vault-green bg-vault-green/10 font-mono text-[11px] uppercase tracking-wider text-vault-green hover:bg-vault-green/20 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Create Case
            </button>
          )
        }
      />

      <CaseForm
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSuccess={fetchCases}
      />
    </div>
  );
};
