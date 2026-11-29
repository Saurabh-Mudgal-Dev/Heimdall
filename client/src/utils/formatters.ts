export const truncateHash = (hash: string, len = 8) =>
  hash ? `${hash.slice(0, len)}...${hash.slice(-6)}` : '';

export const formatDate = (date: string) => {
  if (!date) return '—';
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? '—' : parsed.toLocaleString();
};

export const formatRelativeTime = (date: string) => {
  if (!date) return '—';
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return '—';

  const seconds = Math.floor((Date.now() - parsed.getTime()) / 1000);

  if (seconds < 0) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} d ago`;

  const months = Math.floor(days / 30);
  if (months < 12) return `${months} mo ago`;

  return `${Math.floor(months / 12)} y ago`;
};

export const formatFileSize = (size?: string) => size || '—';

export const formatConfidence = (confidence?: number | null) =>
  confidence === null || confidence === undefined ? '—' : `${Math.round(confidence * 100)}%`;
