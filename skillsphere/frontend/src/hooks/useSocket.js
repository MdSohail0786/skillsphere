import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';
import { useNotificationStore } from '../store/notificationStore';

let socketInstance = null;

export const useSocket = () => {
  const { accessToken, isAuthenticated } = useAuthStore();
  const { addMessage, setTyping } = useChatStore();
  const { addNotification } = useNotificationStore();
  const socketRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated || !accessToken) return;

    if (!socketInstance) {
      socketInstance = io(import.meta.env.VITE_SOCKET_URL || '', {
        auth: { token: accessToken },
        transports: ['websocket', 'polling'],
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });
    }
    socketRef.current = socketInstance;

    const socket = socketInstance;

    socket.on('connect', () => console.log('Socket connected:', socket.id));
    socket.on('disconnect', (reason) => console.log('Socket disconnected:', reason));
    socket.on('connect_error', (err) => console.error('Socket error:', err.message));

    socket.on('message:new', (message) => addMessage(message));
    socket.on('typing:start', ({ userId, userName }) => setTyping(userId, true));
    socket.on('typing:stop', ({ userId }) => setTyping(userId, false));
    socket.on('notification:new', (notification) => addNotification(notification));

    return () => {
      socket.off('message:new');
      socket.off('typing:start');
      socket.off('typing:stop');
      socket.off('notification:new');
    };
  }, [isAuthenticated, accessToken]);

  return socketRef.current;
};

export const getSocket = () => socketInstance;
