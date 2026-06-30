import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const initializeSocket = (token?: string) => {
  console.log('🔌 Initializing socket connection...', token ? 'with token' : 'without token');
  
  // Use relative URL for production (combined deployment) or localhost for development
  const socketUrl = import.meta.env.PROD 
    ? window.location.origin  // Production: same server
    : 'http://localhost:5000'; // Development: separate server
  
  console.log('🔌 Connecting to:', socketUrl);
  
  const socketOptions: any = {
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 5,
    path: '/socket.io',
  };

  // Only add auth if token is provided
  if (token) {
    socketOptions.auth = { token };
  }

  socket = io(socketUrl, socketOptions);

  socket.on('connect', () => {
    console.log('✅ Socket connected:', socket?.id);
  });

  socket.on('connect_error', (error) => {
    console.error('❌ Socket connection error:', error.message);
    // Don't throw error, just log it
  });

  socket.on('disconnect', (reason) => {
    console.log('👋 Socket disconnected:', reason);
  });

  socket.on('error', (error) => {
    console.error('❌ Socket error:', error);
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

