import { useMemo } from 'react';
import { Activity } from 'lucide-react';
import { Panel } from '../ui/Panel';
import { EmptyState } from '../ui/EmptyState';
import { useSocket } from '../../hooks/useSocket';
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

export const ActivityFeed = ({
  events = [],
  title = 'Activity Stream',
  className = '',
}: ActivityFeedProps) => {
  const { activityEvents } = useSocket();

  const items = useMemo<FeedItem[]>(() => {
    const live = activityEvents.map((event, index) => ({
      ...event,
      id: `live-${event.timestamp}-${event.entityId}-${index}`,
      live: true,
    }));
    const seeded = events.map((event, index) => ({
      ...event,
      id: `seed-${event.timestamp}-${event.entityId}-${index}`,
      live: false,
    }));
    return [...live, ...seeded].slice(0, 50);
  }, [activityEvents, events]);

  return (
    <Panel title={title} icon={Activity} className={className} bodyClassName="p-0">
      <div className="max-h-[340px] overflow-y-auto divide-y divide-vault-border/50">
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
              <div className="flex flex-wrap items-center gap-2.5 mt-1">
                <span className="font-mono text-[11px] text-vault-text-dim">
                  {formatRelativeTime(item.timestamp)}
                </span>
                {item.performedBy?.name && (
                  <span className="font-mono text-[11px] text-vault-text-secondary">
                    {item.performedBy.name}
                    {item.performedBy.role ? ` · ${item.performedBy.role}` : ''}
                  </span>
                )}
                {item.entity && (
                  <span className="font-mono text-[11px] uppercase tracking-wider text-vault-green/60">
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
