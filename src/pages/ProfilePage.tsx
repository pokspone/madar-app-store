import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Download, Heart, LogOut, RefreshCw, Settings, Shield } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { storageService } from '@/services/storage.service';
import { validateImageFile } from '@/security/rbac';
import { formatDateAr } from '@/utils/format';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { AppCard } from '@/components/apps/AppCard';
import { EmptyState } from '@/components/ui/EmptyState';

export const ProfilePage: React.FC = () => {
  const { currentUser, accessToken, updateProfile, logout } = useAuth();
  const { apps, favorites, downloadHistory, recordDownload } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'favorites' | 'downloads' | 'updates' | 'settings'>('favorites');
  const [name, setName] = useState(currentUser?.name || '');
  const [username, setUsername] = useState(currentUser?.username || '');

  if (!currentUser) return null;
  const favApps = apps.filter((a) => favorites.includes(a.id));
  const updatesList = downloadHistory.map((e) => {
    const app = apps.find((a) => a.id === e.appId);
    return app && app.currentVersion.versionName !== e.versionName ? { app, oldVersion: e.versionName } : null;
  }).filter(Boolean) as { app: (typeof apps)[0]; oldVersion: string }[];

  const handleAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    const chk = validateImageFile(f); if (!chk.valid) return showToast(chk.error || 'صورة غير صالحة', 'error');
    const { cdnUrl } = await storageService.uploadImage(f, 'avatars', accessToken);
    updateProfile({ avatarUrl: cdnUrl }); showToast('تم تحديث الصورة.', 'success');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <GlassCard className="flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <label className="relative cursor-pointer group">
            <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-20 h-20 rounded-3xl object-cover ring-4 ring-brand-500/20" />
            <span className="absolute inset-0 bg-black/50 rounded-3xl opacity-0 group-hover:opacity-100 text-white text-[10px] font-bold flex items-center justify-center">تغيير</span>
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatar} />
          </label>
          <div>
            <div className="flex items-center gap-2"><h1 className="text-2xl font-extrabold">{currentUser.name}</h1><Badge>{currentUser.role}</Badge></div>
            <p className="text-sm text-slate-400">@{currentUser.username} • {currentUser.email}</p>
          </div>
        </div>
        <Button variant="danger" onClick={() => { logout(); navigate('/login'); }} icon={<LogOut className="w-4 h-4" />}>تسجيل الخروج</Button>
      </GlassCard>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'favorites', label: `المفضلة (${favApps.length})`, icon: Heart },
          { id: 'downloads', label: `التنزيلات (${downloadHistory.length})`, icon: Download },
          { id: 'updates', label: `التحديثات (${updatesList.length})`, icon: RefreshCw },
          { id: 'settings', label: 'الإعدادات والخصوصية', icon: Settings },
        ].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id as typeof tab)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold ${tab === t.id ? 'bg-brand-600 text-white shadow-glow' : 'glass-panel'}`}>
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'favorites' && (favApps.length === 0 ? <EmptyState title="المفضلة فارغة" description="أضف تطبيقاتك المفضلة هنا." /> :
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{favApps.map((app) => <AppCard key={app.id} app={app} />)}</div>)}

      {tab === 'downloads' && (
        <GlassCard className="space-y-3">
          {downloadHistory.length === 0 ? <p className="text-sm text-slate-400">لا يوجد سجل تنزيلات.</p> : downloadHistory.map((d) => {
            const app = apps.find((a) => a.id === d.appId); if (!app) return null;
            return (
              <div key={d.id} className="flex items-center justify-between p-3 rounded-2xl bg-white/5">
                <Link to={`/app/${app.slug}`} className="flex items-center gap-3">
                  <img src={app.iconUrl} alt={app.name} className="w-11 h-11 rounded-xl object-cover" />
                  <div><p className="font-bold text-sm">{app.name}</p><p className="text-xs text-slate-400">v{d.versionName} • {formatDateAr(d.downloadedAt)}</p></div>
                </Link>
                <Button size="sm" variant="secondary" onClick={() => recordDownload(app.id)}>إعادة تحميل</Button>
              </div>
            );
          })}
        </GlassCard>
      )}

      {tab === 'updates' && (
        <GlassCard className="space-y-3">
          {updatesList.length === 0 ? <p className="text-sm text-emerald-500 font-semibold">كل تطبيقاتك محدثة.</p> : updatesList.map(({ app, oldVersion }) => (
            <div key={app.id} className="flex items-center justify-between p-3 rounded-2xl bg-brand-500/10">
              <div><p className="font-bold text-sm">{app.name}</p><p className="text-xs text-slate-400">{oldVersion} ← {app.currentVersion.versionName}</p></div>
              <Button size="sm" onClick={() => { recordDownload(app.id); showToast(`تم تحديث ${app.name}`, 'success'); }}>تحديث</Button>
            </div>
          ))}
        </GlassCard>
      )}

      {tab === 'settings' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <GlassCard>
            <form onSubmit={(e) => { e.preventDefault(); updateProfile({ name, username }); showToast('تم الحفظ.', 'success'); }} className="space-y-4">
              <h3 className="font-extrabold text-lg">البيانات الأساسية</h3>
              <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl p-2.5 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
              <input value={username} onChange={(e) => setUsername(e.target.value)} className="w-full rounded-xl p-2.5 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
              <Button type="submit">حفظ</Button>
            </form>
          </GlassCard>
          <GlassCard className="space-y-4">
            <h3 className="font-extrabold text-lg flex items-center gap-2"><Shield className="w-5 h-5 text-brand-500" /> الخصوصية</h3>
            {[
              { key: 'showDownloadsPublicly', label: 'إظهار سجل التنزيلات علناً' },
              { key: 'allowPersonalizedRecommendations', label: 'توصيات التطبيقات المخصصة' },
              { key: 'receiveEmailUpdates', label: 'إشعارات التحديثات عبر البريد' },
            ].map((item) => {
              const key = item.key as keyof typeof currentUser.privacySettings;
              return (
                <label key={key} className="flex items-center justify-between text-sm cursor-pointer">
                  <span>{item.label}</span>
                  <input type="checkbox" checked={currentUser.privacySettings[key]} onChange={(e) => updateProfile({ privacySettings: { ...currentUser.privacySettings, [key]: e.target.checked } })} className="w-4 h-4 accent-brand-600" />
                </label>
              );
            })}
          </GlassCard>
        </div>
      )}
    </div>
  );
};
