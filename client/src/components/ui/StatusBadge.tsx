import { STATUS_LABELS } from '../../utils/constants';

const STATUS_CLASSES: Record<string, string> = {
  verified: 'bg-vault-green-dark text-vault-green border-vault-green-dim',
  approved: 'bg-vault-green-dark text-vault-green border-vault-green-dim',
  reviewed: 'bg-vault-green-dark text-vault-green border-vault-green-dim',
  open: 'bg-vault-green-dark text-vault-green border-vault-green-dim',
  review: 'bg-yellow-900/30 text-yellow-400 border-yellow-800',
  under_review: 'bg-yellow-900/30 text-yellow-400 border-yellow-800',
  under_investigation: 'bg-yellow-900/30 text-yellow-400 border-yellow-800',
  pending_review: 'bg-yellow-900/30 text-yellow-400 border-yellow-800',
  pending: 'bg-yellow-900/30 text-yellow-400 border-yellow-800',
  flagged: 'bg-red-900/30 text-red-400 border-red-800',
  rejected: 'bg-red-900/30 text-red-400 border-red-800',
  denied: 'bg-red-900/30 text-red-400 border-red-800',
  expired: 'bg-red-900/30 text-red-400 border-red-800',
  tampered: 'bg-red-900/30 text-red-400 border-red-800',
  ingested: 'bg-blue-900/30 text-blue-400 border-blue-800',
  submitted: 'bg-blue-900/30 text-blue-400 border-blue-800',
  closed: 'bg-vault-bg-tertiary text-vault-text-secondary border-vault-border',
  archived: 'bg-vault-bg-tertiary text-vault-text-dim border-vault-border',
  draft: 'bg-vault-bg-tertiary text-vault-text-secondary border-vault-border',
  sealed: 'bg-purple-900/30 text-purple-400 border-purple-800',
};

interface StatusBadgeProps {
  status: string;
  label?: string;
  className?: string;
}

export const StatusBadge = ({ status, label, className = '' }: StatusBadgeProps) => {
  const classes =
    STATUS_CLASSES[status] || 'bg-vault-bg-tertiary text-vault-text-secondary border-vault-border';
  const text = label || STATUS_LABELS[status] || status.replace(/_/g, ' ');

  return (
    <span
      className={`inline-flex items-center font-mono text-[11px] uppercase tracking-wider px-2.5 py-0.5 rounded border ${classes} ${className}`}
    >
      {text}
    </span>
  );
};
