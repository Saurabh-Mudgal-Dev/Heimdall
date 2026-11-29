import { Hash, Lock, MessageSquare } from 'lucide-react';
import { Panel } from '../ui/Panel';
import { EmptyState } from '../ui/EmptyState';

export interface ChatRoomItem {
  id: string;
  name: string;
  category: 'DEPT' | 'CASE' | 'OPS';
  subtitle?: string;
  lastMessage?: string;
  unread?: number;
}

interface ChatRoomListProps {
  rooms: ChatRoomItem[];
  activeRoom: string;
  onSelectRoom: (roomId: string) => void;
}

export const ChatRoomList = ({ rooms, activeRoom, onSelectRoom }: ChatRoomListProps) => (
  <Panel title="Encrypted Channels" icon={MessageSquare} className="h-full flex flex-col" bodyClassName="p-0 flex-1 overflow-y-auto">
    {rooms.length === 0 ? (
      <EmptyState message="No channels available" hint="Join a case or department" />
    ) : (
      <div className="divide-y divide-vault-border/50">
        {rooms.map((room) => {
          const active = room.id === activeRoom;
          return (
            <button
              key={room.id}
              type="button"
              onClick={() => onSelectRoom(room.id)}
              className={`w-full text-left px-3.5 py-3 transition-colors cursor-pointer ${
                active
                  ? 'bg-vault-green/10 border-l-2 border-l-vault-green'
                  : 'hover:bg-vault-bg-hover'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {room.category === 'DEPT' ? (
                    <Lock className="w-3.5 h-3.5 text-vault-green shrink-0" />
                  ) : (
                    <Hash className="w-3.5 h-3.5 text-vault-green/80 shrink-0" />
                  )}
                  <span
                    className={`font-mono text-xs truncate ${
                      active ? 'text-vault-green' : 'text-vault-text-primary'
                    }`}
                  >
                    {room.name}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 rounded bg-vault-bg-tertiary border border-vault-border text-vault-text-secondary">
                    {room.category}
                  </span>
                  {room.unread !== undefined && room.unread > 0 && (
                    <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-vault-green text-black font-mono text-[10px] leading-[18px] text-center font-semibold">
                      {room.unread > 99 ? '99+' : room.unread}
                    </span>
                  )}
                </div>
              </div>

              {(room.lastMessage || room.subtitle) && (
                <p className="font-mono text-[11px] text-vault-text-secondary truncate mt-1 pl-5">
                  {room.lastMessage || room.subtitle}
                </p>
              )}
            </button>
          );
        })}
      </div>
    )}
  </Panel>
);
