import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { getWarrants } from '../services/warrantService';
import { useAuth } from '../hooks/useAuth';
import { ROLES } from '../utils/constants';
import { WarrantList } from '../components/warrants/WarrantList';
import { WarrantForm } from '../components/warrants/WarrantForm';
import type { WarrantRequest } from '../types';

export const WarrantsPage = () => {
  const { user } = useAuth();
  const [warrants, setWarrants] = useState<WarrantRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);

  const fetchWarrants = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getWarrants({
        limit: 50,
        ...(status !== 'all' ? { status } : {}),
      });
      setWarrants(res.data.data || []);
    } catch {
      toast.error('Failed to load warrant requests');
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    fetchWarrants();
  }, [fetchWarrants]);

  const canCreate = user?.role === ROLES.INVESTIGATOR;

  return (
    <div className="p-4 space-y-4">
      <WarrantList
        warrants={warrants}
        loading={loading}
        activeStatus={status}
        onStatusChange={setStatus}
        onRefresh={fetchWarrants}
        headerRight={
          canCreate && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-vault-green bg-vault-green/10 font-mono text-[11px] uppercase tracking-wider text-vault-green hover:bg-vault-green/20 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Request Warrant
            </button>
          )
        }
      />

      <WarrantForm
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSuccess={fetchWarrants}
      />
    </div>
  );
};
