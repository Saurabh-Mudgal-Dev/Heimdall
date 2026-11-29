import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../hooks/useSocket';
import { getCases } from '../services/caseService';
import { getDepartments } from '../services/departmentService';
import { CASE_ROOM, DEPT_ROOM, ROLES } from '../utils/constants';
import { ChatRoomList } from '../components/chat/ChatRoomList';
import type { ChatRoomItem } from '../components/chat/ChatRoomList';
import { ChatPanel } from '../components/chat/ChatPanel';
import { Panel } from '../components/ui/Panel';
import { EmptyState } from '../components/ui/EmptyState';
import type { Case, ChatMessage, Department } from '../types';

export const ChatPage = () => {
  const { room: roomParam } = useParams<{ room: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket } = useSocket();

  const [cases, setCases] = useState<Case[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [unreadMap, setUnreadMap] = useState<Record<string, number>>({});
  const [lastMsgMap, setLastMsgMap] = useState<Record<string, string>>({});

  useEffect(() => {
    getCases({ limit: 50 })
      .then((res) => setCases(res.data.data || []))
      .catch(() => setCases([]));

    if (user?.role === ROLES.SUPER_ADMIN) {
      getDepartments({ status: 'active' })
        .then((res) => setDepartments(res.data.data || []))
        .catch(() => setDepartments([]));
    }
  }, [user?.role]);

  const rooms = useMemo<ChatRoomItem[]>(() => {
    const items: ChatRoomItem[] = [
      {
        id: 'ops-command',
        name: 'OPS // COMMAND',
        category: 'OPS',
        subtitle: 'Inter-department coordination',
      },
    ];

    if (user?.role === ROLES.SUPER_ADMIN && departments.length > 0) {
      departments.forEach((d) => {
        const id = DEPT_ROOM(d.code);
        items.push({
          id,
          name: `${d.code} // ${d.name}`,
          category: 'DEPT',
          subtitle: 'Department channel',
        });
      });
    } else if (user?.department?.code) {
      const id = DEPT_ROOM(user.department.code);
      items.push({
        id,
        name: `${user.department.code} // ${user.department.name}`,
        category: 'DEPT',
        subtitle: 'Department channel',
      });
    }

    cases.forEach((c) => {
      items.push({
        id: CASE_ROOM(c._id),
        name: `${c.caseNumber}`,
        category: 'CASE',
        subtitle: c.title,
      });
    });

    return items.map((item) => ({
      ...item,
      lastMessage: lastMsgMap[item.id],
      unread: unreadMap[item.id] || 0,
    }));
  }, [user, departments, cases, lastMsgMap, unreadMap]);

  const activeRoom = roomParam || rooms[0]?.id || '';

  useEffect(() => {
    if (!roomParam && rooms.length > 0) {
      navigate(`/chat/${encodeURIComponent(rooms[0].id)}`, { replace: true });
    }
  }, [roomParam, rooms, navigate]);

  useEffect(() => {
    if (!activeRoom) return;
    setUnreadMap((prev) => (prev[activeRoom] ? { ...prev, [activeRoom]: 0 } : prev));
  }, [activeRoom]);

  useEffect(() => {
    if (!socket) return;

    const handleIncoming = (msg: ChatMessage) => {
      setLastMsgMap((prev) => ({
        ...prev,
        [msg.room]: `${msg.sender?.name || 'Agent'}: ${msg.message}`,
      }));
      if (msg.room !== activeRoom) {
        setUnreadMap((prev) => ({
          ...prev,
          [msg.room]: (prev[msg.room] || 0) + 1,
        }));
      }
    };

    socket.on('new_message', handleIncoming);
    return () => {
      socket.off('new_message', handleIncoming);
    };
  }, [socket, activeRoom]);

  const activeMeta = rooms.find((r) => r.id === activeRoom);

  return (
    <div className="p-4 h-[calc(100vh-96px)] flex flex-col md:flex-row gap-3 min-h-[480px]">
      <div className="w-full md:w-[300px] shrink-0 h-56 md:h-full">
        <ChatRoomList
          rooms={rooms}
          activeRoom={activeRoom}
          onSelectRoom={(id) => navigate(`/chat/${encodeURIComponent(id)}`)}
        />
      </div>

      <div className="flex-1 min-w-0 h-full">
        {activeRoom ? (
          <ChatPanel room={activeRoom} roomLabel={activeMeta?.name || activeRoom} />
        ) : (
          <Panel title="Encrypted Comms" className="h-full">
            <EmptyState message="Select a channel" />
          </Panel>
        )}
      </div>
    </div>
  );
};
