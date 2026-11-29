import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileSearch, FolderKanban, Terminal, User as UserIcon, X } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { NAV_BY_ROLE } from './CommandBar';
import { ROLES } from '../../utils/constants';
import type { Case, Evidence, PaginatedResponse, User } from '../../types';

interface PaletteItem {
  id: string;
  group: 'CASES' | 'EVIDENCE' | 'USERS' | 'NAVIGATION';
  title: string;
  subtitle?: string;
  to: string;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onOpen: () => void;
}

export const CommandPalette = ({ open, onClose, onOpen }: CommandPaletteProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<PaletteItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
        else onOpen();
      } else if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose, onOpen]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setResults([]);
      setActiveIndex(0);
      return;
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => clearTimeout(timer);
  }, [open]);

  const navItems = useMemo<PaletteItem[]>(() => {
    const tabs = (user && NAV_BY_ROLE[user.role]) || NAV_BY_ROLE[ROLES.INVESTIGATOR];
    return tabs.map((tab) => ({
      id: `nav-${tab.to}`,
      group: 'NAVIGATION',
      title: tab.label,
      subtitle: tab.to,
      to: tab.to,
    }));
  }, [user]);

  useEffect(() => {
    if (!open) return;

    const trimmed = query.trim();
    if (!trimmed) {
      setResults(navItems);
      setActiveIndex(0);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const requests: [
          Promise<{ data: PaginatedResponse<Case[]> }>,
          Promise<{ data: PaginatedResponse<Evidence[]> }>,
          Promise<{ data: PaginatedResponse<User[]> }> | null,
        ] = [
          api.get('/cases', { params: { search: trimmed, limit: 5 } }),
          api.get('/evidence', { params: { search: trimmed, limit: 5 } }),
          user?.role === ROLES.SUPER_ADMIN
            ? api.get('/users', { params: { search: trimmed, limit: 5 } })
            : null,
        ];

        const [casesRes, evidenceRes, usersRes] = await Promise.all([
          requests[0].catch(() => null),
          requests[1].catch(() => null),
          requests[2] ? requests[2].catch(() => null) : Promise.resolve(null),
        ]);

        if (cancelled) return;

        const next: PaletteItem[] = [];
        for (const c of casesRes?.data.data || []) {
          next.push({
            id: `case-${c._id}`,
            group: 'CASES',
            title: `${c.caseNumber}  ${c.title}`,
            subtitle: c.status,
            to: `/cases/${c._id}`,
          });
        }
        for (const ev of evidenceRes?.data.data || []) {
          next.push({
            id: `ev-${ev._id}`,
            group: 'EVIDENCE',
            title: `${ev.evidenceId}  ${ev.title}`,
            subtitle: ev.status,
            to: `/evidence/${ev._id}`,
          });
        }
        for (const u of usersRes?.data.data || []) {
          next.push({
            id: `user-${u._id}`,
            group: 'USERS',
            title: u.name,
            subtitle: u.role,
            to: '/admin/users',
          });
        }

        setResults(next);
        setActiveIndex(0);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, query, navItems, user?.role]);

  const handleSelect = useCallback(
    (item: PaletteItem) => {
      onClose();
      navigate(item.to);
    },
    [navigate, onClose]
  );

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      handleSelect(results[activeIndex]);
    }
  };

  if (!open) return null;

  const grouped = (['CASES', 'EVIDENCE', 'USERS', 'NAVIGATION'] as const)
    .map((group) => ({
      group,
      items: results.filter((item) => item.group === group),
    }))
    .filter((entry) => entry.items.length > 0);

  const renderIcon = (group: PaletteItem['group']) => {
    if (group === 'CASES') return <FolderKanban className="w-3.5 h-3.5 text-vault-green shrink-0" />;
    if (group === 'EVIDENCE') return <FileSearch className="w-3.5 h-3.5 text-vault-green shrink-0" />;
    if (group === 'USERS') return <UserIcon className="w-3.5 h-3.5 text-vault-green shrink-0" />;
    return <Terminal className="w-3.5 h-3.5 text-vault-green shrink-0" />;
  };

  let runningIdx = -1;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-start justify-center pt-20 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-vault-bg-secondary border border-vault-green/40 rounded-lg shadow-[0_0_30px_rgba(0,255,136,0.12)] overflow-hidden font-mono"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-vault-border bg-vault-bg-tertiary">
          <span className="text-vault-green text-sm">&gt;</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Search cases, evidence, users..."
            className="flex-1 bg-transparent text-sm text-vault-green placeholder:text-vault-text-dim focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="text-vault-text-secondary hover:text-vault-green cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto py-2">
          {loading && (
            <p className="px-4 py-4 text-xs text-vault-text-secondary">
              &gt; SCANNING DATABASE...
            </p>
          )}

          {!loading && grouped.length === 0 && (
            <p className="px-4 py-6 text-center text-xs text-vault-text-dim">
              &gt; NO MATCHING RECORDS FOUND
            </p>
          )}

          {!loading &&
            grouped.map(({ group, items }) => (
              <div key={group} className="mb-2 last:mb-0">
                <div className="px-4 py-1 text-[10px] uppercase tracking-[0.2em] text-vault-text-secondary">
                  {group}
                </div>
                {items.map((item) => {
                  runningIdx += 1;
                  const idx = runningIdx;
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelect(item)}
                      className={`w-full flex items-center justify-between gap-3 px-4 py-2 text-left text-xs transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-vault-green/10 text-vault-green border-l-2 border-vault-green'
                          : 'text-vault-text-primary hover:bg-vault-bg-hover'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0 truncate">
                        {renderIcon(item.group)}
                        <span className="truncate">{item.title}</span>
                      </span>
                      {item.subtitle && (
                        <span className="text-[10px] uppercase text-vault-text-secondary shrink-0">
                          [{item.subtitle}]
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
        </div>

        <div className="px-4 py-2 border-t border-vault-border bg-vault-bg-primary flex items-center justify-between text-[10px] text-vault-text-dim">
          <span>↑↓ NAVIGATE · ENTER SELECT</span>
          <span>ESC CLOSE</span>
        </div>
      </div>
    </div>
  );
};
