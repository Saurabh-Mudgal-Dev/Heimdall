import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  className = 'max-w-lg',
}: ModalProps) => {
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${className} bg-vault-bg-secondary border border-vault-border rounded-lg relative overflow-hidden shadow-[0_0_25px_rgba(0,255,136,0.08)]`}
      >
        <div className="absolute top-0 left-0 w-3 h-3 border-t border-l border-vault-green/40" />
        <div className="absolute top-0 right-0 w-3 h-3 border-t border-r border-vault-green/40" />
        <div className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-vault-green/40" />
        <div className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-vault-green/40" />

        <div className="flex items-center justify-between px-4 py-2 border-b border-vault-border">
          <span className="font-mono text-xs uppercase tracking-[0.15em] text-vault-text-primary">
            {title}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="text-vault-text-secondary hover:text-vault-green transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4">{children}</div>

        {footer && <div className="px-4 py-3 border-t border-vault-border">{footer}</div>}
      </div>
    </div>
  );
};
