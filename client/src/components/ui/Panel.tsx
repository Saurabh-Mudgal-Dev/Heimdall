import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface PanelProps {
  title: string;
  icon?: LucideIcon;
  headerRight?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

export const Panel = ({
  title,
  icon: Icon,
  headerRight,
  children,
  className = '',
  bodyClassName = 'p-4',
}: PanelProps) => (
  <div
    className={`bg-vault-bg-secondary border border-vault-border rounded-lg relative overflow-hidden shadow-[0_0_15px_rgba(0,255,136,0.05)] ${className}`}
  >
    <div className="absolute top-0 left-0 w-3 h-3 border-t border-l border-vault-green/40 pointer-events-none" />
    <div className="absolute top-0 right-0 w-3 h-3 border-t border-r border-vault-green/40 pointer-events-none" />
    <div className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-vault-green/40 pointer-events-none" />
    <div className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-vault-green/40 pointer-events-none" />

    <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-vault-border">
      <div className="flex items-center gap-2 min-w-0">
        {Icon && <Icon className="w-3.5 h-3.5 text-vault-green shrink-0" />}
        <span className="font-mono text-xs uppercase tracking-[0.15em] text-vault-text-primary truncate">
          {title}
        </span>
      </div>
      {headerRight && <div className="shrink-0">{headerRight}</div>}
    </div>

    <div className={bodyClassName}>{children}</div>
  </div>
);
