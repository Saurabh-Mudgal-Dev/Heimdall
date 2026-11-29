import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Socket } from 'socket.io-client';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { connectSocket, disconnectSocket } from '../services/socket';
import type { ActivityEvent, NotificationPayload } from '../types';

export interface SocketNotification extends NotificationPayload {
  id: string;
  timestamp: string;
  read: boolean;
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
    };

    const onNotification = (payload: NotificationPayload) => {
      const item: SocketNotification = {
        ...payload,
        id: `${Date.now()}-${Math.random()}`,
        timestamp: new Date().toISOString(),
        read: false,
      };
      setNotifications((prev) => [item, ...prev].slice(0, 25));

      if (payload.type === 'alert') {
        toast.error(`${payload.title}: ${payload.message}`);
      } else {
        toast(`${payload.title}: ${payload.message}`);
      }
    };

    const onSystemAlert = (payload: { message: string; severity?: string }) => {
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
