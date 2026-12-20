import React, { useMemo, useState } from 'react';
import { Activity, AppWindow, ArrowDown, ArrowUp, Check, FolderTree, MessageSquareWarning, Plus, Settings, Shield, Trash2, Users, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { hasPermission } from '@/security/rbac';
import { Role } from '@/types/domain';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

type AdminTab = 'dashboard' | 'apps' | 'developers' | 'users' | 'content' | 'moderation' | 'settings';

export const AdminPanelPage: React.FC = () => {
  const { currentUser, users, adminUpdateUser, adminDeleteUser } = useAuth();
  const { apps, categories, developers, banners, reviews, reports, auditLogs, settings, updateApp, deleteApp, upsertCategory, deleteCategory, reorderCategory, upsertBanner, deleteBanner, updateDeveloperStatus, deleteReview, resolveReport, updateSettings } = useStore();
  const { showToast } = useToast();

  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [userSearch, setUserSearch] = useState('');
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [catAr, setCatAr] = useState(''); const [catEn, setCatEn] = useState(''); const [catColor, setCatColor] = useState('#6366f1');
  const [banTitle, setBanTitle] = useState(''); const [banSub, setBanSub] = useState(''); const [banPath, setBanPath] = useState('/explore');

  const stats = useMemo(() => ({
    published: apps.filter((a) => a.status === 'PUBLISHED').length,
    pending: apps.filter((a) => a.status === 'PENDING_REVIEW').length,
    rejected: apps.filter((a) => a.status === 'REJECTED').length,
    downloads: apps.reduce((s, a) => s + a.downloadsCount, 0),
  }), [apps]);

  const series = period === 'daily' ? [42, 65, 58, 90, 76, 110, 95] : period === 'weekly' ? [320, 410, 380, 520, 610, 590, 740] : [1800, 2100, 2400, 2900, 3300, 3800, 4500];
  const filteredUsers = users.filter((u) => u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase()));

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2"><Shield className="w-7 h-7 text-brand-500" /> لوحة التحكم الإدارية</h1>
        <p className="text-xs text-slate-400">الدور: {currentUser?.role} — كافة العمليات مسجلة في Audit Log</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'dashboard', label: 'الإحصائيات', icon: Activity },
          { id: 'apps', label: `التطبيقات (${stats.pending} معلق)`, icon: AppWindow },
          { id: 'developers', label: 'المطورون', icon: Shield },
          { id: 'users', label: 'المستخدمون', icon: Users },
          { id: 'content', label: 'التصنيفات والبانرات', icon: FolderTree },
          { id: 'moderation', label: 'التقييمات والبلاغات', icon: MessageSquareWarning },
          { id: 'settings', label: 'الإعدادات والسجلات', icon: Settings },
        ].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id as AdminTab)} className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold ${tab === t.id ? 'bg-brand-600 text-white shadow-glow' : 'glass-panel'}`}>
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <GlassCard><p className="text-xs text-slate-400">المستخدمون</p><p className="text-2xl font-extrabold">{users.length}</p></GlassCard>
            <GlassCard><p className="text-xs text-slate-400">التطبيقات</p><p className="text-2xl font-extrabold">{apps.length}</p></GlassCard>
            <GlassCard><p className="text-xs text-slate-400">التنزيلات</p><p className="text-2xl font-extrabold text-emerald-500">{stats.downloads.toLocaleString()}</p></GlassCard>
            <GlassCard><p className="text-xs text-slate-400">المطورون</p><p className="text-2xl font-extrabold">{developers.length}</p></GlassCard>
            <GlassCard><p className="text-xs text-slate-400">منشورة</p><p className="text-2xl font-extrabold text-emerald-500">{stats.published}</p></GlassCard>
            <GlassCard><p className="text-xs text-slate-400">معلقة</p><p className="text-2xl font-extrabold text-amber-400">{stats.pending}</p></GlassCard>
            <GlassCard><p className="text-xs text-slate-400">مرفوضة</p><p className="text-2xl font-extrabold text-rose-500">{stats.rejected}</p></GlassCard>
            <GlassCard><p className="text-xs text-slate-400">بلاغات مفتوحة</p><p className="text-2xl font-extrabold">{reports.filter((r) => r.status === 'OPEN').length}</p></GlassCard>
          </div>
          <GlassCard className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-lg">مؤشر التنزيلات</h2>
              <div className="flex gap-1">{(['daily', 'weekly', 'monthly'] as const).map((p) => (
                <button key={p} onClick={() => setPeriod(p)} className={`px-3 py-1 rounded-xl text-xs font-bold ${period === p ? 'bg-brand-600 text-white' : 'bg-white/5'}`}>{p === 'daily' ? 'يومي' : p === 'weekly' ? 'أسبوعي' : 'شهري'}</button>
              ))}</div>
            </div>
            <div className="h-44 flex items-end gap-3 pt-4">
              {series.map((v, i) => <div key={i} className="flex-1 flex flex-col items-center gap-2"><span className="text-[11px] text-slate-400">{v}</span><div className="w-full rounded-t-xl bg-gradient-to-t from-brand-600 to-emerald-400" style={{ height: `${Math.round((v / Math.max(...series)) * 100)}%` }} /></div>)}
            </div>
          </GlassCard>
        </div>
      )}

      {tab === 'apps' && (
        <GlassCard className="space-y-3">
          <h2 className="font-extrabold text-lg">إدارة ومراجعة التطبيقات</h2>
          {apps.map((app) => (
            <div key={app.id} className="p-4 rounded-2xl bg-white/5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img src={app.iconUrl} alt={app.name} className="w-12 h-12 rounded-2xl object-cover" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold">{app.name}</span>
                    <Badge tone={app.status === 'PUBLISHED' ? 'emerald' : app.status === 'PENDING_REVIEW' ? 'amber' : 'rose'}>{app.status}</Badge>
                    {app.isFeatured && <Badge tone="brand">مميز</Badge>}
                  </div>
                  <p className="text-xs text-slate-400">{app.developerName} • ترتيب #{app.sortOrder}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {app.status !== 'PUBLISHED' && <Button size="sm" onClick={() => { updateApp(app.id, { status: 'PUBLISHED', rejectionReason: undefined }, 'APPROVE_APP'); showToast(`تم نشر ${app.name}`, 'success'); }} icon={<Check className="w-3.5 h-3.5" />}>قبول</Button>}
                {app.status !== 'REJECTED' && <Button size="sm" variant="danger" onClick={() => setRejectId(app.id)} icon={<X className="w-3.5 h-3.5" />}>رفض</Button>}
                <Button size="sm" variant="secondary" onClick={() => updateApp(app.id, { isFeatured: !app.isFeatured }, 'FEATURE')}>{app.isFeatured ? 'إلغاء التمييز' : 'تمييز'}</Button>
                <Button size="sm" variant="secondary" onClick={() => updateApp(app.id, { status: app.status === 'HIDDEN' ? 'PUBLISHED' : 'HIDDEN' }, 'HIDE')}>{app.status === 'HIDDEN' ? 'إظهار' : 'إخفاء'}</Button>
                <Button size="sm" variant="secondary" onClick={() => updateApp(app.id, { isDownloadDisabled: !app.isDownloadDisabled }, 'DOWNLOAD_LOCK')}>{app.isDownloadDisabled ? 'تفعيل التحميل' : 'تعطيل التحميل'}</Button>
                {hasPermission(currentUser?.role, 'app:delete_any') && <Button size="sm" variant="ghost" onClick={() => deleteApp(app.id)} icon={<Trash2 className="w-4 h-4 text-rose-500" />} />}
              </div>
            </div>
          ))}
        </GlassCard>
      )}

      {tab === 'developers' && (
        <GlassCard className="space-y-3">
          <h2 className="font-extrabold text-lg">إدارة المطورين</h2>
          {developers.map((d) => (
            <div key={d.id} className="p-4 rounded-2xl bg-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div><div className="flex items-center gap-2"><span className="font-bold">{d.studioName}</span><Badge tone={d.status === 'APPROVED' ? 'emerald' : d.status === 'PENDING' ? 'amber' : 'rose'}>{d.status}</Badge></div><p className="text-xs text-slate-400">{d.supportEmail} — {d.bio}</p></div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => updateDeveloperStatus(d.id, 'APPROVED')}>قبول</Button>
                <Button size="sm" variant="secondary" onClick={() => updateDeveloperStatus(d.id, 'SUSPENDED')}>إيقاف</Button>
                <Button size="sm" variant="danger" onClick={() => updateDeveloperStatus(d.id, 'REJECTED')}>رفض</Button>
              </div>
            </div>
          ))}
        </GlassCard>
      )}

      {tab === 'users' && (
        <GlassCard className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-extrabold text-lg">إدارة المستخدمين</h2>
            <input value={userSearch} onChange={(e) => setUserSearch(e.target.value)} placeholder="بحث..." className="rounded-xl px-3.5 py-2 text-xs bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
          </div>
          {filteredUsers.map((u) => (
            <div key={u.id} className="p-3.5 rounded-2xl bg-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3"><img src={u.avatarUrl} alt={u.name} className="w-10 h-10 rounded-xl" /><div><div className="flex items-center gap-2"><span className="font-bold text-sm">{u.name}</span><Badge>{u.role}</Badge>{u.isBanned && <Badge tone="rose">محظور</Badge>}</div><p className="text-xs text-slate-400">{u.email}</p></div></div>
              <div className="flex flex-wrap items-center gap-2">
                {hasPermission(currentUser?.role, 'user:manage_roles') && (
                  <select value={u.role} onChange={(e) => adminUpdateUser(u.id, { role: e.target.value as Role })} className="text-xs rounded-xl px-2.5 py-1.5 bg-obsidian-800">
                    {(['USER', 'DEVELOPER', 'MODERATOR', 'ADMIN', 'OWNER'] as Role[]).map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                )}
                <Button size="sm" variant={u.isBanned ? 'secondary' : 'danger'} onClick={() => adminUpdateUser(u.id, { isBanned: !u.isBanned })}>{u.isBanned ? 'فك الحظر' : 'حظر'}</Button>
                {u.id !== currentUser?.id && <Button size="sm" variant="ghost" onClick={() => adminDeleteUser(u.id)} icon={<Trash2 className="w-4 h-4 text-rose-500" />} />}
              </div>
            </div>
          ))}
        </GlassCard>
      )}

      {tab === 'content' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard className="space-y-4">
            <h2 className="font-extrabold text-lg">التصنيفات</h2>
            <form onSubmit={(e) => { e.preventDefault(); upsertCategory({ id: `cat-${Date.now()}`, slug: catEn.toLowerCase().replace(/\s+/g, '-') || `cat-${Date.now()}`, nameAr: catAr, nameEn: catEn, iconName: 'Tag', color: catColor, order: categories.length + 1, isActive: true }); setCatAr(''); setCatEn(''); showToast('تمت الإضافة', 'success'); }} className="flex flex-wrap gap-2">
              <input required value={catAr} onChange={(e) => setCatAr(e.target.value)} placeholder="الاسم بالعربية" className="flex-1 rounded-xl p-2 text-xs bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
              <input required value={catEn} onChange={(e) => setCatEn(e.target.value)} placeholder="English" className="flex-1 rounded-xl p-2 text-xs bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
              <input type="color" value={catColor} onChange={(e) => setCatColor(e.target.value)} className="w-10 h-9 rounded-xl" />
              <Button size="sm" type="submit" icon={<Plus className="w-4 h-4" />}>إضافة</Button>
            </form>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {[...categories].sort((a, b) => a.order - b.order).map((c) => (
                <div key={c.id} className="p-2.5 rounded-xl bg-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={{ backgroundColor: c.color }} /><span className="text-sm font-bold">{c.nameAr}</span></div>
                  <div className="flex gap-1">
                    <button onClick={() => reorderCategory(c.id, 'up')} className="p-1.5 hover:bg-white/10 rounded-lg"><ArrowUp className="w-3.5 h-3.5" /></button>
                    <button onClick={() => reorderCategory(c.id, 'down')} className="p-1.5 hover:bg-white/10 rounded-lg"><ArrowDown className="w-3.5 h-3.5" /></button>
                    <button onClick={() => deleteCategory(c.id)} className="p-1.5 text-rose-500 rounded-lg"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="space-y-4">
            <h2 className="font-extrabold text-lg">بانرات الرئيسية</h2>
            <form onSubmit={(e) => { e.preventDefault(); upsertBanner({ id: `ban-${Date.now()}`, title: banTitle, subtitle: banSub, ctaLabel: 'استعراض', targetPath: banPath, imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&fit=crop', accentColor: '#6366f1', isActive: true, order: banners.length + 1 }); setBanTitle(''); setBanSub(''); showToast('تمت إضافة البانر', 'success'); }} className="space-y-2">
              <input required value={banTitle} onChange={(e) => setBanTitle(e.target.value)} placeholder="عنوان البانر" className="w-full rounded-xl p-2 text-xs bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
              <input required value={banSub} onChange={(e) => setBanSub(e.target.value)} placeholder="الوصف" className="w-full rounded-xl p-2 text-xs bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
              <div className="flex gap-2">
                <input value={banPath} onChange={(e) => setBanPath(e.target.value)} placeholder="الرابط (/explore)" className="flex-1 rounded-xl p-2 text-xs bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
                <Button size="sm" type="submit">إضافة</Button>
              </div>
            </form>
            {banners.map((b) => (
              <div key={b.id} className="p-3 rounded-xl bg-white/5 flex items-center justify-between gap-2">
                <div className="min-w-0"><p className="font-bold text-sm truncate">{b.title}</p><p className="text-xs text-slate-400 truncate">{b.targetPath}</p></div>
                <div className="flex gap-2 shrink-0">
                  <Button size="sm" variant="secondary" onClick={() => upsertBanner({ ...b, isActive: !b.isActive })}>{b.isActive ? 'تعطيل' : 'تفعيل'}</Button>
                  <Button size="sm" variant="danger" onClick={() => deleteBanner(b.id)}>حذف</Button>
                </div>
              </div>
            ))}
          </GlassCard>
        </div>
      )}

      {tab === 'moderation' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard className="space-y-3">
            <h2 className="font-extrabold text-lg">البلاغات ({reports.length})</h2>
            {reports.map((r) => (
              <div key={r.id} className="p-3 rounded-2xl bg-white/5 space-y-2">
                <div className="flex items-center justify-between"><span className="font-bold text-sm">{r.appName}</span><Badge tone={r.status === 'OPEN' ? 'rose' : 'emerald'}>{r.status}</Badge></div>
                <p className="text-xs text-slate-400">{r.reason}: {r.details}</p>
                {r.status === 'OPEN' && <div className="flex gap-2"><Button size="sm" onClick={() => resolveReport(r.id, 'RESOLVED')}>تم الحل</Button><Button size="sm" variant="secondary" onClick={() => resolveReport(r.id, 'DISMISSED')}>تجاهل</Button></div>}
              </div>
            ))}
          </GlassCard>
          <GlassCard className="space-y-3">
            <h2 className="font-extrabold text-lg">المراجعات ({reviews.length})</h2>
            {reviews.map((rev) => (
              <div key={rev.id} className="p-3 rounded-2xl bg-white/5 flex items-start justify-between gap-2">
                <div><p className="font-bold text-sm">{rev.userName} ({rev.rating}★)</p><p className="text-xs text-slate-400 mt-1">{rev.comment}</p></div>
                <Button size="sm" variant="danger" onClick={() => deleteReview(rev.id)} icon={<Trash2 className="w-3.5 h-3.5" />} />
              </div>
            ))}
          </GlassCard>
        </div>
      )}

      {tab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard className="space-y-4">
            <h2 className="font-extrabold text-lg">إعدادات المتجر</h2>
            <input value={settings.storeName} onChange={(e) => updateSettings({ storeName: e.target.value })} className="w-full rounded-xl p-2.5 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
            <input type="number" value={settings.maxUploadSizeMb} onChange={(e) => updateSettings({ maxUploadSizeMb: Number(e.target.value) })} className="w-full rounded-xl p-2.5 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
            {[
              { key: 'allowPublicRegistration', label: 'السماح بتسجيل المستخدمين' },
              { key: 'requireAppReviewBeforePublish', label: 'مراجعة الإدارة قبل النشر' },
              { key: 'pushNotificationsEnabled', label: 'الإشعارات' },
              { key: 'maintenanceMode', label: 'وضع الصيانة' },
            ].map((opt) => {
              const key = opt.key as keyof typeof settings;
              return (
                <label key={key} className="flex items-center justify-between text-sm cursor-pointer">
                  <span>{opt.label}</span>
                  <input type="checkbox" checked={Boolean(settings[key])} onChange={(e) => updateSettings({ [key]: e.target.checked })} className="w-4 h-4 accent-brand-600" />
                </label>
              );
            })}
          </GlassCard>
          <GlassCard className="space-y-3">
            <h2 className="font-extrabold text-lg">سجل العمليات (Audit Logs)</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {auditLogs.map((l) => (
                <div key={l.id} className="p-3 rounded-xl bg-white/5 text-xs space-y-1">
                  <div className="flex justify-between font-bold"><span className="text-brand-400">{l.action}</span><span className="text-slate-400">{l.actorName}</span></div>
                  <p className="text-slate-300">{l.details}</p>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      <Modal isOpen={Boolean(rejectId)} onClose={() => setRejectId(null)} title="سبب رفض التطبيق">
        <form onSubmit={(e) => { e.preventDefault(); if (!rejectId) return; updateApp(rejectId, { status: 'REJECTED', rejectionReason: rejectReason }, 'REJECT_APP'); setRejectId(null); setRejectReason(''); showToast('تم رفض التطبيق.', 'info'); }} className="space-y-4">
          <textarea required rows={3} value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="اكتب السبب بوضوح..." className="w-full rounded-xl p-3 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
          <Button type="submit" variant="danger" className="w-full">تأكيد الرفض</Button>
        </form>
      </Modal>
    </div>
  );
};
