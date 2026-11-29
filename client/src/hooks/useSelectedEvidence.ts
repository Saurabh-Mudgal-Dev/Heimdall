import { useEffect, useState } from 'react';
import { getEvidence } from '../services/evidenceService';
import { getCustody } from '../services/custodyService';
import type { CustodyEntry, Evidence } from '../types';

export const useSelectedEvidence = (initialFilter = 'all', limit = 10) => {
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [filter, setFilter] = useState(initialFilter);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Evidence | null>(null);
  const [custodyEntries, setCustodyEntries] = useState<CustodyEntry[]>([]);
  const [custodySealed, setCustodySealed] = useState(false);
  const [custodyLoading, setCustodyLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = filter === 'all' ? { limit } : { status: filter, limit };

    getEvidence(params)
      .then((res) => {
        if (!active) return;
        const list = res.data.data || [];
        setEvidence(list);
        setSelected((prev) => (prev && list.some((e) => e._id === prev._id) ? prev : list[0] || null));
      })
      .catch(() => {
        if (active) setEvidence([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filter, limit]);

  useEffect(() => {
    if (!selected) {
      setCustodyEntries([]);
      setCustodySealed(false);
      return;
    }

    let active = true;
    setCustodyLoading(true);

    getCustody(selected._id)
      .then((res) => {
        if (!active) return;
        setCustodyEntries(res.data.data?.entries || []);
        setCustodySealed(Boolean(res.data.data?.isSealed));
      })
      .catch(() => {
        if (active) {
          setCustodyEntries([]);
          setCustodySealed(false);
        }
      })
      .finally(() => {
        if (active) setCustodyLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selected]);

  return {
    evidence,
    filter,
    setFilter,
    loading,
    selected,
    setSelected,
    custodyEntries,
    custodySealed,
    custodyLoading,
  };
};
