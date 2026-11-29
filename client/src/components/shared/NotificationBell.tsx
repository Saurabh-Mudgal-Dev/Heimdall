import { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSocket } from '../../hooks/useSocket';
import type { SocketNotification } from '../../context/SocketContext';
import { formatRelativeTime } from '../../utils/formatters';

const TYPE_CLASSES: Record<string, string> = {
  info: 'border-l-vault-info',
  warning: 'border-l-vault-warning',
  alert: 'border-l-vault-danger',
};

export const NotificationBell = () => {
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useSocket();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const handleSelect = (notification: SocketNotification) => {
    markNotificationRead(notification.id);
    setOpen(false);
    if (notification.link) navigate(notification.link);
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-label="Notifications"
        className="relative p-2 text-vault-text-secondary hover:text-vault-green transition-colors cursor-pointer"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute top-0.5 right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-vault-danger text-black font-mono text-[9px] leading-[15px] text-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-vault-bg-secondary border border-vault-border rounded-lg shadow-[0_0_20px_rgba(0,0,0,0.6)] z-[90] overflow-hidden">
          <div className="px-3 py-2 border-b border-vault-border flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-vault-text-secondary">
            <span>Notifications ({unreadCount})</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="text-vault-green hover:underline cursor-pointer"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-vault-border/50">
            {notifications.length === 0 && (
              <p className="px-3 py-6 text-center font-mono text-[11px] text-vault-text-dim">
                No notifications
              </p>
            )}

            {notifications.map((notification) => (
              <button
                key={notification.id}
                type="button"
                onClick={() => handleSelect(notification)}
                className={`w-full text-left px-3 py-2 border-l-2 hover:bg-vault-bg-hover transition-colors cursor-pointer ${
                  TYPE_CLASSES[notification.type] || 'border-l-vault-border'
                } ${notification.read ? 'opacity-60' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-vault-text-primary">
                    {notification.title}
                  </span>
                  <span className="font-mono text-[9px] text-vault-text-dim shrink-0">
                    {formatRelativeTime(notification.timestamp)}
                  </span>
                </div>
                <p className="text-xs text-vault-text-secondary mt-0.5 break-words">
                  {notification.message}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
