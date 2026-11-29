import { Modal } from './Modal';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog = ({
  isOpen,
  title,
  message,
  confirmLabel = 'CONFIRM',
  cancelLabel = 'CANCEL',
  loading = false,
  danger = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) => (
  <Modal
    isOpen={isOpen}
    onClose={onCancel}
    title={title}
    className="max-w-md"
    footer={
      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="font-mono text-xs uppercase tracking-widest px-3 py-1.5 rounded border border-vault-border text-vault-text-secondary hover:text-vault-text-primary hover:border-vault-text-secondary transition-colors disabled:opacity-50"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className={`font-mono text-xs uppercase tracking-widest px-3 py-1.5 rounded border transition-colors disabled:opacity-50 ${
            danger
              ? 'bg-vault-danger/10 border-vault-danger/50 text-vault-danger hover:bg-vault-danger/20'
              : 'bg-vault-green-dark border-vault-green-dim text-vault-green hover:bg-vault-green/15'
          }`}
        >
          {loading ? 'WORKING...' : confirmLabel}
        </button>
      </div>
    }
  >
    <p className="text-sm text-vault-text-primary">{message}</p>
  </Modal>
);
