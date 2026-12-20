import React, { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/context/StoreContext';

export const NotificationBell: React.FC = () => {
  const [open, setOpen] = useState(false);
  const { notifications, markNotificationRead, markAllNotificationsRead } = useStore();
  const navigate = useNavigate();
  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} className="relative p-2.5 rounded-2xl hover:bg-slate-200/70 dark:hover:bg-white/10" aria-label="الإشعارات">
        <Bell className="w-5 h-5" />
        {unread > 0 && <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-obsidian-900" />}
      </button>
      {open && (
        <div className="absolute left-0 mt-2 w-80 sm:w-96 glass-panel rounded-3xl shadow-glass border border-white/10 p-4 z-50 animate-slide-up">
          <div className="flex items-center justify-between pb-3 mb-2 border-b border-white/10">
            <span className="font-bold text-sm">الإشعارات ({unread})</span>
            <button onClick={markAllNotificationsRead} className="inline-flex items-center gap-1 text-xs text-brand-500 hover:underline">
              <CheckCheck className="w-3.5 h-3.5" /> الكل مقروء
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto space-y-2">
            {notifications.length === 0 ? <p className="text-center text-sm text-slate-400 py-6">لا توجد إشعارات</p> :
              notifications.slice(0, 8).map((n) => (
                <button key={n.id} onClick={() => { markNotificationRead(n.id); setOpen(false); if (n.link) navigate(n.link); }}
                  className={`w-full text-right p-3 rounded-2xl block ${n.isRead ? 'opacity-70 hover:bg-white/5' : 'bg-brand-500/10 hover:bg-brand-500/15'}`}>
                  <p className="text-sm font-semibold">{n.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{n.message}</p>
                </button>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};
