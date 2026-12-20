import React, { useMemo, useState } from 'react';
import {
  Activity, AppWindow, ArrowDown, ArrowUp, Check, Edit3, FolderTree,
  Layers, Link2, MessageSquareWarning, Plus, RefreshCw, Settings, Shield, Trash2, Upload, Users, X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useStore, AdminAppPayload } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { hasPermission, validateImageFile, validatePackageFile } from '@/security/rbac';
import { storageService } from '@/services/storage.service';
import { AppItem, PackageFormat, Role } from '@/types/domain';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

type AdminTab = 'dashboard' | 'apps' | 'developers' | 'users' | 'content' | 'moderation' | 'settings';
type AppFilter = 'ALL' | 'APP' | 'GAME' | 'MOD_APP' | 'MOD_GAME' | 'PENDING' | 'BROKEN';

export const AdminPanelPage: React.FC = () => {
  const { currentUser, users, accessToken, adminUpdateUser, adminDeleteUser } = useAuth();
  const {
    apps, categories, developers, banners, reviews, reports, auditLogs, settings,
    adminCreateApp, adminEditApp, updateApp, releaseAppVersion, deleteAppVersion, deleteApp,
    checkAllLinks, upsertCategory, deleteCategory, reorderCategory, upsertBanner, deleteBanner,
    updateDeveloperStatus, deleteReview, resolveReport, updateSettings,
  } = useStore();
  const { showToast } = useToast();

  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [appFilter, setAppFilter] = useState<AppFilter>('ALL');
  const [appSearch, setAppSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [checkingLinks, setCheckingLinks] = useState(false);

  // Reject Modal
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Manual Add / Edit App Modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<AppItem | null>(null);
  const [savingApp, setSavingApp] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const [pkgFile, setPkgFile] = useState<File | null>(null);
  const [form, setForm] = useState({
    name: '', appType: 'GAME' as 'APP' | 'GAME', status: 'PUBLISHED' as AppItem['status'],
    categoryId: categories[0]?.id || 'cat-games', subcategoryId: '', developerName: 'مَدَار',
    packageName: '', abiArch: 'Universal (arm64-v8a)', iconUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=256&fit=crop',
    screenshotsText: '', shortDescription: '', fullDescription: '', tagsText: '', extraInfo: '',
    isMod: true, modFeaturesText: '', isFeatured: false, isEditorsChoice: false, isTrending: false,
    versionName: '1.0.0', format: 'APK' as PackageFormat, sizeLabel: '50 MB',
    mirrorUrl: '', changelog: 'إصدار جديد', updatedAt: new Date().toISOString().slice(0, 10),
  });

  // Version Manager Modal
  const [verApp, setVerApp] = useState<AppItem | null>(null);
  const [newVerName, setNewVerName] = useState('');
  const [newVerFmt, setNewVerFmt] = useState<PackageFormat>('APK');
  const [newVerSize, setNewVerSize] = useState('60 MB');
  const [newVerMirror, setNewVerMirror] = useState('');
  const [newVerNote, setNewVerNote] = useState('');
  const [newVerFile, setNewVerFile] = useState<File | null>(null);

  // Category & Banner Forms
  const [catAr, setCatAr] = useState(''); const [catEn, setCatEn] = useState('');
  const [catColor, setCatColor] = useState('#6366f1'); const [catParent, setCatParent] = useState('');
  const [catKind, setCatKind] = useState<'BOTH' | 'APP' | 'GAME'>('BOTH');
  const [banTitle, setBanTitle] = useState(''); const [banSub, setBanSub] = useState(''); const [banPath, setBanPath] = useState('/explore');

  const stats = useMemo(() => ({
    published: apps.filter((a) => a.status === 'PUBLISHED').length,
    pending: apps.filter((a) => a.status === 'PENDING_REVIEW').length,
    games: apps.filter((a) => a.appType === 'GAME').length,
    mods: apps.filter((a) => a.isMod).length,
    broken: apps.filter((a) => a.linkStatus === 'BROKEN').length,
    downloads: apps.reduce((s, a) => s + a.downloadsCount, 0),
  }), [apps]);

  const filteredApps = useMemo(() => {
    const q = appSearch.trim().toLowerCase();
    return apps.filter((a) => {
      if (appFilter === 'APP' && a.appType === 'GAME') return false;
      if (appFilter === 'GAME' && a.appType !== 'GAME') return false;
      if (appFilter === 'MOD_APP' && (a.appType === 'GAME' || !a.isMod)) return false;
      if (appFilter === 'MOD_GAME' && (a.appType !== 'GAME' || !a.isMod)) return false;
      if (appFilter === 'PENDING' && a.status !== 'PENDING_REVIEW') return false;
      if (appFilter === 'BROKEN' && a.linkStatus !== 'BROKEN') return false;
      return !q || a.name.toLowerCase().includes(q) || a.developerName.toLowerCase().includes(q);
    });
  }, [apps, appFilter, appSearch]);

  const filteredUsers = users.filter((u) => u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase()));
  const series = period === 'daily' ? [42, 65, 58, 90, 76, 110, 95] : period === 'weekly' ? [320, 410, 380, 520, 610, 590, 740] : [1800, 2100, 2400, 2900, 3300, 3800, 4500];

  const openCreateModal = () => {
    setEditingApp(null); setPkgFile(null); setUploadPct(0);
    setForm({
      name: '', appType: 'GAME', status: 'PUBLISHED', categoryId: categories[0]?.id || 'cat-games', subcategoryId: '',
      developerName: 'مَدَار', packageName: '', abiArch: 'Universal (arm64-v8a)',
      iconUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=256&fit=crop',
      screenshotsText: '', shortDescription: '', fullDescription: '', tagsText: '', extraInfo: '',
      isMod: true, modFeaturesText: '', isFeatured: false, isEditorsChoice: false, isTrending: false,
      versionName: '1.0.0', format: 'APK', sizeLabel: '50 MB', mirrorUrl: '', changelog: 'إصدار جديد',
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    setEditorOpen(true);
  };

  const openEditModal = (app: AppItem) => {
    setEditingApp(app); setPkgFile(null); setUploadPct(0);
    setForm({
      name: app.name, appType: app.appType || 'APP', status: app.status,
      categoryId: app.categoryId, subcategoryId: app.subcategoryId || '', developerName: app.developerName,
      packageName: app.packageName || '', abiArch: app.abiArch || 'Universal (arm64-v8a)',
      iconUrl: app.iconUrl, screenshotsText: app.screenshots.join('\n'),
      shortDescription: app.shortDescription, fullDescription: app.fullDescription,
      tagsText: app.tags.join(', '), extraInfo: app.extraInfo || '',
      isMod: Boolean(app.isMod), modFeaturesText: (app.modFeatures || []).join('\n'),
      isFeatured: app.isFeatured, isEditorsChoice: app.isEditorsChoice, isTrending: app.isTrending,
      versionName: app.currentVersion.versionName, format: app.currentVersion.format,
      sizeLabel: app.currentVersion.sizeLabel, mirrorUrl: app.currentVersion.mirrorUrl || '',
      changelog: app.currentVersion.changelog, updatedAt: String(app.updatedAt || '').slice(0, 10),
    });
    setEditorOpen(true);
  };

  const handleSaveApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingApp && !pkgFile && !form.mirrorUrl.trim()) {
      return showToast('ارفع ملف APK/AAB/XAPK أو ضع رابط تحميل خارجي.', 'error');
    }
    setSavingApp(true);
    try {
      let objectKey: string | undefined;
      let fmt = form.format;
      let sizeBytes = 0;
      let sizeLabel = form.sizeLabel;
      if (pkgFile) {
        const chk = validatePackageFile(pkgFile, settings.maxUploadSizeMb);
        if (!chk.valid || !chk.detectedFormat) { showToast(chk.error || 'ملف غير صالح', 'error'); setSavingApp(false); return; }
        fmt = chk.detectedFormat; sizeBytes = pkgFile.size; sizeLabel = `${(pkgFile.size / (1024 * 1024)).toFixed(1)} MB`;
        const up = await storageService.uploadPackage(pkgFile, editingApp?.id || `app-${Date.now()}`, form.versionName, setUploadPct, accessToken);
        objectKey = up.objectKey;
      }

      const payload: AdminAppPayload = {
        name: form.name, appType: form.appType, status: form.status, categoryId: form.categoryId,
        subcategoryId: form.subcategoryId || undefined, developerName: form.developerName,
        packageName: form.packageName || undefined, abiArch: form.abiArch, iconUrl: form.iconUrl,
        screenshots: form.screenshotsText.split('\n').map((s) => s.trim()).filter(Boolean),
        shortDescription: form.shortDescription || form.fullDescription.slice(0, 120),
        fullDescription: form.fullDescription, tags: form.tagsText.split(',').map((s) => s.trim()).filter(Boolean),
        extraInfo: form.extraInfo || undefined, isMod: form.isMod,
        modFeatures: form.modFeaturesText.split('\n').map((s) => s.trim()).filter(Boolean),
        isFeatured: form.isFeatured, isEditorsChoice: form.isEditorsChoice, isTrending: form.isTrending,
        versionName: form.versionName, format: fmt, sizeBytes, sizeLabel,
        mirrorUrl: form.mirrorUrl.trim() || undefined, objectKey, changelog: form.changelog,
        updatedAt: new Date(form.updatedAt).toISOString(),
      };

      if (editingApp) {
        await adminEditApp(editingApp.id, payload);
        showToast('تم تعديل بيانات التطبيق بنجاح!', 'success');
      } else {
        await adminCreateApp(payload);
        showToast('تمت إضافة ونشر العنصر بنجاح!', 'success');
      }
      setEditorOpen(false);
    } catch (err: any) {
      showToast(err?.message || 'حدث خطأ أثناء الحفظ.', 'error');
    } finally { setSavingApp(false); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-3xl font-extrabold flex items-center gap-2"><Shield className="w-7 h-7 text-brand-500" /> لوحة تحكم المالك</h1>
          <p className="text-xs text-slate-400">سيطرة كاملة من الهاتف على التطبيقات والألعاب والروابط والمستخدمين</p>
        </div>
        <Button onClick={openCreateModal} icon={<Plus className="w-4 h-4" />}>إضافة تطبيق / لعبة</Button>
      </div>

      {/* Mobile-friendly horizontal scrollable tabs */}
      <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1">
        {[
          { id: 'dashboard', label: 'الإحصائيات', icon: Activity },
          { id: 'apps', label: `التطبيقات والألعاب (${apps.length})`, icon: AppWindow },
          { id: 'content', label: 'التصنيفات والبنرات', icon: FolderTree },
          { id: 'developers', label: 'المطورون', icon: Layers },
          { id: 'users', label: 'المستخدمون', icon: Users },
          { id: 'moderation', label: 'التقييمات والبلاغات', icon: MessageSquareWarning },
          { id: 'settings', label: 'الإعدادات والسجلات', icon: Settings },
        ].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id as AdminTab)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold shrink-0 ${tab === t.id ? 'bg-brand-600 text-white shadow-glow' : 'glass-panel'}`}>
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {/* 1. DASHBOARD */}
      {tab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <GlassCard><p className="text-xs text-slate-400">المستخدمون</p><p className="text-2xl font-extrabold">{users.length}</p></GlassCard>
            <GlassCard><p className="text-xs text-slate-400">إجمالي التنزيلات</p><p className="text-2xl font-extrabold text-emerald-500">{stats.downloads.toLocaleString()}</p></GlassCard>
            <GlassCard><p className="text-xs text-slate-400">التطبيقات والألعاب</p><p className="text-2xl font-extrabold">{apps.length} ({stats.games} لعبة)</p></GlassCard>
            <GlassCard><p className="text-xs text-slate-400">النسخ المعدلة MOD</p><p className="text-2xl font-extrabold text-amber-400">{stats.mods}</p></GlassCard>
            <GlassCard><p className="text-xs text-slate-400">منشورة</p><p className="text-2xl font-extrabold text-emerald-400">{stats.published}</p></GlassCard>
            <GlassCard><p className="text-xs text-slate-400">بانتظار المراجعة</p><p className="text-2xl font-extrabold text-amber-400">{stats.pending}</p></GlassCard>
            <GlassCard><p className="text-xs text-slate-400">روابط معطلة</p><p className="text-2xl font-extrabold text-rose-500">{stats.broken}</p></GlassCard>
            <GlassCard><p className="text-xs text-slate-400">البلاغات المفتوحة</p><p className="text-2xl font-extrabold">{reports.filter((r) => r.status === 'OPEN').length}</p></GlassCard>
          </div>
          <GlassCard className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold">مؤشر التحميلات</h2>
              <div className="flex gap-1">{(['daily', 'weekly', 'monthly'] as const).map((p) => (
                <button key={p} onClick={() => setPeriod(p)} className={`px-3 py-1 rounded-xl text-xs font-bold ${period === p ? 'bg-brand-600 text-white' : 'bg-white/5'}`}>{p === 'daily' ? 'يومي' : p === 'weekly' ? 'أسبوعي' : 'شهري'}</button>
              ))}</div>
            </div>
            <div className="h-40 flex items-end gap-3 pt-4">
              {series.map((v, i) => <div key={i} className="flex-1 flex flex-col items-center gap-1"><span className="text-[10px] text-slate-400">{v}</span><div className="w-full rounded-t-xl bg-gradient-to-t from-brand-600 to-emerald-400" style={{ height: `${Math.round((v / Math.max(...series)) * 100)}%` }} /></div>)}
            </div>
          </GlassCard>
        </div>
      )}

      {/* 2. APPS & GAMES MANAGEMENT */}
      {tab === 'apps' && (
        <div className="space-y-4">
          <GlassCard className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-3 justify-between">
              <input value={appSearch} onChange={(e) => setAppSearch(e.target.value)} placeholder="ابحث باسم التطبيق أو اللعبة أو المطور..." className="flex-1 rounded-xl px-3.5 py-2 text-xs bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" loading={checkingLinks} onClick={async () => {
                  setCheckingLinks(true);
                  try { const r = await checkAllLinks(); showToast(`تم فحص ${r.checked} رابط (${r.broken} معطل).`, r.broken > 0 ? 'error' : 'success'); }
                  finally { setCheckingLinks(false); }
                }} icon={<Link2 className="w-3.5 h-3.5" />}>فحص الروابط</Button>
                <Button size="sm" onClick={openCreateModal} icon={<Plus className="w-3.5 h-3.5" />}>إضافة يدوية</Button>
              </div>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar">
              {[
                { id: 'ALL', label: 'الكل' }, { id: 'APP', label: 'التطبيقات' }, { id: 'GAME', label: 'الألعاب' },
                { id: 'MOD_APP', label: 'MOD APK' }, { id: 'MOD_GAME', label: 'MOD Games' },
                { id: 'PENDING', label: 'معلق' }, { id: 'BROKEN', label: 'روابط معطلة' },
              ].map((f) => (
                <button key={f.id} onClick={() => setAppFilter(f.id as AppFilter)} className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 ${appFilter === f.id ? 'bg-brand-600 text-white' : 'bg-white/5 text-slate-400'}`}>{f.label}</button>
              ))}
            </div>
          </GlassCard>

          <div className="space-y-3">
            {filteredApps.map((app) => (
              <GlassCard key={app.id} className="space-y-3 p-4">
                <div className="flex items-start gap-3">
                  <img src={app.iconUrl} alt={app.name} className="w-14 h-14 rounded-2xl object-cover shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-extrabold text-sm sm:text-base">{app.name}</span>
                      <Badge tone={app.appType === 'GAME' ? 'emerald' : 'brand'}>{app.appType === 'GAME' ? 'لعبة' : 'تطبيق'}</Badge>
                      {app.isMod && <Badge tone="amber">MOD</Badge>}
                      <Badge tone={app.status === 'PUBLISHED' ? 'emerald' : app.status === 'PENDING_REVIEW' ? 'amber' : 'rose'}>{app.status}</Badge>
                      {app.linkStatus === 'BROKEN' && <Badge tone="rose">رابط معطل</Badge>}
                    </div>
                    <p className="text-xs text-slate-400 mt-1">v{app.currentVersion.versionName} • {app.currentVersion.format} • {app.currentVersion.sizeLabel} • {app.downloadsCount} تحميل</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                  <Button size="sm" variant="secondary" onClick={() => openEditModal(app)} icon={<Edit3 className="w-3.5 h-3.5" />}>تعديل</Button>
                  <Button size="sm" variant="secondary" onClick={() => { setVerApp(app); setNewVerName(`${app.currentVersion.versionName}.1`); }} icon={<RefreshCw className="w-3.5 h-3.5" />}>الإصدارات</Button>
                  {app.status !== 'PUBLISHED' && <Button size="sm" onClick={() => updateApp(app.id, { status: 'PUBLISHED', rejectionReason: undefined }, 'APPROVE')} icon={<Check className="w-3.5 h-3.5" />}>نشر</Button>}
                  {app.status === 'PENDING_REVIEW' && <Button size="sm" variant="danger" onClick={() => setRejectId(app.id)} icon={<X className="w-3.5 h-3.5" />}>رفض</Button>}
                  <Button size="sm" variant="secondary" onClick={() => updateApp(app.id, { isFeatured: !app.isFeatured }, 'FEATURE')}>{app.isFeatured ? 'إلغاء التمييز' : 'تمييز'}</Button>
                  <Button size="sm" variant="secondary" onClick={() => updateApp(app.id, { status: app.status === 'HIDDEN' ? 'PUBLISHED' : 'HIDDEN' }, 'HIDE')}>{app.status === 'HIDDEN' ? 'إظهار' : 'إخفاء'}</Button>
                  <Button size="sm" variant="secondary" onClick={() => updateApp(app.id, { isDownloadDisabled: !app.isDownloadDisabled }, 'LOCK')}>{app.isDownloadDisabled ? 'فتح التحميل' : 'قفل التحميل'}</Button>
                  {hasPermission(currentUser?.role, 'app:delete_any') && <Button size="sm" variant="danger" onClick={() => deleteApp(app.id)} icon={<Trash2 className="w-3.5 h-3.5" />} />}
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* 3. CATEGORIES (MAIN & SUB) & BANNERS */}
      {tab === 'content' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard className="space-y-4">
            <h2 className="font-extrabold">التصنيفات الرئيسية والفرعية</h2>
            <form onSubmit={(e) => {
              e.preventDefault();
              upsertCategory({ id: `cat-${Date.now()}`, slug: catEn.toLowerCase().replace(/\s+/g, '-') || `cat-${Date.now()}`, nameAr: catAr, nameEn: catEn, iconName: 'Tag', color: catColor, order: categories.length + 1, isActive: true, parentId: catParent || null, kind: catKind });
              setCatAr(''); setCatEn(''); showToast('تمت إضافة التصنيف', 'success');
            }} className="space-y-2">
              <div className="flex gap-2">
                <input required value={catAr} onChange={(e) => setCatAr(e.target.value)} placeholder="الاسم بالعربية" className="flex-1 rounded-xl p-2 text-xs bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
                <input required value={catEn} onChange={(e) => setCatEn(e.target.value)} placeholder="English" className="flex-1 rounded-xl p-2 text-xs bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
                <input type="color" value={catColor} onChange={(e) => setCatColor(e.target.value)} className="w-10 h-9 rounded-xl" />
              </div>
              <div className="flex gap-2">
                <select value={catKind} onChange={(e) => setCatKind(e.target.value as any)} className="rounded-xl p-2 text-xs bg-slate-100 dark:bg-obsidian-850 border border-white/10">
                  <option value="BOTH">للتطبيقات والألعاب</option><option value="APP">تطبيقات فقط</option><option value="GAME">ألعاب فقط</option>
                </select>
                <select value={catParent} onChange={(e) => setCatParent(e.target.value)} className="flex-1 rounded-xl p-2 text-xs bg-slate-100 dark:bg-obsidian-850 border border-white/10">
                  <option value="">تصنيف رئيسي</option>
                  {categories.filter((c) => !c.parentId).map((c) => <option key={c.id} value={c.id}>فرعي تحت: {c.nameAr}</option>)}
                </select>
                <Button size="sm" type="submit" icon={<Plus className="w-4 h-4" />}>حفظ</Button>
              </div>
            </form>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {[...categories].sort((a, b) => a.order - b.order).map((c) => (
                <div key={c.id} className="p-2.5 rounded-xl bg-white/5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full" style={{ backgroundColor: c.color }} /><span className="font-bold">{c.nameAr}</span>{c.parentId && <Badge tone="slate">فرعي</Badge>}</div>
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
            <h2 className="font-extrabold">بنرات الرئيسية</h2>
            <form onSubmit={(e) => { e.preventDefault(); upsertBanner({ id: `ban-${Date.now()}`, title: banTitle, subtitle: banSub, ctaLabel: 'استكشف', targetPath: banPath, imageUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&fit=crop', accentColor: '#6366f1', isActive: true, order: banners.length + 1 }); setBanTitle(''); setBanSub(''); showToast('تمت الإضافة', 'success'); }} className="space-y-2">
              <input required value={banTitle} onChange={(e) => setBanTitle(e.target.value)} placeholder="عنوان البنر" className="w-full rounded-xl p-2 text-xs bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
              <input required value={banSub} onChange={(e) => setBanSub(e.target.value)} placeholder="النص الفرعي" className="w-full rounded-xl p-2 text-xs bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
              <div className="flex gap-2">
                <input value={banPath} onChange={(e) => setBanPath(e.target.value)} placeholder="الرابط (/explore?tab=mod-games)" className="flex-1 rounded-xl p-2 text-xs bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
                <Button size="sm" type="submit">إضافة</Button>
              </div>
            </form>
            {banners.map((b) => (
              <div key={b.id} className="p-3 rounded-xl bg-white/5 flex items-center justify-between gap-2">
                <div className="min-w-0"><p className="font-bold text-xs truncate">{b.title}</p><p className="text-[11px] text-slate-400 truncate">{b.targetPath}</p></div>
                <div className="flex gap-2 shrink-0">
                  <Button size="sm" variant="secondary" onClick={() => upsertBanner({ ...b, isActive: !b.isActive })}>{b.isActive ? 'تعطيل' : 'تفعيل'}</Button>
                  <Button size="sm" variant="danger" onClick={() => deleteBanner(b.id)}>حذف</Button>
                </div>
              </div>
            ))}
          </GlassCard>
        </div>
      )}

      {/* 4. DEVELOPERS */}
      {tab === 'developers' && (
        <GlassCard className="space-y-3">
          <h2 className="font-extrabold">المطورون</h2>
          {developers.map((d) => (
            <div key={d.id} className="p-3 rounded-2xl bg-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div><div className="flex items-center gap-2"><span className="font-bold">{d.studioName}</span><Badge tone={d.status === 'APPROVED' ? 'emerald' : 'amber'}>{d.status}</Badge></div><p className="text-xs text-slate-400">{d.supportEmail}</p></div>
              <div className="flex gap-2"><Button size="sm" onClick={() => updateDeveloperStatus(d.id, 'APPROVED')}>قبول</Button><Button size="sm" variant="secondary" onClick={() => updateDeveloperStatus(d.id, 'SUSPENDED')}>إيقاف</Button><Button size="sm" variant="danger" onClick={() => updateDeveloperStatus(d.id, 'REJECTED')}>رفض</Button></div>
            </div>
          ))}
        </GlassCard>
      )}

      {/* 5. USERS */}
      {tab === 'users' && (
        <GlassCard className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-extrabold">المستخدمون ({users.length})</h2><input value={userSearch} onChange={(e) => setUserSearch(e.target.value)} placeholder="بحث..." className="rounded-xl px-3 py-2 text-xs bg-slate-100 dark:bg-obsidian-850 border border-white/10" /></div>
          {filteredUsers.map((u) => (
            <div key={u.id} className="p-3 rounded-2xl bg-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3"><img src={u.avatarUrl} alt={u.name} className="w-10 h-10 rounded-xl" /><div><div className="flex items-center gap-2"><span className="font-bold text-sm">{u.name}</span><Badge>{u.role}</Badge>{u.isBanned && <Badge tone="rose">محظور</Badge>}</div><p className="text-xs text-slate-400">{u.email}</p></div></div>
              <div className="flex flex-wrap gap-2">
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

      {/* 6. MODERATION */}
      {tab === 'moderation' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard className="space-y-3"><h2 className="font-extrabold">البلاغات ({reports.length})</h2>
            {reports.map((r) => (
              <div key={r.id} className="p-3 rounded-2xl bg-white/5 space-y-2">
                <div className="flex justify-between"><span className="font-bold text-sm">{r.appName}</span><Badge tone={r.status === 'OPEN' ? 'rose' : 'emerald'}>{r.status}</Badge></div>
                <p className="text-xs text-slate-400">{r.reason}: {r.details}</p>
                {r.status === 'OPEN' && <div className="flex gap-2"><Button size="sm" onClick={() => resolveReport(r.id, 'RESOLVED')}>تم الحل</Button><Button size="sm" variant="secondary" onClick={() => resolveReport(r.id, 'DISMISSED')}>تجاهل</Button></div>}
              </div>
            ))}
          </GlassCard>
          <GlassCard className="space-y-3"><h2 className="font-extrabold">المراجعات ({reviews.length})</h2>
            {reviews.map((rev) => (
              <div key={rev.id} className="p-3 rounded-2xl bg-white/5 flex justify-between gap-2">
                <div><p className="font-bold text-sm">{rev.userName} ({rev.rating}★)</p><p className="text-xs text-slate-400">{rev.comment}</p></div>
                <Button size="sm" variant="danger" onClick={() => deleteReview(rev.id)} icon={<Trash2 className="w-3.5 h-3.5" />} />
              </div>
            ))}
          </GlassCard>
        </div>
      )}

      {/* 7. SETTINGS & AUDIT LOGS */}
      {tab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard className="space-y-3"><h2 className="font-extrabold">إعدادات المتجر</h2>
            <input value={settings.storeName} onChange={(e) => updateSettings({ storeName: e.target.value })} className="w-full rounded-xl p-2.5 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
            <input type="number" value={settings.maxUploadSizeMb} onChange={(e) => updateSettings({ maxUploadSizeMb: Number(e.target.value) })} className="w-full rounded-xl p-2.5 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
            {[
              { key: 'allowPublicRegistration', label: 'السماح بتسجيل المستخدمين' },
              { key: 'requireAppReviewBeforePublish', label: 'مراجعة الإدارة لطلبات المطورين' },
              { key: 'maintenanceMode', label: 'وضع الصيانة' },
            ].map((o) => {
              const k = o.key as keyof typeof settings;
              return <label key={k} className="flex items-center justify-between text-sm"><span>{o.label}</span><input type="checkbox" checked={Boolean(settings[k])} onChange={(e) => updateSettings({ [k]: e.target.checked })} className="w-4 h-4 accent-brand-600" /></label>;
            })}
          </GlassCard>
          <GlassCard className="space-y-2"><h2 className="font-extrabold">سجل العمليات</h2>
            <div className="space-y-2 max-h-80 overflow-y-auto">{auditLogs.map((l) => (
              <div key={l.id} className="p-2.5 rounded-xl bg-white/5 text-xs"><div className="flex justify-between font-bold"><span className="text-brand-400">{l.action}</span><span className="text-slate-400">{l.actorName}</span></div><p className="text-slate-300">{l.details}</p></div>
            ))}</div>
          </GlassCard>
        </div>
      )}

      {/* MANUAL ADD / EDIT MODAL */}
      <Modal isOpen={editorOpen} onClose={() => setEditorOpen(false)} title={editingApp ? `تعديل: ${editingApp.name}` : 'إضافة تطبيق / لعبة يدوياً'} maxWidth="max-w-2xl">
        <form onSubmit={handleSaveApp} className="space-y-3 text-xs sm:text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="اسم التطبيق أو اللعبة" className="rounded-xl p-2.5 bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
            <input required value={form.developerName} onChange={(e) => setForm({ ...form, developerName: e.target.value })} placeholder="اسم المطور" className="rounded-xl p-2.5 bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
            <select value={form.appType} onChange={(e) => setForm({ ...form, appType: e.target.value as any })} className="rounded-xl p-2.5 bg-slate-100 dark:bg-obsidian-850 border border-white/10">
              <option value="GAME">لعبة (Game)</option><option value="APP">تطبيق (App)</option>
            </select>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as any })} className="rounded-xl p-2.5 bg-slate-100 dark:bg-obsidian-850 border border-white/10">
              <option value="PUBLISHED">منشور فوراً</option><option value="HIDDEN">مخفي</option><option value="PENDING_REVIEW">قيد المراجعة</option>
            </select>
            <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="rounded-xl p-2.5 bg-slate-100 dark:bg-obsidian-850 border border-white/10">
              {categories.filter((c) => !c.parentId).map((c) => <option key={c.id} value={c.id}>{c.nameAr}</option>)}
            </select>
            <select value={form.subcategoryId} onChange={(e) => setForm({ ...form, subcategoryId: e.target.value })} className="rounded-xl p-2.5 bg-slate-100 dark:bg-obsidian-850 border border-white/10">
              <option value="">بدون تصنيف فرعي</option>
              {categories.filter((c) => c.parentId).map((c) => <option key={c.id} value={c.id}>{c.nameAr}</option>)}
            </select>
          </div>
          <textarea required rows={3} value={form.fullDescription} onChange={(e) => setForm({ ...form, fullDescription: e.target.value })} placeholder="الوصف الكامل..." className="w-full rounded-xl p-2.5 bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input value={form.tagsText} onChange={(e) => setForm({ ...form, tagsText: e.target.value })} placeholder="الكلمات المفتاحية (مفصولة بفاصلة)" className="rounded-xl p-2.5 bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
            <input type="date" value={form.updatedAt} onChange={(e) => setForm({ ...form, updatedAt: e.target.value })} className="rounded-xl p-2.5 bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
          </div>
          <input value={form.extraInfo} onChange={(e) => setForm({ ...form, extraInfo: e.target.value })} placeholder="معلومات إضافية (متطلبات، ملاحظات تثبيت OBB...)" className="w-full rounded-xl p-2.5 bg-slate-100 dark:bg-obsidian-850 border border-white/10" />

          <div className="flex flex-wrap gap-4 py-1">
            <label className="flex items-center gap-1.5 font-bold"><input type="checkbox" checked={form.isMod} onChange={(e) => setForm({ ...form, isMod: e.target.checked })} className="accent-amber-500" /> نسخة معدلة MOD</label>
            <label className="flex items-center gap-1.5 font-bold"><input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} className="accent-brand-500" /> مميز</label>
            <label className="flex items-center gap-1.5 font-bold"><input type="checkbox" checked={form.isTrending} onChange={(e) => setForm({ ...form, isTrending: e.target.checked })} className="accent-emerald-500" /> رائج</label>
          </div>
          {form.isMod && <textarea rows={2} value={form.modFeaturesText} onChange={(e) => setForm({ ...form, modFeaturesText: e.target.value })} placeholder="مميزات التعديل (كل ميزة في سطر)" className="w-full rounded-xl p-2.5 bg-slate-100 dark:bg-obsidian-850 border border-amber-500/30" />}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label className="glass-panel rounded-xl p-2.5 cursor-pointer text-xs"><span className="font-bold block mb-1">رفع الأيقونة</span>
              <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (!f || !validateImageFile(f).valid) return; setForm({ ...form, iconUrl: (await storageService.uploadImage(f, 'icons', accessToken)).cdnUrl }); }} />
            </label>
            <label className="glass-panel rounded-xl p-2.5 cursor-pointer text-xs"><span className="font-bold block mb-1">رفع لقطات الشاشة</span>
              <input type="file" multiple accept="image/*" onChange={async (e) => { const urls: string[] = []; for (const f of Array.from(e.target.files || []).slice(0, 5)) if (validateImageFile(f).valid) urls.push((await storageService.uploadImage(f, 'screenshots', accessToken)).cdnUrl); setForm({ ...form, screenshotsText: urls.join('\n') }); }} />
            </label>
          </div>
          <input value={form.iconUrl} onChange={(e) => setForm({ ...form, iconUrl: e.target.value })} placeholder="أو رابط الأيقونة مباشرة" className="w-full rounded-xl p-2 bg-slate-100 dark:bg-obsidian-850 border border-white/10 text-xs" />

          {!editingApp && (
            <div className="p-3 rounded-2xl bg-brand-500/5 border border-brand-500/20 space-y-2.5">
              <p className="font-bold text-xs text-brand-400">بيانات الإصدار وطريقة التحميل (رفع APK أو رابط خارجي)</p>
              <div className="grid grid-cols-3 gap-2">
                <input required value={form.versionName} onChange={(e) => setForm({ ...form, versionName: e.target.value })} placeholder="الإصدار" className="rounded-xl p-2 bg-obsidian-850 border border-white/10 text-xs" />
                <select value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value as PackageFormat })} className="rounded-xl p-2 bg-obsidian-850 border border-white/10 text-xs"><option value="APK">APK</option><option value="XAPK">XAPK</option><option value="AAB">AAB</option></select>
                <input required value={form.sizeLabel} onChange={(e) => setForm({ ...form, sizeLabel: e.target.value })} placeholder="الحجم" className="rounded-xl p-2 bg-obsidian-850 border border-white/10 text-xs" />
              </div>
              <input value={form.mirrorUrl} onChange={(e) => setForm({ ...form, mirrorUrl: e.target.value })} placeholder="الطريقة 2: رابط تحميل خارجي مباشر (CDN / MediaFire / Drive...)" className="w-full rounded-xl p-2 bg-obsidian-850 border border-white/10 text-xs" />
              <label className="block glass-panel rounded-xl p-3 cursor-pointer border-dashed border border-brand-500/40 text-center text-xs">
                <Upload className="w-4 h-4 inline ml-1" />{pkgFile ? pkgFile.name : 'الطريقة 1: رفع ملف APK / XAPK / AAB مباشرة للسيرفر'}
                <input type="file" accept=".apk,.aab,.xapk" className="hidden" onChange={(e) => setPkgFile(e.target.files?.[0] || null)} />
              </label>
              {uploadPct > 0 && <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden"><div className="h-full bg-brand-500" style={{ width: `${uploadPct}%` }} /></div>}
            </div>
          )}
          <Button type="submit" loading={savingApp} className="w-full">{editingApp ? 'حفظ التعديلات' : 'نشر في المتجر'}</Button>
        </form>
      </Modal>

      {/* VERSION MANAGER MODAL */}
      <Modal isOpen={Boolean(verApp)} onClose={() => setVerApp(null)} title={`إدارة إصدارات: ${verApp?.name}`}>
        <div className="space-y-4">
          <form onSubmit={async (e) => {
            e.preventDefault(); if (!verApp || (!newVerFile && !newVerMirror.trim())) return showToast('ارفع ملفاً أو أضف رابطاً.', 'error');
            let fmt = newVerFmt; let objKey: string | undefined; let sizeB = 0; let sizeL = newVerSize;
            if (newVerFile) {
              const chk = validatePackageFile(newVerFile, settings.maxUploadSizeMb);
              if (!chk.valid || !chk.detectedFormat) return showToast(chk.error || 'ملف غير صالح', 'error');
              fmt = chk.detectedFormat; sizeB = newVerFile.size; sizeL = `${(newVerFile.size / (1024 * 1024)).toFixed(1)} MB`;
              objKey = (await storageService.uploadPackage(newVerFile, verApp.id, newVerName, undefined, accessToken)).objectKey;
            }
            await releaseAppVersion(verApp.id, { id: `ver-${Date.now()}`, appId: verApp.id, versionName: newVerName, versionCode: verApp.currentVersion.versionCode + 1, format: fmt, sizeBytes: sizeB, sizeLabel: sizeL, minOsVersion: 'Android 9+', changelog: newVerNote, downloadUrl: newVerMirror.trim() || objKey || '#', objectKey: objKey, mirrorUrl: newVerMirror.trim() || undefined, sha256Checksum: 'verified', releaseDate: new Date().toISOString().slice(0, 10), isCurrent: true });
            setVerApp(null); setNewVerFile(null); setNewVerMirror(''); showToast('تمت إضافة الإصدار الجديد!', 'success');
          }} className="space-y-2.5 pb-4 border-b border-white/10">
            <div className="grid grid-cols-3 gap-2">
              <input required value={newVerName} onChange={(e) => setNewVerName(e.target.value)} placeholder="رقم الإصدار" className="rounded-xl p-2 text-xs bg-obsidian-850 border border-white/10" />
              <select value={newVerFmt} onChange={(e) => setNewVerFmt(e.target.value as PackageFormat)} className="rounded-xl p-2 text-xs bg-obsidian-850 border border-white/10"><option value="APK">APK</option><option value="XAPK">XAPK</option><option value="AAB">AAB</option></select>
              <input required value={newVerSize} onChange={(e) => setNewVerSize(e.target.value)} placeholder="الحجم" className="rounded-xl p-2 text-xs bg-obsidian-850 border border-white/10" />
            </div>
            <input value={newVerMirror} onChange={(e) => setNewVerMirror(e.target.value)} placeholder="رابط تحميل خارجي" className="w-full rounded-xl p-2 text-xs bg-obsidian-850 border border-white/10" />
            <input value={newVerNote} onChange={(e) => setNewVerNote(e.target.value)} placeholder="ملاحظات التحديث" className="w-full rounded-xl p-2 text-xs bg-obsidian-850 border border-white/10" />
            <input type="file" accept=".apk,.aab,.xapk" onChange={(e) => setNewVerFile(e.target.files?.[0] || null)} className="text-xs" />
            <Button type="submit" size="sm" className="w-full">إصدار تحديث جديد</Button>
          </form>
          <div className="space-y-2 max-h-56 overflow-y-auto">
            {(verApp?.versions || []).map((v) => (
              <div key={v.id} className="p-2.5 rounded-xl bg-white/5 flex items-center justify-between text-xs">
                <div><span className="font-bold">v{v.versionName}</span> ({v.format} • {v.sizeLabel})</div>
                {!v.isCurrent && <Button size="sm" variant="danger" onClick={() => deleteAppVersion(verApp!.id, v.id)} icon={<Trash2 className="w-3 h-3" />} />}
              </div>
            ))}
          </div>
        </div>
      </Modal>

      {/* REJECT REASON MODAL */}
      <Modal isOpen={Boolean(rejectId)} onClose={() => setRejectId(null)} title="رفض التطبيق">
        <form onSubmit={(e) => { e.preventDefault(); if (!rejectId) return; updateApp(rejectId, { status: 'REJECTED', rejectionReason: rejectReason }, 'REJECT'); setRejectId(null); setRejectReason(''); showToast('تم رفض التطبيق.', 'info'); }} className="space-y-4">
          <textarea required rows={3} value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="سبب الرفض..." className="w-full rounded-xl p-3 text-sm bg-obsidian-850 border border-white/10" />
          <Button type="submit" variant="danger" className="w-full">تأكيد</Button>
        </form>
      </Modal>
    </div>
  );
};
