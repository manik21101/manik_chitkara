import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useDispatch, useSelector } from 'react-redux';
import { prependNotification } from '../store/slices/notificationsSlice';
import { useToast } from './ToastContext';

const SocketContext = createContext(null);

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ?? (import.meta.env.DEV ? 'http://localhost:5000' : '');

export const SocketProvider = ({ children }) => {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const token = useSelector((state) => state.auth.token);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!token || !SOCKET_URL) {
      setConnected(false);
      return undefined;
    }

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling']
    });

    socket.on('connect', () => {
      setConnected(true);
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('notification:new', (notification) => {
      dispatch(prependNotification(notification));
      if (notification?.message) {
        showToast(notification.message, 'info', 5000);
      }
    });

    return () => {
      socket.disconnect();
      setConnected(false);
    };
  }, [token, dispatch, showToast]);

  return (
    <SocketContext.Provider value={{ connected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocketStatus = () => useContext(SocketContext);
