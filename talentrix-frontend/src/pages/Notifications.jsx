import { Bell, CheckCheck } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';

export default function Notifications() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  return <div className="max-w-4xl">
    <div className="flex items-center justify-between mb-7"><div><h1 className="text-2xl font-semibold text-gray-900">Notifications</h1><p className="text-sm text-gray-500 mt-1">Stay up to date with your Talentrix activity.</p></div>{unreadCount>0&&<button onClick={markAllAsRead} className="flex items-center gap-2 text-sm font-medium text-[#128a9c] hover:underline"><CheckCheck size={17}/> Mark all as read</button>}</div>
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      {notifications.length===0 ? <div className="py-20 text-center"><div className="mx-auto h-14 w-14 rounded-2xl bg-[#e9f7f8] text-[#128a9c] flex items-center justify-center mb-4"><Bell/></div><h2 className="font-semibold text-gray-900">No notifications yet</h2><p className="text-sm text-gray-400 mt-1">We'll let you know when something important happens.</p></div> : notifications.map(n=><button key={n.id} onClick={()=>!n.isRead&&markAsRead(n.id)} className={`w-full text-left p-5 border-b border-gray-50 flex gap-4 hover:bg-gray-50 transition ${n.isRead?'':'bg-[#f3fbfc]'}`}><span className={`mt-1 h-3 w-3 rounded-full shrink-0 ${n.isRead?'bg-gray-200':'bg-[#18a4b8]'}`}/><span className="flex-1"><span className="block font-medium text-gray-900">{n.title||'Talentrix update'}</span><span className="block text-sm text-gray-500 mt-1">{n.message||n.body||'You have a new update.'}</span>{n.createdAt&&<span className="block text-xs text-gray-400 mt-2">{new Date(n.createdAt).toLocaleString('en-US')}</span>}</span>{!n.isRead&&<span className="text-xs font-semibold text-[#128a9c]">Unread</span>}</button>)}
    </div>
  </div>;
}
