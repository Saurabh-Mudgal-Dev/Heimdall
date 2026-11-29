import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Send, Terminal } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { useSocket } from '../../hooks/useSocket';
import { getMessages, sendMessage } from '../../services/chatService';
import { Panel } from '../ui/Panel';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { EmptyState } from '../ui/EmptyState';
import { ChatMessage } from './ChatMessage';
import type { ChatMessage as ChatMessageType } from '../../types';

interface ChatPanelProps {
  room: string;
  roomLabel: string;
}

export const ChatPanel = ({ room, roomLabel }: ChatPanelProps) => {
  const { user } = useAuth();
  const { socket, connected } = useSocket();

  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [typingUser, setTypingUser] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<number | null>(null);
  const lastEmitTypingRef = useRef(0);

  useEffect(() => {
    if (!room) return;

    let active = true;
    setLoading(true);
    setMessages([]);
    setTypingUser(null);

    getMessages(room, { limit: 100 })
      .then((res) => {
        if (active) setMessages(res.data.data || []);
      })
      .catch(() => {
        if (active) toast.error('Failed to load channel history');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    if (socket) {
      socket.emit('join_room', { room });
    }

    return () => {
      active = false;
      if (socket) {
        socket.emit('leave_room', { room });
      }
    };
  }, [room, socket]);

  useEffect(() => {
    if (!socket || !room) return;

    const handleNewMessage = (msg: ChatMessageType) => {
      if (msg.room !== room) return;
      setMessages((prev) => (prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]));
    };

    const handleUserTyping = (payload: { room: string; userName: string }) => {
      if (payload.room !== room || payload.userName === user?.name) return;
      setTypingUser(payload.userName);
      if (typingTimeoutRef.current) window.clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = window.setTimeout(() => setTypingUser(null), 2500);
    };

    socket.on('new_message', handleNewMessage);
    socket.on('user_typing', handleUserTyping);

    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('user_typing', handleUserTyping);
      if (typingTimeoutRef.current) window.clearTimeout(typingTimeoutRef.current);
    };
  }, [socket, room, user?.name]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUser]);

  const handleInputChange = (value: string) => {
    setText(value);
    const now = Date.now();
    if (socket && connected && user && now - lastEmitTypingRef.current > 1200) {
      lastEmitTypingRef.current = now;
      socket.emit('typing', { room, userName: user.name });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || !room) return;

    setText('');

    if (socket && connected) {
      socket.emit('send_message', { room, message: trimmed, type: 'text' });
      return;
    }

    setSending(true);
    try {
      const res = await sendMessage(room, trimmed);
      const created = res.data.data;
      setMessages((prev) => (prev.some((m) => m._id === created._id) ? prev : [...prev, created]));
    } catch {
      toast.error('Failed to transmit message');
      setText(trimmed);
    } finally {
      setSending(false);
    }
  };

  return (
    <Panel
      title={`Secure Channel // ${roomLabel}`}
      icon={Terminal}
      className="h-full flex flex-col"
      bodyClassName="p-0 flex-1 flex flex-col min-h-0"
      headerRight={
        <span className="font-mono text-[10px] uppercase tracking-wider text-vault-green">
          {connected ? 'E2E SOCKET LIVE' : 'REST FALLBACK'}
        </span>
      }
    >
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading ? (
          <LoadingSpinner label="DECRYPTING STREAM" />
        ) : messages.length === 0 ? (
          <EmptyState
            message="Channel initialized"
            hint="Send a transmission to begin inter-department comms"
          />
        ) : (
          messages.map((msg) => (
            <ChatMessage
              key={msg._id}
              message={msg}
              isOwn={msg.sender?._id === user?._id}
            />
          ))
        )}

        {typingUser && (
          <div className="font-mono text-[11px] text-vault-green/80 typing-cursor">
            &gt; {typingUser} is transmitting{' '}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="shrink-0 p-3 border-t border-vault-border bg-vault-bg-tertiary flex items-center gap-2.5"
      >
        <span className="font-mono text-sm text-vault-green">&gt;</span>
        <input
          type="text"
          value={text}
          onChange={(e) => handleInputChange(e.target.value)}
          placeholder={`Transmit to ${roomLabel}...`}
          disabled={sending}
          className="flex-1 bg-transparent font-mono text-xs sm:text-sm text-vault-green placeholder:text-vault-text-dim focus:outline-none"
        />
        <button
          type="submit"
          disabled={sending || !text.trim()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-vault-green/10 border border-vault-green text-vault-green font-mono text-xs uppercase tracking-wider hover:bg-vault-green/20 disabled:opacity-40 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" /> Send
        </button>
      </form>
    </Panel>
  );
};
