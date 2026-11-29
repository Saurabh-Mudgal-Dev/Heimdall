import { Link } from 'react-router-dom';
import { Terminal } from 'lucide-react';
import { CornerBorder } from '../components/ui/CornerBorder';

export const NotFoundPage = () => (
  <div className="min-h-full bg-vault-bg-primary vault-grid-bg flex items-center justify-center p-6">
    <CornerBorder
      className="w-full max-w-md bg-vault-bg-secondary border border-vault-border rounded-lg shadow-[0_0_20px_rgba(0,255,136,0.06)]"
      bodyClassName="p-6 space-y-4 font-mono"
    >
      <div className="flex items-center gap-2.5 text-vault-danger border-b border-vault-border pb-3">
        <Terminal className="w-4 h-4" />
        <h1 className="text-sm uppercase tracking-[0.2em]">ERROR 404 // ACCESS DENIED</h1>
      </div>
      <p className="text-xs text-vault-text-secondary">
        &gt; ACCESS POINT NOT FOUND IN HEIMDALL NETWORK.
      </p>
      <Link
        to="/"
        className="inline-block px-4 py-2 rounded border border-vault-green text-vault-green text-xs uppercase tracking-widest hover:bg-vault-green/10 transition-colors"
      >
        RETURN TO OPERATIONS
      </Link>
    </CornerBorder>
  </div>
);
