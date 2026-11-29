import type { ReactNode } from 'react';

interface TerminalTextProps {
  children: ReactNode;
  prefix?: string | false;
  muted?: boolean;
  className?: string;
}

export const TerminalText = ({
  children,
  prefix = '>',
  muted = false,
  className = '',
}: TerminalTextProps) => (
  <p
    className={`font-mono text-sm ${muted ? 'text-vault-text-secondary' : 'text-vault-text-primary'} ${className}`}
  >
    {prefix && <span className="text-vault-green mr-1">{prefix}</span>}
    {children}
  </p>
);
