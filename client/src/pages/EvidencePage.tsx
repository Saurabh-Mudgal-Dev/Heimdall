import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { getEvidence } from '../services/evidenceService';
import { useAuth } from '../hooks/useAuth';
import { ROLES } from '../utils/constants';
import { EvidenceMatrix } from '../components/evidence/EvidenceMatrix';
import { EvidenceForm } from '../components/evidence/EvidenceForm';
import type { Evidence } from '../types';

export const EvidencePage = ({ initialStatus = 'all' }: { initialStatus?: string }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState(initialStatus);
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    setFilter(initialStatus);
  }, [initialStatus]);

  const fetchEvidence = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getEvidence({
        limit: 50,
        ...(filter !== 'all' ? { status: filter } : {}),
        ...(search.trim() ? { search: search.trim() } : {}),
      });
      setEvidence(res.data.data || []);
    } catch {
      toast.error('Failed to load evidence matrix');
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => {
    const timer = window.setTimeout(fetchEvidence, search ? 250 : 0);
    return () => clearTimeout(timer);
  }, [fetchEvidence, search]);

  const canIngest = user?.role === ROLES.INVESTIGATOR;

  return (
    <div className="p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 text-vault-green absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search evidence ID, title, or hash..."
            className="vault-input w-full bg-vault-bg-secondary border border-vault-border rounded pl-9 pr-3 py-2 font-mono text-xs text-vault-text-primary placeholder:text-vault-text-dim focus:outline-none"
          />
        </div>
      </div>

      <EvidenceMatrix
        evidence={evidence}
        loading={loading}
        activeFilter={filter}
        onFilterChange={setFilter}
        onSelect={(item) => navigate(`/evidence/${item._id}`)}
        headerRight={
          canIngest && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-vault-green bg-vault-green/10 font-mono text-[11px] uppercase tracking-wider text-vault-green hover:bg-vault-green/20 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Ingest Evidence
            </button>
          )
        }
      />

      <EvidenceForm
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSuccess={fetchEvidence}
      />
    </div>
  );
};
