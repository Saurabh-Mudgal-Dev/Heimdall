interface LoadingSpinnerProps {
  label?: string;
  className?: string;
}

export const LoadingSpinner = ({ label = 'LOADING', className = '' }: LoadingSpinnerProps) => (
  <div className={`flex items-center justify-center gap-3 py-6 ${className}`}>
    <div className="w-5 h-5 rounded-full border-2 border-vault-green/20 border-t-vault-green animate-spin" />
    <span className="font-mono text-xs uppercase tracking-widest text-vault-text-secondary">
      {label}
    </span>
  </div>
);
