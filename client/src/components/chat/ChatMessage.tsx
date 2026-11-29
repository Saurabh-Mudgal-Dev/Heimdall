import { ROLE_LABELS } from '../../utils/constants';
import { formatRelativeTime } from '../../utils/formatters';
import type { ChatMessage as ChatMessageType } from '../../types';

interface ChatMessageProps {
  message: ChatMessageType;
  isOwn: boolean;
}

export const ChatMessage = ({ message, isOwn }: ChatMessageProps) => {
  if (message.type === 'system' || message.type === 'alert') {
    return (
      <div className="py-1.5 text-center">
        <span
          className={`inline-block font-mono text-[11px] italic px-3 py-1 rounded border ${
            message.type === 'alert'
              ? 'text-vault-danger border-red-900/50 bg-red-950/20'
              : 'text-vault-text-dim border-vault-border/60 bg-vault-bg-tertiary/40'
          }`}
        >
          // {message.message}
        </span>
      </div>
    );
  }

  return (
    <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
      <div
        className={`max-w-[80%] sm:max-w-[70%] rounded-lg px-3.5 py-2.5 border ${
          isOwn
            ? 'bg-vault-green/10 border-vault-green/30'
            : 'bg-vault-bg-tertiary border-vault-border'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2 mb-1 font-mono text-[10px]">
          <span className={isOwn ? 'text-vault-green' : 'text-vault-text-primary'}>
            {message.sender?.name || 'Operator'}
          </span>
          {message.sender?.role && (
            <span className="uppercase px-1.5 py-0.5 rounded bg-vault-bg-primary border border-vault-border text-vault-text-secondary text-[9px]">
              {ROLE_LABELS[message.sender.role] || message.sender.role}
            </span>
          )}
          <span className="text-vault-text-dim">{formatRelativeTime(message.createdAt)}</span>
        </div>

        <p className="text-xs sm:text-sm text-vault-text-primary whitespace-pre-wrap break-words">
          {message.message}
        </p>
      </div>
    </div>
  );
};
