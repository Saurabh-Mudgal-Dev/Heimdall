import { io } from 'socket.io-client';
import type { Socket } from 'socket.io-client';

const socketOrigin = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '');

let socket: Socket | null = null;

export const getSocket = () => {
  if (!socket) {
    const options = {
      autoConnect: false,
      auth: { token: localStorage.getItem('accessToken') },
    };
    socket = socketOrigin ? io(socketOrigin, options) : io(options);
  }
  return socket;
};

export const connectSocket = () => {
  const instance = getSocket();
  instance.auth = { token: localStorage.getItem('accessToken') };
  if (!instance.connected) instance.connect();
  return instance;
};

export const disconnectSocket = () => {
  if (!socket) return;
  socket.disconnect();
  socket = null;
};
