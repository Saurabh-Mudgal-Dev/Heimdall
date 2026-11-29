import type { LucideIcon } from 'lucide-react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  message?: string;
  hint?: string;
  icon?: LucideIcon;
  className?: string;
}

export const EmptyState = ({
  message = 'No data found',
  hint,
  icon: Icon = Inbox,
  className = '',
}: EmptyStateProps) => (
  <div className={`flex flex-col items-center justify-center gap-2 py-10 text-center ${className}`}>
    <Icon className="w-8 h-8 text-vault-text-dim" />
    <p className="font-mono text-xs uppercase tracking-widest text-vault-text-secondary">{message}</p>
    {hint && <p className="font-mono text-[11px] text-vault-text-dim">{hint}</p>}
  </div>
);
