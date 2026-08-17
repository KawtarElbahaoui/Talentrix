import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { notificationApi } from '../api/talentrixApi';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);
const SOCKET_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
const storageKey = (user) => `talentrix_notifications_${user?.id || user?.email || 'guest'}`;

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!user) { setNotifications([]); setUnreadCount(0); return undefined; }
    let active = true;
    const load = async () => {
      try {
        const res = await notificationApi.getMine();
        if (!active) return;
        const apiList = res.data?.notifications || res.notifications || [];
        const localList = JSON.parse(localStorage.getItem(storageKey(user)) || '[]');
        const extra = JSON.parse(localStorage.getItem('talentrix_company_local_notifications') || '[]');
        const byId = new Map([...extra, ...localList, ...apiList].map(n => [n.id, n]));
        const list = Array.from(byId.values()).sort((a,b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        setNotifications(list);
        setUnreadCount(list.filter(n => !n.isRead).length);
      } catch {
        const local = JSON.parse(localStorage.getItem(storageKey(user)) || '[]');
        if (active) { setNotifications(local); setUnreadCount(local.filter(n => !n.isRead).length); }
      }
    };
    load();
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    if (!user) return undefined;
    const token = localStorage.getItem('accessToken');
    try {
      socketRef.current = io(SOCKET_URL, { auth: { token }, transports: ['websocket', 'polling'] });
      socketRef.current.on('notification:new', (notification) => {
        setNotifications(prev => {
          const next = [notification, ...prev];
          localStorage.setItem(storageKey(user), JSON.stringify(next));
          return next;
        });
        setUnreadCount(prev => prev + 1);
      });
    } catch { /* realtime is optional; the page still works with API/local state */ }
    return () => socketRef.current?.disconnect();
  }, [user]);

  const markAsRead = async (id) => {
    try { await notificationApi.markAsRead(id); } catch { /* keep UI responsive when API is unavailable */ }
    setNotifications(prev => {
      const next = prev.map(n => n.id === id ? { ...n, isRead: true } : n);
      if (user) localStorage.setItem(storageKey(user), JSON.stringify(next));
      return next;
    });
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const pushNotification = (notification) => {
    const item = {
      id: notification?.id || `local-notification-${Date.now()}`,
      createdAt: new Date().toISOString(),
      isRead: false,
      ...notification,
    };
    setNotifications(prev => {
      const next = [item, ...prev.filter(n => String(n.id) !== String(item.id))];
      if (user) localStorage.setItem(storageKey(user), JSON.stringify(next));
      return next;
    });
    setUnreadCount(prev => prev + 1);
  };

  const markAllAsRead = async () => {
    try { await notificationApi.markAllAsRead(); } catch { /* local fallback */ }
    setNotifications(prev => {
      const next = prev.map(n => ({ ...n, isRead: true }));
      if (user) localStorage.setItem(storageKey(user), JSON.stringify(next));
      return next;
    });
    setUnreadCount(0);
  };

  return <NotificationContext.Provider value={{ notifications, unreadCount, markAsRead, markAllAsRead, pushNotification }}>
    {children}
  </NotificationContext.Provider>;
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used inside NotificationProvider');
  return ctx;
}
