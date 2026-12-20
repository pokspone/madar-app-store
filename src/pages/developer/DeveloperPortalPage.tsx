import React, { useMemo, useState } from 'react';
import { BarChart3, CheckCircle, Clock, Plus, Upload, XCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { validateImageFile, validatePackageFile } from '@/security/rbac';
import { storageService } from '@/services/storage.service';
import { AppItem, AppVersion } from '@/types/domain';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';

export const DeveloperPortalPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { apps, categories, developers, settings, submitApp, releaseAppVersion, applyAsDeveloper } = useStore();
  const { showToast } = useToast();

  const devProfile = developers.find((d) => d.userId === currentUser?.id);
  const myApps = useMemo(() => apps.filter((a) => a.developerId === (devProfile?.id || 'dev-1')), [apps, devProfile]);

  const [studioName, setStudioName] = useState('');
  const [supportEmail, setSupportEmail] = useState(currentUser?.email || '');
  const [bio, setBio] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [appName, setAppName] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [fullDesc, setFullDesc] = useState('');
  const [catId, setCatId] = useState(categories[0]?.id || 'cat-tools');
  const [versionName, setVersionName] = useState('1.0.0');
  const [changelog, setChangelog] = useState('الإصدار الأولي.');
  const [iconUrl, setIconUrl] = useState('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=256&fit=crop');
  const [screenshots, setScreenshots] = useState<string[]>([]);
  const [packageFile, setPackageFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const [updateTarget, setUpdateTarget] = useState<AppItem | null>(null);
  const [nextVerName, setNextVerName] = useState('');
  const [nextChangelog, setNextChangelog] = useState('');
  const [nextPkgFile, setNextPkgFile] = useState<File | null>(null);

  if (!currentUser) return null;

  if (!['DEVELOPER', 'ADMIN', 'OWNER'].includes(currentUser.role)) {
    return (
      <div className="max-w-xl mx-auto py-8 animate-fade-in">
        <GlassCard className="space-y-5">
          <h1 className="text-2xl font-extrabold">التسجيل كمطور في مَدَار</h1>
          {devProfile?.status === 'PENDING' ? <Badge tone="amber">طلبك قيد المراجعة الإدارية حالياً</Badge> : (
            <form onSubmit={(e) => {
              e.preventDefault();
              applyAsDeveloper({ userId: currentUser.id, studioName, supportEmail, bio });
              showToast('تم إرسال طلبك كمطور للمراجعة الإدارية.', 'success');
            }} className="space-y-4">
              <input required value={studioName} onChange={(e) => setStudioName(e.target.value)} placeholder="اسم الاستوديو أو المطور" className="w-full rounded-xl p-3 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
              <input required type="email" value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} placeholder="بريد الدعم" className="w-full rounded-xl p-3 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
              <textarea required rows={3} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="نبذة عن مشاريعك..." className="w-full rounded-xl p-3 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
              <Button type="submit" className="w-full">إرسال الطلب</Button>
            </form>
          )}
        </GlassCard>
      </div>
    );
  }

  const totalDownloads = myApps.reduce((s, a) => s + a.downloadsCount, 0);
  const avgRating = myApps.length > 0 ? (myApps.reduce((s, a) => s + a.ratingAvg, 0) / myApps.length).toFixed(2) : '0.0';

  const handleCreateApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!packageFile) return showToast('ارفع ملف APK أو AAB أولاً.', 'error');
    const chk = validatePackageFile(packageFile, settings.maxUploadSizeMb);
    if (!chk.valid || !chk.detectedFormat) return showToast(chk.error || 'ملف غير صالح', 'error');
    setSubmitting(true);
    try {
      const appId = `app-${Date.now()}`;
      const up = await storageService.uploadPackage(packageFile, appId, versionName, setUploadProgress);
      const newVer: AppVersion = {
        id: `ver-${Date.now()}`, appId, versionName, versionCode: 100, format: chk.detectedFormat,
        sizeBytes: packageFile.size, sizeLabel: `${(packageFile.size / (1024 * 1024)).toFixed(1)} MB`,
        minOsVersion: 'Android 10+', changelog, downloadUrl: up.cdnUrl, sha256Checksum: up.sha256Placeholder,
        releaseDate: new Date().toISOString().slice(0, 10), isCurrent: true,
      };
      submitApp({
        id: appId, slug: `${appName.toLowerCase().replace(/\s+/g, '-')}-${Date.now().toString().slice(-4)}`,
        name: appName, shortDescription: shortDesc, fullDescription: fullDesc, iconUrl,
        coverUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&fit=crop',
        screenshots, categoryId: catId, developerId: devProfile?.id || 'dev-1',
        developerName: devProfile?.studioName || currentUser.name, status: 'PENDING_REVIEW',
        isFeatured: false, isEditorsChoice: false, isTrending: false, isDownloadDisabled: false,
        sortOrder: 50, ratingAvg: 0, ratingCount: 0, downloadsCount: 0, ageRating: '4+',
        requirements: ['Android 10.0+'], tags: ['جديد'], currentVersion: newVer, versions: [newVer],
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      });
      setCreateOpen(false); setAppName(''); setPackageFile(null); setUploadProgress(0);
      showToast('تم إرسال التطبيق للمراجعة الإدارية! لن يُنشر قبل الموافقة.', 'success');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="text-2xl sm:text-3xl font-extrabold">بوابة المطورين</h1><p className="text-sm text-slate-400">إدارة التطبيقات ورفع حزم APK/AAB</p></div>
        <Button onClick={() => setCreateOpen(true)} icon={<Plus className="w-4 h-4" />}>إضافة تطبيق</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <GlassCard><p className="text-xs text-slate-400">تطبيقاتي</p><p className="text-3xl font-extrabold mt-1">{myApps.length}</p></GlassCard>
        <GlassCard><p className="text-xs text-slate-400">إجمالي التنزيلات</p><p className="text-3xl font-extrabold mt-1 text-emerald-500">{totalDownloads.toLocaleString()}</p></GlassCard>
        <GlassCard><p className="text-xs text-slate-400">متوسط التقييم</p><p className="text-3xl font-extrabold mt-1 text-amber-400 flex items-center gap-2">{avgRating}<BarChart3 className="w-6 h-6" /></p></GlassCard>
      </div>

      <GlassCard className="space-y-3">
        <h2 className="font-extrabold text-lg">قائمة التطبيقات</h2>
        {myApps.map((app) => (
          <div key={app.id} className="p-4 rounded-2xl bg-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img src={app.iconUrl} alt={app.name} className="w-12 h-12 rounded-2xl object-cover" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold">{app.name}</span>
                  {app.status === 'PUBLISHED' && <Badge tone="emerald"><CheckCircle className="w-3 h-3" /> منشور</Badge>}
                  {app.status === 'PENDING_REVIEW' && <Badge tone="amber"><Clock className="w-3 h-3" /> مراجعة</Badge>}
                  {app.status === 'REJECTED' && <Badge tone="rose"><XCircle className="w-3 h-3" /> مرفوض</Badge>}
                </div>
                <p className="text-xs text-slate-400">v{app.currentVersion.versionName} • {app.downloadsCount.toLocaleString()} تحميل</p>
                {app.rejectionReason && <p className="text-xs text-rose-500 mt-1">سبب الرفض: {app.rejectionReason}</p>}
              </div>
            </div>
            <Button size="sm" variant="secondary" onClick={() => { setUpdateTarget(app); setNextVerName(`${app.currentVersion.versionName}.1`); }} icon={<Upload className="w-4 h-4" />}>تحديث</Button>
          </div>
        ))}
      </GlassCard>

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="رفع تطبيق جديد" maxWidth="max-w-2xl">
        <form onSubmit={handleCreateApp} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required value={appName} onChange={(e) => setAppName(e.target.value)} placeholder="اسم التطبيق" className="rounded-xl p-2.5 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
            <select value={catId} onChange={(e) => setCatId(e.target.value)} className="rounded-xl p-2.5 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10">
              {categories.map((c) => <option key={c.id} value={c.id}>{c.nameAr}</option>)}
            </select>
          </div>
          <input required value={shortDesc} onChange={(e) => setShortDesc(e.target.value)} placeholder="وصف مختصر" className="w-full rounded-xl p-2.5 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
          <textarea required rows={3} value={fullDesc} onChange={(e) => setFullDesc(e.target.value)} placeholder="وصف تفصيلي" className="w-full rounded-xl p-2.5 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required value={versionName} onChange={(e) => setVersionName(e.target.value)} placeholder="الإصدار" className="rounded-xl p-2.5 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
            <input value={changelog} onChange={(e) => setChangelog(e.target.value)} placeholder="ملاحظات الإصدار" className="rounded-xl p-2.5 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="glass-panel rounded-xl p-3 cursor-pointer"><span className="font-bold block mb-1">الأيقونة</span>
              <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const c = validateImageFile(f); if (!c.valid) return showToast(c.error!, 'error'); setIconUrl((await storageService.uploadImage(f, 'icons')).cdnUrl); }} />
            </label>
            <label className="glass-panel rounded-xl p-3 cursor-pointer"><span className="font-bold block mb-1">Screenshots</span>
              <input type="file" multiple accept="image/*" onChange={async (e) => { const arr: string[] = []; for (const f of Array.from(e.target.files || []).slice(0, 5)) if (validateImageFile(f).valid) arr.push((await storageService.uploadImage(f, 'screenshots')).cdnUrl); setScreenshots(arr); }} />
            </label>
          </div>
          <label className="block glass-panel rounded-xl p-4 cursor-pointer border-dashed border-2 border-brand-500/40 text-center">
            <span className="text-sm font-bold">{packageFile ? packageFile.name : 'اختر ملف APK أو AAB'}</span>
            <input type="file" accept=".apk,.aab" className="hidden" onChange={(e) => setPackageFile(e.target.files?.[0] || null)} />
          </label>
          {uploadProgress > 0 && <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden"><div className="h-full bg-brand-500" style={{ width: `${uploadProgress}%` }} /></div>}
          <Button type="submit" loading={submitting} className="w-full">إرسال للمراجعة</Button>
        </form>
      </Modal>

      <Modal isOpen={Boolean(updateTarget)} onClose={() => setUpdateTarget(null)} title={`تحديث ${updateTarget?.name}`}>
        <form onSubmit={async (e) => {
          e.preventDefault(); if (!updateTarget || !nextPkgFile) return;
          const chk = validatePackageFile(nextPkgFile, settings.maxUploadSizeMb);
          if (!chk.valid || !chk.detectedFormat) return showToast(chk.error || 'ملف غير صالح', 'error');
          const up = await storageService.uploadPackage(nextPkgFile, updateTarget.id, nextVerName);
          releaseAppVersion(updateTarget.id, { id: `ver-${Date.now()}`, appId: updateTarget.id, versionName: nextVerName, versionCode: updateTarget.currentVersion.versionCode + 1, format: chk.detectedFormat, sizeBytes: nextPkgFile.size, sizeLabel: `${(nextPkgFile.size / (1024 * 1024)).toFixed(1)} MB`, minOsVersion: 'Android 10+', changelog: nextChangelog, downloadUrl: up.cdnUrl, sha256Checksum: up.sha256Placeholder, releaseDate: new Date().toISOString().slice(0, 10), isCurrent: true });
          setUpdateTarget(null); setNextPkgFile(null); showToast('تم رفع التحديث!', 'success');
        }} className="space-y-4">
          <input required value={nextVerName} onChange={(e) => setNextVerName(e.target.value)} placeholder="الإصدار الجديد" className="w-full rounded-xl p-2.5 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
          <textarea required rows={3} value={nextChangelog} onChange={(e) => setNextChangelog(e.target.value)} placeholder="ما الجديد؟" className="w-full rounded-xl p-2.5 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
          <input type="file" required accept=".apk,.aab" onChange={(e) => setNextPkgFile(e.target.files?.[0] || null)} className="text-xs" />
          <Button type="submit" className="w-full">رفع التحديث</Button>
        </form>
      </Modal>
    </div>
  );
};
