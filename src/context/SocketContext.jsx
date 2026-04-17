import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext({ socket: null, isConnected: false });

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const token = localStorage.getItem('accessToken');

    // ❌ prevent multiple sockets
    if (!user || !token || socket) return;

    const newSocket = io(
      import.meta.env.VITE_API_URL?.replace('/api/v1', '') ||
      'http://localhost:5000',
      {
        auth: { token },
        transports: ['websocket'],
        withCredentials: true
      }
    );

    newSocket.on('connect', () => {
      console.log('🟢 Socket connected:', newSocket.id);
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('🔴 Socket disconnected');
      setIsConnected(false);
    });

    setSocket(newSocket);

    return () => {
      console.log('🧹 Closing socket');
      newSocket.disconnect();
    };
  }, [user]);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocketContext = () => useContext(SocketContext);