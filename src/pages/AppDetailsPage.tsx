import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BellRing, CheckCircle2, Cpu, Download, Flag, GitCompare, Heart, History, Info, Package, PlayCircle, ShieldCheck, Sparkles, Star } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { storageService } from '@/services/storage.service';
import { isLiveMode } from '@/services/supabase';
import { formatDateAr, formatDownloads } from '@/utils/format';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { RatingStars } from '@/components/ui/RatingStars';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { AppCard } from '@/components/apps/AppCard';

export const AppDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { apps, categories, reviews, favorites, follows, compareIds, toggleFavorite, toggleFollowApp, toggleCompare, recordDownload, addReview, submitReport } = useStore();
  const { currentUser, accessToken } = useAuth();
  const { showToast } = useToast();

  const app = apps.find((a) => a.slug === slug);
  const [selectedVerId, setSelectedVerId] = useState<string | null>(null);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [videoOpen, setVideoOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('مشكلة أداء');
  const [reportDetails, setReportDetails] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [downloading, setDownloading] = useState(false);

  const category = categories.find((c) => c.id === app?.categoryId);
  const appReviews = useMemo(() => (app ? reviews.filter((r) => r.appId === app.id) : []), [reviews, app]);
  const similarApps = useMemo(() => (app ? apps.filter((a) => a.id !== app.id && a.status === 'PUBLISHED' && a.categoryId === app.categoryId).slice(0, 3) : []), [apps, app]);

  if (!app) {
    return <EmptyState title="التطبيق غير موجود" description="لم يتم العثور على هذا التطبيق." action={<Link to="/"><Button>العودة للمتجر</Button></Link>} />;
  }

  const allVersions = app.versions.length > 0 ? app.versions : [app.currentVersion];
  const activeVer = allVersions.find((v) => v.id === selectedVerId) || app.currentVersion;
  const isFav = favorites.includes(app.id);
  const isFollowed = follows.includes(app.id);
  const isCompared = compareIds.includes(app.id);

  const handleDownload = async () => {
    if (app.isDownloadDisabled) return showToast('التحميل معطل حالياً.', 'error');
    setDownloading(true);
    try {
      const url = await storageService.getSignedDownloadUrl(app.id, activeVer.id, activeVer.downloadUrl, accessToken);
      if (!isLiveMode) recordDownload(app.id);
      if (url.startsWith('http')) {
        const a=document.createElement('a');a.href=url;a.target='_self';a.rel='noopener';document.body.appendChild(a);a.click();a.remove();
        showToast(`بدأ تحميل ${app.name} (${activeVer.format})!`, 'success');
      } else {
        showToast(`تم تجهيز التحميل: ${activeVer.format} (${activeVer.versionName})`, 'success');
      }
    } catch (err: any) {
      showToast(err?.message || 'تعذر بدء التحميل.', 'error');
    } finally { setDownloading(false); }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="glass-panel rounded-[2rem] overflow-hidden shadow-glass">
        <div className="relative h-48 sm:h-64">
          <img src={app.coverUrl} alt={app.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/90 via-obsidian-950/40 to-transparent" />
          {app.previewVideoUrl && (
            <button onClick={() => setVideoOpen(true)} className="absolute bottom-4 left-4 glass-panel px-4 py-2 rounded-2xl text-white text-xs font-bold inline-flex items-center gap-2">
              <PlayCircle className="w-4 h-4" /> فيديو المعاينة
            </button>
          )}
        </div>

        <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-5">
            <img src={app.iconUrl} alt={app.name} className="w-24 h-24 rounded-3xl object-cover shadow-xl ring-4 ring-white/10 -mt-14 relative z-10 bg-obsidian-900" />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold">{app.name}</h1>
                {category && <Badge>{category.nameAr}</Badge>}
                {app.isMod && <Badge tone="amber">MOD معدل</Badge>}
                {app.isEditorsChoice && <Badge tone="emerald">اختيار المحررين</Badge>}
                {app.linkStatus === 'BROKEN' && <Badge tone="rose">تحت الصيانة</Badge>}
              </div>
              <p className="text-sm font-semibold text-brand-500">{app.developerName}</p>
              <p className="text-xs text-slate-400">{app.shortDescription}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button size="lg" loading={downloading} disabled={app.isDownloadDisabled} onClick={handleDownload} icon={<Download className="w-5 h-5" />}>
              {app.isDownloadDisabled ? 'معطّل' : `تحميل ${activeVer.format} (${activeVer.sizeLabel})`}
            </Button>
            <Button variant="secondary" onClick={() => { toggleFavorite(app.id); showToast(isFav ? 'أُزيل من المفضلة' : 'أُضيف للمفضلة', 'info'); }}
              icon={<Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />}>{isFav ? 'في المفضلة' : 'مفضلة'}</Button>
            <Button variant="secondary" onClick={() => { toggleFollowApp(app.id); showToast(isFollowed ? 'تم إلغاء متابعة التحديثات' : 'سيصلك إشعار عند صدور تحديث جديد!', 'info'); }}
              icon={<BellRing className={`w-4 h-4 ${isFollowed ? 'text-emerald-400' : ''}`} />}>{isFollowed ? 'متابع للتحديثات' : 'تابع التحديثات'}</Button>
            <Button variant="secondary" onClick={() => { const r = toggleCompare(app.id); showToast(r.error || (isCompared ? 'أُزيل من المقارنة' : 'أُضيف للمقارنة'), r.error ? 'error' : 'info'); }}
              icon={<GitCompare className="w-4 h-4" />}>مقارنة</Button>
            <Button variant="ghost" onClick={() => setReportOpen(true)} icon={<Flag className="w-4 h-4 text-rose-500" />}>إبلاغ</Button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 border-t border-white/10 divide-x divide-x-reverse divide-white/10 text-center">
          <div className="p-4"><p className="text-xs text-slate-400">التقييم</p><p className="font-extrabold text-lg flex items-center justify-center gap-1">{app.ratingAvg.toFixed(1)}<Star className="w-4 h-4 text-amber-400 fill-amber-400" /></p></div>
          <div className="p-4"><p className="text-xs text-slate-400">التنزيلات</p><p className="font-extrabold text-lg">{formatDownloads(app.downloadsCount)}</p></div>
          <div className="p-4"><p className="text-xs text-slate-400">الإصدار</p><p className="font-extrabold text-lg">{activeVer.versionName}</p></div>
          <div className="p-4"><p className="text-xs text-slate-400">الحجم</p><p className="font-extrabold text-lg">{activeVer.sizeLabel}</p></div>
          <div className="p-4 col-span-2 sm:col-span-1"><p className="text-xs text-slate-400">آخر تحديث</p><p className="font-bold text-sm mt-1">{formatDateAr(app.updatedAt)}</p></div>
        </div>
      </div>

      {app.isMod && app.modFeatures && app.modFeatures.length > 0 && (
        <GlassCard className="border-amber-500/30 bg-amber-500/5 space-y-3">
          <h2 className="text-lg font-extrabold flex items-center gap-2 text-amber-400"><Sparkles className="w-5 h-5" /> مميزات النسخة المعدلة (Mod Info)</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
            {app.modFeatures.map((feat, i) => (
              <li key={i} className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" /><span>{feat}</span></li>
            ))}
          </ul>
        </GlassCard>
      )}

      {app.extraInfo && (
        <GlassCard className="border-brand-500/30 bg-brand-500/5 flex items-start gap-3">
          <Info className="w-5 h-5 text-brand-400 shrink-0 mt-0.5" />
          <div><h3 className="font-bold text-sm">معلومات وملاحظات إضافية</h3><p className="text-xs sm:text-sm text-slate-300 mt-1">{app.extraInfo}</p></div>
        </GlassCard>
      )}

      {app.screenshots.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xl font-extrabold">لقطات الشاشة</h2>
          <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-2">
            {app.screenshots.map((src, i) => (
              <img key={i} src={src} alt={`Shot ${i + 1}`} onClick={() => setLightboxImg(src)} className="h-56 sm:h-64 rounded-3xl object-cover cursor-zoom-in border border-white/10" />
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <GlassCard className="space-y-3">
            <h2 className="text-xl font-extrabold">الوصف الكامل</h2>
            <p className="text-sm leading-7 text-slate-500 dark:text-slate-300 whitespace-pre-line">{app.fullDescription}</p>
            <div className="flex flex-wrap gap-2 pt-2">{app.tags.map((t) => <Badge key={t} tone="slate">#{t}</Badge>)}</div>
          </GlassCard>

          <GlassCard className="space-y-3">
            <h2 className="text-lg font-extrabold flex items-center gap-2"><History className="w-5 h-5 text-brand-500" /> سجل الإصدارات</h2>
            <div className="space-y-3">
              {allVersions.map((ver) => (
                <div key={ver.id} onClick={() => setSelectedVerId(ver.id)} className={`p-4 rounded-2xl border cursor-pointer ${activeVer.id === ver.id ? 'border-brand-500 bg-brand-500/10' : 'border-white/10 hover:bg-white/5'}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2"><span className="font-bold">v{ver.versionName}</span><Badge tone="emerald">{ver.format}</Badge>{ver.isCurrent && <Badge tone="brand">الأحدث</Badge>}</div>
                    <span className="text-xs text-slate-400">{ver.releaseDate} • {ver.sizeLabel}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-2">{ver.changelog}</p>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        <GlassCard className="space-y-3 h-fit">
          <h2 className="text-lg font-extrabold flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-emerald-500" /> التفاصيل التقنية</h2>
          <ul className="space-y-2 text-sm text-slate-400">
            {app.packageName && <li className="flex items-center gap-2"><Package className="w-4 h-4 text-brand-400 shrink-0" /><span className="break-all">{app.packageName}</span></li>}
            {app.abiArch && <li className="flex items-center gap-2"><Cpu className="w-4 h-4 text-brand-400 shrink-0" /><span>{app.abiArch}</span></li>}
            {app.requirements.map((req, idx) => <li key={idx} className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /><span>{req}</span></li>)}
            <li className="text-xs pt-2 break-all">SHA-256: {activeVer.sha256Checksum}</li>
            <li className="text-xs">التصنيف العمري: {app.ageRating}</li>
          </ul>
        </GlassCard>
      </div>

      <GlassCard className="space-y-6">
        <h2 className="text-xl font-extrabold">التقييمات والمراجعات ({appReviews.length})</h2>
        <form onSubmit={(e) => {
          e.preventDefault();
          if (!currentUser) return showToast('سجّل الدخول أولاً.', 'error');
          if (!newComment.trim()) return showToast('اكتب مراجعتك أولاً.', 'error');
          addReview(app.id, newRating, newComment.trim()); setNewComment(''); showToast('تم نشر مراجعتك!', 'success');
        }} className="space-y-3 pb-6 border-b border-white/10">
          <div className="flex items-center gap-3"><span className="text-sm font-bold">تقييمك:</span><RatingStars rating={newRating} interactive onChange={setNewRating} size="md" /></div>
          <textarea rows={3} value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder="شارك تجربتك..." className="w-full rounded-2xl p-3.5 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
          <Button type="submit">نشر المراجعة</Button>
        </form>
        <div className="space-y-3">
          {appReviews.length === 0 ? <p className="text-sm text-slate-400">لا توجد مراجعات بعد.</p> :
            appReviews.map((rev) => (
              <div key={rev.id} className="flex items-start gap-3 p-4 rounded-2xl bg-white/5">
                <img src={rev.userAvatar} alt={rev.userName} className="w-10 h-10 rounded-xl" />
                <div className="flex-1">
                  <div className="flex items-center justify-between"><span className="font-bold text-sm">{rev.userName}</span><span className="text-xs text-slate-400">{formatDateAr(rev.createdAt)}</span></div>
                  <RatingStars rating={rev.rating} />
                  <p className="text-sm text-slate-300 mt-1">{rev.comment}</p>
                </div>
              </div>
            ))}
        </div>
      </GlassCard>

      {similarApps.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-extrabold">تطبيقات مشابهة</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{similarApps.map((sim) => <AppCard key={sim.id} app={sim} />)}</div>
        </section>
      )}

      <Modal isOpen={Boolean(lightboxImg)} onClose={() => setLightboxImg(null)} title="معاينة الصورة" maxWidth="max-w-3xl">{lightboxImg && <img src={lightboxImg} alt="Preview" className="w-full rounded-2xl" />}</Modal>
      <Modal isOpen={videoOpen} onClose={() => setVideoOpen(false)} title="فيديو المعاينة"><p className="text-sm text-slate-400">{app.previewVideoUrl}</p></Modal>
      <Modal isOpen={reportOpen} onClose={() => setReportOpen(false)} title={`الإبلاغ عن ${app.name}`}>
        <form onSubmit={(e) => {
          e.preventDefault();
          if (!currentUser) return showToast('سجّل الدخول أولاً.', 'error');
          submitReport(app.id, reportReason, reportDetails); setReportDetails(''); setReportOpen(false); showToast('تم إرسال البلاغ.', 'success');
        }} className="space-y-4">
          <select value={reportReason} onChange={(e) => setReportReason(e.target.value)} className="w-full rounded-xl p-2.5 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10">
            <option>مشكلة أداء</option><option>رابط معطل</option><option>محتوى مخالف</option><option>شبهة أمان</option>
          </select>
          <textarea required rows={3} value={reportDetails} onChange={(e) => setReportDetails(e.target.value)} placeholder="اشرح المشكلة..." className="w-full rounded-xl p-3 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
          <Button type="submit" variant="danger" className="w-full">إرسال البلاغ</Button>
        </form>
      </Modal>
    </div>
  );
};
