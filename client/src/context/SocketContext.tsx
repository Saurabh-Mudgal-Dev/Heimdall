import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Socket } from 'socket.io-client';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { connectSocket, disconnectSocket } from '../services/socket';
import type { ActivityEvent, NotificationPayload } from '../types';

export interface SocketNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'alert' | string;
  link?: string;
  timestamp: string;
  read: boolean;
}

interface RawServerNotification extends Partial<NotificationPayload> {
  entity?: string;
  entityId?: string;
  timestamp?: string;
}

export interface SocketContextValue {
  socket: Socket | null;
  connected: boolean;
  activityEvents: ActivityEvent[];
  notifications: SocketNotification[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const deriveLink = (entity?: string, entityId?: string): string | undefined => {
  if (!entity || !entityId) return undefined;
  if (entity === 'Case') return `/cases/${entityId}`;
  if (entity === 'Evidence') return `/evidence/${entityId}`;
  if (entity === 'WarrantRequest') return '/warrants';
  if (entity === 'ForensicReport') return '/reports';
  return undefined;
};

const normalizeNotification = (payload: RawServerNotification): SocketNotification => {
  const rawType = payload.type || 'info';
  const title =
    payload.title ||
    (payload.entity ? payload.entity.replace(/([A-Z])/g, ' $1').trim() : rawType.replace(/_/g, ' '));
  const link = payload.link || deriveLink(payload.entity, payload.entityId);

  return {
    id: `${Date.now()}-${Math.random()}`,
    title,
    message: payload.message || 'New system notification',
    type: ['info', 'warning', 'alert'].includes(rawType) ? rawType : 'info',
    link,
    timestamp: payload.timestamp || new Date().toISOString(),
    read: false,
  };
};

export const SocketContext = createContext<SocketContextValue | undefined>(undefined);

export function SocketProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [activityEvents, setActivityEvents] = useState<ActivityEvent[]>([]);
  const [notifications, setNotifications] = useState<SocketNotification[]>([]);

  useEffect(() => {
    if (!isAuthenticated) {
      disconnectSocket();
      setSocket(null);
      setConnected(false);
      setActivityEvents([]);
      setNotifications([]);
      return;
    }

    const instance = connectSocket();
    setSocket(instance);
    setConnected(instance.connected);

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    const onActivity = (event: ActivityEvent) => {
      setActivityEvents((prev) => [event, ...prev].slice(0, 50));
      if (event.type === 'EVIDENCE_FLAGGED' || event.type === 'CUSTODY_SEALED') {
        toast(event.message);
      }
    };

    const onNotification = (payload: RawServerNotification) => {
      const item = normalizeNotification(payload);
      setNotifications((prev) => [item, ...prev].slice(0, 25));

      if (item.type === 'alert') {
        toast.error(`${item.title}: ${item.message}`);
      } else {
        toast(`${item.title}: ${item.message}`);
      }
    };

    const onSystemAlert = (payload: { message: string }) => {
      toast.error(`SYSTEM ALERT: ${payload.message}`);
    };

    instance.on('connect', onConnect);
    instance.on('disconnect', onDisconnect);
    instance.on('activity_update', onActivity);
    instance.on('notification', onNotification);
    instance.on('system_alert', onSystemAlert);

    return () => {
      instance.off('connect', onConnect);
      instance.off('disconnect', onDisconnect);
      instance.off('activity_update', onActivity);
      instance.off('notification', onNotification);
      instance.off('system_alert', onSystemAlert);
    };
  }, [isAuthenticated]);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications]
  );

  const value = useMemo<SocketContextValue>(
    () => ({
      socket,
      connected,
      activityEvents,
      notifications,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
    }),
    [
      socket,
      connected,
      activityEvents,
      notifications,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
    ]
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}
