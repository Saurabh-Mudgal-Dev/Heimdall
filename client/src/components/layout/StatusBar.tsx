import { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useSocket } from '../../hooks/useSocket';
import { ROLE_LABELS } from '../../utils/constants';

const formatClock = (date: Date) => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

export const StatusBar = () => {
  const { user } = useAuth();
  const { connected } = useSocket();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <footer className="shrink-0 h-8 bg-vault-bg-primary border-t border-vault-border px-4 sm:px-5 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          {connected ? (
            <span className="pulse-dot" />
          ) : (
            <span className="w-2 h-2 rounded-full bg-vault-warning" />
          )}
          <span className={connected ? 'text-vault-green' : 'text-vault-warning'}>
            {connected ? 'SECURE CONNECTION' : 'LINK STANDBY'}
          </span>
        </div>
        <span className="hidden sm:inline text-vault-text-dim">|</span>
        <span className="hidden sm:inline text-vault-text-dim">AES-256 VAULT</span>
      </div>

      <div className="hidden md:block text-vault-text-primary">{formatClock(now)}</div>

      <div className="flex items-center gap-3">
        <span>
          ROLE:{' '}
          <span className="text-vault-green">
            {user ? ROLE_LABELS[user.role] || user.role : 'GUEST'}
          </span>
        </span>
        {user && (
          <>
            <span className="text-vault-text-dim">·</span>
            <span>
              CLEARANCE: <span className="text-vault-green">LEVEL {user.clearanceLevel}</span>
            </span>
          </>
        )}
      </div>
    </footer>
  );
};
