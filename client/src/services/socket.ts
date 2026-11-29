import { io } from 'socket.io-client';
import type { Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const getSocket = () => {
  if (!socket) {
    socket = io({
      autoConnect: false,
      auth: { token: localStorage.getItem('accessToken') },
    });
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
