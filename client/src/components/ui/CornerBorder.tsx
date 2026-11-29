import type { ReactNode } from 'react';

interface CornerBorderProps {
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

export const CornerBorder = ({
  children,
  className = '',
  bodyClassName = 'p-4',
}: CornerBorderProps) => (
  <div className={`relative ${className}`}>
    <div className="absolute top-0 left-0 w-3 h-3 border-t border-l border-vault-green/40 pointer-events-none" />
    <div className="absolute top-0 right-0 w-3 h-3 border-t border-r border-vault-green/40 pointer-events-none" />
    <div className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-vault-green/40 pointer-events-none" />
    <div className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-vault-green/40 pointer-events-none" />
    <div className={bodyClassName}>{children}</div>
  </div>
);
