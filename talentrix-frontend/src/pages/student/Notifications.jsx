import { Bell, CheckCheck, FileText, Sparkles, CalendarDays } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';

function iconFor(type) {
  if (type === 'APPLICATION') return FileText;
  if (type === 'INTERVIEW') return CalendarDays;
  return Sparkles;
}

export default function StudentNotifications() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#e9f7f8] text-[#128a9c] flex items-center justify-center"><Bell size={19} /></div>
          <div><h1 className="text-2xl font-semibold text-gray-900">Notifications</h1><p className="text-sm text-gray-400">{unreadCount} unread notification{unreadCount === 1 ? '' : 's'}</p></div>
        </div>
        {notifications.length > 0 && <button onClick={markAllAsRead} className="flex items-center gap-2 text-sm font-medium text-[#128a9c] hover:underline"><CheckCheck size={16}/> Mark all as read</button>}
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-100 overflow-hidden">
        {notifications.map((notification) => {
          const Icon = iconFor(notification.type);
          return <button key={notification.id} onClick={() => !notification.isRead && markAsRead(notification.id)} className={`w-full text-left p-5 flex gap-4 hover:bg-gray-50 transition ${notification.isRead ? '' : 'bg-[#e9f7f8]/30'}`}>
            <div className="h-10 w-10 rounded-xl bg-gray-50 text-[#128a9c] flex items-center justify-center shrink-0"><Icon size={18}/></div>
            <div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-3"><p className="font-medium text-gray-900">{notification.title || 'Talentrix notification'}</p>{!notification.isRead && <span className="h-2.5 w-2.5 rounded-full bg-[#128a9c] shrink-0"/>}</div><p className="text-sm text-gray-500 mt-1">{notification.message || notification.body || 'You have a new update.'}</p><p className="text-xs text-gray-400 mt-2">{notification.createdAt ? new Date(notification.createdAt).toLocaleString() : ''}</p></div>
          </button>;
        })}
        {!notifications.length && <div className="py-20 text-center"><Bell size={30} className="mx-auto text-gray-300 mb-3"/><p className="font-medium text-gray-600">No notifications yet</p><p className="text-sm text-gray-400 mt-1">Your application and interview updates will appear here.</p></div>}
      </div>
    </div>
  );
}
