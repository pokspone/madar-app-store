import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BellRing, Camera, Check, Download, Heart, Loader2, LogOut,
  RefreshCw, Settings, Shield, ShieldCheck, Terminal,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { storageService } from '@/services/storage.service';
import { canAccessAdminPanel, canAccessDeveloperPortal, validateImageFile } from '@/security/rbac';
import { formatDateAr } from '@/utils/format';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { AppCard } from '@/components/apps/AppCard';
import { EmptyState } from '@/components/ui/EmptyState';

const AVATAR_PRESETS = [
  'https://api.dicebear.com/9.x/avataaars/svg?seed=Nexmod1',
  'https://api.dicebear.com/9.x/avataaars/svg?seed=CyberPro',
  'https://api.dicebear.com/9.x/bottts/svg?seed=ModKing',
  'https://api.dicebear.com/9.x/adventurer/svg?seed=GamerX',
  'https://api.dicebear.com/9.x/fun-emoji/svg?seed=Star',
  'https://api.dicebear.com/9.x/identicon/svg?seed=NexStore',
];

export const ProfilePage: React.FC = () => {
  const { currentUser, accessToken, updateProfile, logout } = useAuth();
  const { apps, favorites, follows, downloadHistory, recordDownload, toggleFollowApp } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'favorites' | 'downloads' | 'follows' | 'settings'>('favorites');
  const [name, setName] = useState(currentUser?.name || '');
  const [username, setUsername] = useState(currentUser?.username || '');
  const [avatarPreview, setAvatarPreview] = useState(currentUser?.avatarUrl || AVATAR_PRESETS[0]);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setUsername(currentUser.username);
      setAvatarPreview(currentUser.avatarUrl || AVATAR_PRESETS[0]);
    }
  }, [currentUser]);

  if (!currentUser) return null;
  const favApps = apps.filter((a) => favorites.includes(a.id));
  const followedApps = apps.filter((a) => follows.includes(a.id));

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const chk = validateImageFile(f);
    if (!chk.valid) return showToast(chk.error || 'صورة غير صالحة', 'error');
    setUploadingAvatar(true);
    try {
      const { cdnUrl } = await storageService.uploadImage(f, 'avatars', accessToken);
      const res = await updateProfile({ avatarUrl: cdnUrl });
      if (res.ok) {
        setAvatarPreview(cdnUrl);
        showToast('تم تحديث صورة الحساب بنجاح!', 'success');
      } else showToast(res.error || 'تعذر حفظ الصورة', 'error');
    } catch (err: any) {
      showToast(err?.message || 'فشل رفع الصورة', 'error');
    } finally { setUploadingAvatar(false); }
  };

  const handlePresetAvatar = async (url: string) => {
    setAvatarPreview(url);
    const res = await updateProfile({ avatarUrl: url });
    showToast(res.ok ? 'تم تغيير الأفاتار!' : (res.error || 'فشل التحديث'), res.ok ? 'success' : 'error');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <GlassCard className="flex flex-col sm:flex-row items-center justify-between gap-5 overflow-hidden">
        <div className="flex items-center gap-4 min-w-0 w-full sm:w-auto">
          <label className="relative cursor-pointer group shrink-0">
            <img src={avatarPreview} alt={currentUser.name} onError={() => setAvatarPreview(AVATAR_PRESETS[0])}
              className="w-20 h-20 rounded-3xl object-cover ring-2 ring-brand-500/40 shadow-glow bg-obsidian-800" />
            <span className="absolute -bottom-1 -left-1 w-7 h-7 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-md">
              {uploadingAvatar ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Camera className="w-3.5 h-3.5" />}
            </span>
            <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleAvatarUpload} />
          </label>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold truncate">{currentUser.name}</h1>
              {canAccessAdminPanel(currentUser.role) && <Badge tone="brand">{currentUser.role}</Badge>}
            </div>
            <p className="text-xs sm:text-sm text-slate-400 truncate">@{currentUser.username}</p>
            <p className="text-xs text-slate-500 truncate">{currentUser.email}</p>
          </div>
        </div>
        <Button variant="danger" className="w-full sm:w-auto shrink-0" onClick={() => { logout(); navigate('/login'); }} icon={<LogOut className="w-4 h-4" />}>
          تسجيل الخروج
        </Button>
      </GlassCard>

      {/* إحصائيات الحساب السريعة */}
      <div className="grid grid-cols-3 gap-3 text-center">
        <GlassCard className="p-3.5"><p className="text-xl font-extrabold text-rose-400">{favApps.length}</p><p className="text-[11px] text-slate-400">المفضلة</p></GlassCard>
        <GlassCard className="p-3.5"><p className="text-xl font-extrabold text-brand-400">{downloadHistory.length}</p><p className="text-[11px] text-slate-400">التحميلات</p></GlassCard>
        <GlassCard className="p-3.5"><p className="text-xl font-extrabold text-emerald-400">{followedApps.length}</p><p className="text-[11px] text-slate-400">المتابعات</p></GlassCard>
      </div>

      {/* يظهر للمالك والإدارة والمطورين فقط */}
      {(canAccessAdminPanel(currentUser.role) || canAccessDeveloperPortal(currentUser.role)) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {canAccessAdminPanel(currentUser.role) && (
            <Link to="/admin">
              <GlassCard hover className="border-brand-500/40 bg-brand-500/10 flex items-center justify-between gap-3">
                <div className="min-w-0"><h3 className="font-extrabold text-base sm:text-lg text-brand-400 truncate">لوحة تحكم المالك والإدارة</h3><p className="text-xs text-slate-400 truncate">إدارة التطبيقات والألعاب والروابط والمستخدمين</p></div>
                <ShieldCheck className="w-8 h-8 text-brand-400 shrink-0" />
              </GlassCard>
            </Link>
          )}
          {canAccessDeveloperPortal(currentUser.role) && (
            <Link to="/developer">
              <GlassCard hover className="border-emerald-500/40 bg-emerald-500/10 flex items-center justify-between gap-3">
                <div className="min-w-0"><h3 className="font-extrabold text-base sm:text-lg text-emerald-400 truncate">بوابة النشر والمطورين</h3><p className="text-xs text-slate-400 truncate">رفع حزم APK / XAPK وإصدار التحديثات</p></div>
                <Terminal className="w-8 h-8 text-emerald-400 shrink-0" />
              </GlassCard>
            </Link>
          )}
        </div>
      )}

      <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1">
        {[
          { id: 'favorites', label: `المفضلة (${favApps.length})`, icon: Heart },
          { id: 'downloads', label: `التنزيلات (${downloadHistory.length})`, icon: Download },
          { id: 'follows', label: `المتابعات (${followedApps.length})`, icon: BellRing },
          { id: 'settings', label: 'تعديل الحساب والخصوصية', icon: Settings },
        ].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id as typeof tab)}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold shrink-0 ${tab === t.id ? 'bg-brand-600 text-white shadow-glow' : 'glass-panel'}`}>
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'favorites' && (favApps.length === 0 ? <EmptyState title="المفضلة فارغة" description="أضف التطبيقات والألعاب التي تعجبك للوصول إليها بسرعة." /> :
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{favApps.map((app) => <AppCard key={app.id} app={app} />)}</div>)}

      {tab === 'downloads' && (
        <GlassCard className="space-y-3">
          {downloadHistory.length === 0 ? <p className="text-sm text-slate-400 text-center py-4">لا يوجد سجل تنزيلات بعد.</p> : downloadHistory.map((d) => {
            const app = apps.find((a) => a.id === d.appId); if (!app) return null;
            return (
              <div key={d.id} className="flex items-center justify-between p-3 rounded-2xl bg-white/5 gap-3">
                <Link to={`/app/${app.slug}`} className="flex items-center gap-3 min-w-0 flex-1">
                  <img src={app.iconUrl} alt={app.name} onError={(e) => { e.currentTarget.src = '/nexmod-logo.png'; }} className="w-11 h-11 rounded-xl object-cover shrink-0" />
                  <div className="min-w-0"><p className="font-bold text-sm truncate">{app.name}</p><p className="text-xs text-slate-400 truncate">v{d.versionName} • {formatDateAr(d.downloadedAt)}</p></div>
                </Link>
                <Button size="sm" variant="secondary" className="shrink-0" onClick={() => recordDownload(app.id)}>تحميل</Button>
              </div>
            );
          })}
        </GlassCard>
      )}

      {tab === 'follows' && (
        <GlassCard className="space-y-3">
          {followedApps.length === 0 ? <p className="text-sm text-slate-400 text-center py-4">لا تتابع أي تطبيقات حالياً. اضغط "تابع التحديثات" داخل صفحة أي لعبة أو تطبيق.</p> :
            followedApps.map((app) => (
              <div key={app.id} className="flex items-center justify-between p-3 rounded-2xl bg-white/5 gap-3">
                <Link to={`/app/${app.slug}`} className="flex items-center gap-3 min-w-0 flex-1">
                  <img src={app.iconUrl} alt={app.name} onError={(e) => { e.currentTarget.src = '/nexmod-logo.png'; }} className="w-11 h-11 rounded-xl object-cover shrink-0" />
                  <div className="min-w-0"><p className="font-bold text-sm truncate">{app.name}</p><p className="text-xs text-emerald-400 flex items-center gap-1 truncate"><RefreshCw className="w-3 h-3 shrink-0" /> أحدث إصدار: v{app.currentVersion.versionName}</p></div>
                </Link>
                <Button size="sm" variant="secondary" className="shrink-0" onClick={() => toggleFollowApp(app.id)}>إلغاء</Button>
              </div>
            ))}
        </GlassCard>
      )}

      {tab === 'settings' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <GlassCard className="space-y-4">
            <h3 className="font-extrabold text-lg">تعديل الاسم والصورة</h3>
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-400">اختر صورة أفاتار جاهزة أو اضغط على صورتك بالأعلى للرفع:</p>
              <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar py-1">
                {AVATAR_PRESETS.map((url) => (
                  <button key={url} type="button" onClick={() => handlePresetAvatar(url)}
                    className={`relative w-12 h-12 rounded-2xl overflow-hidden shrink-0 ring-2 transition-all ${avatarPreview === url ? 'ring-brand-500 scale-105' : 'ring-white/10 opacity-75 hover:opacity-100'}`}>
                    <img src={url} alt="Avatar" className="w-full h-full object-cover bg-obsidian-800" />
                    {avatarPreview === url && <span className="absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full bg-brand-600 text-white flex items-center justify-center"><Check className="w-2.5 h-2.5" /></span>}
                  </button>
                ))}
              </div>
            </div>
            <form onSubmit={async (e) => {
              e.preventDefault(); setSavingProfile(true);
              const res = await updateProfile({ name, username }); setSavingProfile(false);
              showToast(res.ok ? 'تم حفظ التعديلات بنجاح!' : (res.error || 'تعذر الحفظ'), res.ok ? 'success' : 'error');
            }} className="space-y-3">
              <div><label className="text-xs font-bold block mb-1">الاسم الكامل</label><input required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl p-2.5 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" /></div>
              <div><label className="text-xs font-bold block mb-1">اسم المستخدم</label><input required value={username} onChange={(e) => setUsername(e.target.value)} className="w-full rounded-xl p-2.5 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" /></div>
              <Button type="submit" loading={savingProfile}>حفظ التغييرات</Button>
            </form>
          </GlassCard>

          <GlassCard className="space-y-4">
            <h3 className="font-extrabold text-lg flex items-center gap-2"><Shield className="w-5 h-5 text-brand-500" /> إعدادات الخصوصية</h3>
            {[
              { key: 'showDownloadsPublicly', label: 'إظهار سجل التنزيلات علناً' },
              { key: 'allowPersonalizedRecommendations', label: 'توصيات التطبيقات المخصصة' },
              { key: 'receiveEmailUpdates', label: 'إشعارات التحديثات عبر البريد' },
            ].map((item) => {
              const key = item.key as keyof typeof currentUser.privacySettings;
              return (
                <label key={key} className="flex items-center justify-between text-sm cursor-pointer gap-3">
                  <span>{item.label}</span>
                  <input type="checkbox" checked={currentUser.privacySettings[key]}
                    onChange={async (e) => {
                      const res = await updateProfile({ privacySettings: { ...currentUser.privacySettings, [key]: e.target.checked } });
                      if (!res.ok) showToast(res.error || 'خطأ في الحفظ', 'error');
                    }} className="w-4 h-4 accent-brand-600 shrink-0" />
                </label>
              );
            })}
          </GlassCard>
        </div>
      )}
      <GlassCard className="space-y-3">
        <h3 className="font-extrabold text-sm text-slate-300">حول NEXMOD STORE والدعم</h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs text-center">
          <Link to="/about" className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 font-semibold">عن التطبيق</Link>
          <Link to="/faq" className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 font-semibold">الأسئلة الشائعة</Link>
          <Link to="/privacy" className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 font-semibold">الخصوصية</Link>
          <Link to="/terms" className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 font-semibold">الشروط</Link>
          <Link to="/support" className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 font-semibold col-span-2 sm:col-span-1">تواصل معنا</Link>
        </div>
      </GlassCard>
    </div>
  );
};