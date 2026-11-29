interface StatCardProps {
  value: string | number;
  label: string;
  trend?: string;
  trendUp?: boolean;
  className?: string;
}

export const StatCard = ({ value, label, trend, trendUp = true, className = '' }: StatCardProps) => (
  <div
    className={`bg-vault-bg-secondary border border-vault-border rounded-lg p-4 border-l-2 border-l-vault-green ${className}`}
  >
    <div className="font-mono text-2xl text-vault-green leading-none">{value}</div>
    <div className="font-mono text-[10px] uppercase tracking-widest text-vault-text-secondary mt-1">
      {label}
    </div>
    {trend && (
      <div className={`font-mono text-xs mt-2 ${trendUp ? 'text-vault-green' : 'text-vault-danger'}`}>
        {trendUp ? '▲' : '▼'} {trend}
      </div>
    )}
  </div>
);
