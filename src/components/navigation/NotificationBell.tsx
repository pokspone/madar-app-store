import React, { useState } from 'react';
import { Bell, CheckCheck, DownloadCloud, Info, Sparkles, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/context/StoreContext';
import { formatRelativeTimeAr } from '@/utils/format';

export const NotificationBell: React.FC = () => {
  const [open, setOpen] = useState(false);
  const { notifications, markNotificationRead, markAllNotificationsRead } = useStore();
  const navigate = useNavigate();
  const unread = notifications.filter((n) => !n.isRead).length;

  const getIcon = (type: string) => {
    if (type === 'UPDATE') return <DownloadCloud className="w-4 h-4 text-emerald-400" />;
    if (type === 'NEW_APP' || type === 'APP_APPROVED') return <Sparkles className="w-4 h-4 text-brand-400" />;
    return <Info className="w-4 h-4 text-amber-400" />;
  };

  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} className="relative p-2.5 rounded-2xl hover:bg-white/10 transition-colors" aria-label="الإشعارات">
        <Bell className="w-5 h-5" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-obsidian-950">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] md:bg-transparent md:backdrop-blur-none" onClick={() => setOpen(false)} />
          <div className="fixed inset-x-3 top-[72px] md:absolute md:inset-x-auto md:left-0 md:top-auto md:mt-2 md:w-96 glass-panel rounded-3xl shadow-glass border border-white/15 p-4 z-50 animate-slide-up max-h-[75vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-white/10 gap-2">
              <span className="font-extrabold text-sm">مركز الإشعارات ({unread})</span>
              <div className="flex items-center gap-2">
                {unread > 0 && (
                  <button onClick={markAllNotificationsRead} className="inline-flex items-center gap-1 text-xs text-brand-400 font-bold hover:underline">
                    <CheckCheck className="w-3.5 h-3.5" /> قراءة الكل
                  </button>
                )}
                <button onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-white/10" aria-label="إغلاق">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto space-y-2 flex-1 pr-0.5">
              {notifications.length === 0 ? (
                <p className="text-center text-sm text-slate-400 py-8">لا توجد إشعارات حالياً</p>
              ) : (
                notifications.slice(0, 15).map((n) => (
                  <button key={n.id} onClick={() => { markNotificationRead(n.id); setOpen(false); if (n.link) navigate(n.link); }}
                    className={`w-full text-right p-3 rounded-2xl flex items-start gap-3 transition-colors ${n.isRead ? 'opacity-70 hover:bg-white/5' : 'bg-brand-500/15 border border-brand-500/20'}`}>
                    <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0 mt-0.5">{getIcon(n.type)}</div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs sm:text-sm font-bold truncate">{n.title}</p>
                        <span className="text-[10px] text-slate-400 shrink-0">{formatRelativeTimeAr(n.createdAt)}</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 line-clamp-2 break-words">{n.message}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
