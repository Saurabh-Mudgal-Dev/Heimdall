import { useEffect, useMemo, useState } from 'react';
import { Activity } from 'lucide-react';
import { Panel } from '../ui/Panel';
import { EmptyState } from '../ui/EmptyState';
import { connectSocket } from '../../services/socket';
import { formatRelativeTime } from '../../utils/formatters';
import type { ActivityEvent } from '../../types';

interface ActivityFeedProps {
  events?: ActivityEvent[];
  title?: string;
  className?: string;
}

interface FeedItem extends ActivityEvent {
  id: string;
  live: boolean;
}

const toItem = (event: ActivityEvent, index: number): FeedItem => ({
  ...event,
  id: `${event.timestamp}-${event.entityId || event.entity}-${index}`,
  live: false,
});

export const ActivityFeed = ({
  events = [],
  title = 'Activity Stream',
  className = '',
}: ActivityFeedProps) => {
  const [liveEvents, setLiveEvents] = useState<FeedItem[]>([]);

  useEffect(() => {
    if (!localStorage.getItem('accessToken')) return;

    const socket = connectSocket();
    const handleActivity = (event: ActivityEvent) => {
      setLiveEvents((previous) =>
        [{ ...event, id: `${event.timestamp}-${Math.random()}`, live: true }, ...previous].slice(0, 50)
      );
    };

    socket.on('activity_update', handleActivity);
    return () => {
      socket.off('activity_update', handleActivity);
    };
  }, []);

  const items = useMemo(
    () => [...liveEvents, ...events.map(toItem)],
    [liveEvents, events]
  );

  return (
    <Panel title={title} icon={Activity} className={className} bodyClassName="p-0">
      <div className="max-h-80 overflow-y-auto divide-y divide-vault-border/50">
        {items.length === 0 && <EmptyState message="No activity yet" hint="Events appear as they happen" />}

        {items.map((item) => (
          <div
            key={item.id}
            className={`px-4 py-2.5 flex items-start gap-3 ${item.live ? 'flash-new' : ''}`}
          >
            <span
              className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                item.live ? 'bg-vault-green animate-pulse' : 'bg-vault-text-dim'
              }`}
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm text-vault-text-primary break-words">{item.message}</p>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <span className="font-mono text-[10px] text-vault-text-dim">
                  {formatRelativeTime(item.timestamp)}
                </span>
                {item.performedBy?.name && (
                  <span className="font-mono text-[10px] text-vault-text-secondary">
                    {item.performedBy.name}
                    {item.performedBy.role ? ` · ${item.performedBy.role}` : ''}
                  </span>
                )}
                {item.entity && (
                  <span className="font-mono text-[10px] uppercase tracking-wider text-vault-green/60">
                    {item.entity}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
};
