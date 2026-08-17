import { useEffect, useRef, useState } from 'react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function NotificationCenter() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  const { user } = useAuth();
  useEffect(() => {
    const onClick = (event) => { if (ref.current && !ref.current.contains(event.target)) setOpen(false); };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);
  const preview = notifications.slice(0, 6);
  return <div className="relative" ref={ref}>
    <button type="button" onClick={() => setOpen(v => !v)} aria-label="Notifications" className="relative h-10 w-10 rounded-xl flex items-center justify-center text-gray-500 hover:bg-gray-50 hover:text-[#128a9c] transition">
      <Bell size={20} />
      {unreadCount > 0 && <span className="absolute top-1 right-1 min-w-4 h-4 px-1 rounded-full bg-[#128a9c] text-white text-[9px] font-bold flex items-center justify-center border-2 border-white">{unreadCount > 9 ? '9+' : unreadCount}</span>}
    </button>
    {open && <div className="absolute right-0 top-12 z-50 w-[380px] max-w-[calc(100vw-2rem)] bg-white rounded-2xl border border-gray-100 shadow-[0_20px_60px_rgba(15,40,48,0.14)] overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <div><h3 className="font-semibold text-gray-900">Notifications</h3><p className="text-xs text-gray-400 mt-0.5">{unreadCount} unread</p></div>
        {unreadCount > 0 && <button type="button" onClick={markAllAsRead} className="text-xs font-medium text-[#128a9c] hover:underline flex items-center gap-1"><CheckCheck size={14}/> Mark all as read</button>}
      </div>
      <div className="max-h-[390px] overflow-y-auto">
        {preview.length === 0 ? <div className="px-6 py-12 text-center"><div className="mx-auto h-12 w-12 rounded-2xl bg-[#e9f7f8] text-[#128a9c] flex items-center justify-center mb-3"><Bell size={22}/></div><p className="font-medium text-gray-800">You're all caught up</p><p className="text-sm text-gray-400 mt-1">New updates will appear here.</p></div> : preview.map(n => <button key={n.id} type="button" onClick={async()=>{if(!n.isRead) await markAsRead(n.id);setOpen(false)}} className={`w-full text-left px-5 py-4 border-b border-gray-50 hover:bg-gray-50 transition flex gap-3 ${n.isRead?'bg-white':'bg-[#f3fbfc]'}`}><span className={`mt-1 h-2.5 w-2.5 rounded-full shrink-0 ${n.isRead?'bg-gray-200':'bg-[#18a4b8]'}`}/><span className="min-w-0 flex-1"><span className="block text-sm font-medium text-gray-800">{n.title || 'Talentrix update'}</span><span className="block text-sm text-gray-500 mt-1">{n.message || n.body || 'You have a new update.'}</span>{n.createdAt&&<span className="block text-[11px] text-gray-400 mt-2">{new Date(n.createdAt).toLocaleString('en-US')}</span>}</span>{!n.isRead&&<Check size={15} className="text-[#128a9c] mt-1"/>}</button>)}
      </div>
      <button type="button" onClick={()=>{setOpen(false);navigate(user?.role === 'COMPANY' ? '/company/notifications' : user?.role === 'SCHOOL' ? '/school/notifications' : '/student/notifications');}} className="w-full py-3.5 text-sm font-semibold text-[#128a9c] hover:bg-[#f3fbfc] transition">View all notifications</button>
    </div>}
  </div>;
}
