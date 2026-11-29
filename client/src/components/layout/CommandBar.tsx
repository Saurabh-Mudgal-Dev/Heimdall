import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  Building2,
  ChevronDown,
  FileSearch,
  FileText,
  FolderKanban,
  LayoutGrid,
  LogOut,
  MessageSquare,
  Scale,
  ScrollText,
  Search,
  ShieldCheck,
  Terminal,
  User as UserIcon,
  Users,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_LABELS, ROLES } from '../../utils/constants';
import { NotificationBell } from '../shared/NotificationBell';

export interface NavTab {
  label: string;
  to: string;
  icon: LucideIcon;
  matchPrefixes?: string[];
}

export const NAV_BY_ROLE: Record<string, NavTab[]> = {
  [ROLES.SUPER_ADMIN]: [
    { label: 'OPERATIONS', to: '/', icon: LayoutGrid },
    { label: 'USERS', to: '/admin/users', icon: Users },
    { label: 'DEPARTMENTS', to: '/admin/departments', icon: Building2 },
    { label: 'AUDIT LOGS', to: '/audit-logs', icon: ScrollText },
    { label: 'CHAT', to: '/chat', icon: MessageSquare },
  ],
  [ROLES.INVESTIGATOR]: [
    { label: 'OPERATIONS', to: '/', icon: LayoutGrid },
    { label: 'CASES', to: '/cases', icon: FolderKanban },
    { label: 'EVIDENCE', to: '/evidence', icon: FileSearch },
    { label: 'WARRANTS', to: '/warrants', icon: Scale },
    { label: 'CHAT', to: '/chat', icon: MessageSquare },
  ],
  [ROLES.PROSECUTOR]: [
    { label: 'OPERATIONS', to: '/', icon: LayoutGrid },
    { label: 'CASES', to: '/cases', icon: FolderKanban },
    { label: 'EVIDENCE', to: '/evidence', icon: FileSearch },
    { label: 'WARRANTS', to: '/warrants', icon: Scale },
    { label: 'REPORTS', to: '/reports', icon: FileText },
    { label: 'CHAT', to: '/chat', icon: MessageSquare },
  ],
  [ROLES.FORENSIC_ANALYST]: [
    { label: 'OPERATIONS', to: '/', icon: LayoutGrid },
    { label: 'EVIDENCE', to: '/evidence', icon: FileSearch },
    { label: 'ANALYSIS', to: '/analysis', icon: Activity },
    { label: 'CUSTODY', to: '/custody', icon: ShieldCheck },
    { label: 'REPORTS', to: '/reports', icon: FileText },
    { label: 'CHAT', to: '/chat', icon: MessageSquare },
  ],
};

interface CommandBarProps {
  onOpenPalette: () => void;
}

export const CommandBar = ({ onOpenPalette }: CommandBarProps) => {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const tabs = (user && NAV_BY_ROLE[user.role]) || NAV_BY_ROLE[ROLES.INVESTIGATOR];

  const isTabActive = (tab: NavTab) => {
    if (tab.to === '/') return pathname === '/';
    if (pathname === tab.to || pathname.startsWith(`${tab.to}/`)) return true;
    return tab.matchPrefixes?.some((prefix) => pathname.startsWith(prefix)) ?? false;
  };

  return (
    <header className="shrink-0 bg-vault-bg-secondary/95 border-b border-vault-border px-4 sm:px-5 py-2.5 flex items-center justify-between gap-4 z-30">
      <div className="flex items-center gap-6 min-w-0">
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-8 h-8 rounded border border-vault-green/40 bg-vault-green-dark flex items-center justify-center shadow-[0_0_10px_rgba(0,255,136,0.18)] group-hover:border-vault-green transition-colors">
            <Terminal className="w-4 h-4 text-vault-green" />
          </div>
          <span className="font-mono text-sm uppercase tracking-[0.22em] text-vault-green">
            ◈ HEIMDALL
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-2 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = isTabActive(tab);
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className={`inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest px-3.5 py-2 border rounded transition-all whitespace-nowrap ${
                  active
                    ? 'border-vault-green text-vault-green bg-vault-green/5 shadow-[0_0_10px_rgba(0,255,136,0.1)]'
                    : 'border-vault-border text-vault-text-secondary hover:border-vault-green/50 hover:text-vault-green/80'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onOpenPalette}
          className="flex items-center gap-3 px-3 py-1.5 rounded bg-vault-bg-tertiary border border-vault-border hover:border-vault-green/50 text-vault-text-secondary hover:text-vault-text-primary transition-colors cursor-pointer"
        >
          <Search className="w-3.5 h-3.5 text-vault-green" />
          <span className="hidden sm:inline font-mono text-xs">
            Search case, hash, artifact...
          </span>
          <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-vault-bg-primary border border-vault-border text-vault-text-secondary">
            Ctrl + K
          </kbd>
        </button>

        <NotificationBell />

        {user && (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center gap-2.5 pl-2.5 pr-2 py-1.5 rounded bg-vault-bg-tertiary border border-vault-border hover:border-vault-green/50 transition-colors cursor-pointer"
            >
              <div className="w-6 h-6 rounded bg-vault-green-dark border border-vault-green-dim flex items-center justify-center">
                <UserIcon className="w-3.5 h-3.5 text-vault-green" />
              </div>
              <div className="hidden md:block text-left">
                <p className="font-mono text-xs text-vault-text-primary leading-none">{user.name}</p>
                <p className="font-mono text-[9px] uppercase tracking-wider text-vault-green mt-0.5 leading-none">
                  {ROLE_LABELS[user.role] || user.role}
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-vault-text-secondary" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-full mt-2 w-60 bg-vault-bg-secondary border border-vault-border rounded-lg shadow-[0_0_20px_rgba(0,0,0,0.7)] z-50 overflow-hidden font-mono">
                <div className="px-3.5 py-3 border-b border-vault-border space-y-1">
                  <p className="text-xs text-vault-text-primary truncate">{user.name}</p>
                  <p className="text-[11px] text-vault-text-secondary truncate">{user.email}</p>
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-vault-green-dark text-vault-green border border-vault-green-dim">
                      {ROLE_LABELS[user.role] || user.role}
                    </span>
                    <span className="text-[10px] text-vault-text-dim">
                      LVL {user.clearanceLevel}
                    </span>
                  </div>
                </div>

                <div className="lg:hidden border-b border-vault-border py-1">
                  {tabs.map((tab) => (
                    <Link
                      key={tab.to}
                      to={tab.to}
                      onClick={() => setMenuOpen(false)}
                      className="block px-3.5 py-1.5 text-[11px] uppercase tracking-wider text-vault-text-secondary hover:bg-vault-bg-hover hover:text-vault-green"
                    >
                      {tab.label}
                    </Link>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2 px-3.5 py-2.5 text-xs uppercase tracking-wider text-vault-danger hover:bg-red-950/30 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Terminate Session
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
