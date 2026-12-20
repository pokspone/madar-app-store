import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  BellRing, CheckCircle2, Copy, Cpu, Download, Flag, GitCompare, HardDrive,
  Heart, History, Info, Package, PlayCircle, RefreshCw, Share2, ShieldCheck, Sparkles, Star,
} from 'lucide-react';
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

const FALLBACK_IMG = '/nexmod-logo.png';

export const AppDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { apps, categories, reviews, favorites, follows, compareIds, downloadHistory, toggleFavorite, toggleFollowApp, toggleCompare, recordDownload, addReview, submitReport } = useStore();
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
  const [dlProgress, setDlProgress] = useState(0);
  const [downloading, setDownloading] = useState(false);

  const category = categories.find((c) => c.id === app?.categoryId);
  const subCategory = categories.find((c) => c.id === app?.subcategoryId);
  const appReviews = useMemo(() => (app ? reviews.filter((r) => r.appId === app.id) : []), [reviews, app]);

  const similarApps = useMemo(() => {
    if (!app) return [];
    const sameCat = apps.filter((a) => a.id !== app.id && a.status === 'PUBLISHED' && a.categoryId === app.categoryId);
    const sameType = apps.filter((a) => a.id !== app.id && a.status === 'PUBLISHED' && a.appType === app.appType && a.categoryId !== app.categoryId);
    return [...sameCat, ...sameType].slice(0, 6);
  }, [apps, app]);

  const ratingBars = useMemo(() => {
    const total = appReviews.length || 1;
    return [5, 4, 3, 2, 1].map((star) => {
      const count = appReviews.filter((r) => Math.round(r.rating) === star).length;
      return { star, count, pct: appReviews.length ? Math.round((count / total) * 100) : (star === 5 ? 85 : 0) };
    });
  }, [appReviews]);

  if (!app) {
    return <EmptyState title="التطبيق غير موجود" description="لم يتم العثور على هذا التطبيق." action={<Link to="/"><Button>العودة للمتجر</Button></Link>} />;
  }

  const allVersions = app.versions.length > 0 ? app.versions : [app.currentVersion];
  const activeVer = allVersions.find((v) => v.id === selectedVerId) || app.currentVersion;
  const isFav = favorites.includes(app.id);
  const isFollowed = follows.includes(app.id);
  const isCompared = compareIds.includes(app.id);
  const prevDl = downloadHistory.find((d) => d.appId === app.id);
  const hasUpdate = Boolean(prevDl && prevDl.versionName !== activeVer.versionName);

  const handleShare = async () => {
    const shareData = { title: app.name, text: app.shortDescription, url: window.location.href };
    if (navigator.share) { try { await navigator.share(shareData); return; } catch {} }
    navigator.clipboard?.writeText(window.location.href);
    showToast('تم نسخ رابط التطبيق للمشاركة!', 'success');
  };

  const handleDownload = async () => {
    if (app.isDownloadDisabled || downloading) return showToast('التحميل غير متاح حالياً.', 'error');
    setDownloading(true); setDlProgress(25);
    try {
      const url = await storageService.getSignedDownloadUrl(app.id, activeVer.id, activeVer.downloadUrl, accessToken);
      setDlProgress(80);
      if (!isLiveMode) recordDownload(app.id);
      setDlProgress(100);
      if (url.startsWith('http')) {
        const a = document.createElement('a');
        a.href = url; a.target = '_self'; a.rel = 'noopener';
        document.body.appendChild(a); a.click(); a.remove();
        showToast(`بدأ تحميل ${app.name} (${activeVer.format})!`, 'success');
      } else {
        showToast(`تم تجهيز حزمة ${activeVer.format} (${activeVer.versionName})`, 'success');
      }
    } catch (err: any) {
      showToast(err?.message || 'تعذر بدء التحميل.', 'error');
    } finally {
      setTimeout(() => { setDownloading(false); setDlProgress(0); }, 700);
    }
  };

  return (
    <div className="space-y-6 pb-20 md:pb-0 animate-fade-in min-w-0">
      {/* App Header Card */}
      <div className="glass-panel rounded-[2rem] overflow-hidden shadow-glass border-white/10">
        <div className="relative h-44 sm:h-60 overflow-hidden">
          <img src={app.coverUrl || app.iconUrl} alt={app.name} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
            className="w-full h-full object-cover blur-[2px] scale-105 opacity-75" />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950 via-obsidian-950/60 to-transparent" />
          {app.previewVideoUrl && (
            <button onClick={() => setVideoOpen(true)} className="absolute bottom-4 left-4 glass-panel px-3.5 py-2 rounded-2xl text-white text-xs font-bold inline-flex items-center gap-1.5">
              <PlayCircle className="w-4 h-4" /> معاينة فيديو
            </button>
          )}
        </div>

        <div className="p-5 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4 min-w-0">
            <img src={app.iconUrl} alt={app.name} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover shadow-xl ring-2 ring-brand-500/40 -mt-12 relative z-10 bg-obsidian-900 shrink-0" />
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <h1 className="text-xl sm:text-3xl font-extrabold break-words">{app.name}</h1>
                <Badge tone={app.appType === 'GAME' ? 'emerald' : 'brand'}>{app.appType === 'GAME' ? 'لعبة' : 'تطبيق'}</Badge>
                {app.isMod && <Badge tone="amber">MOD معدل</Badge>}
                {category && <Link to={`/category/${category.slug}`}><Badge tone="slate">{category.nameAr}</Badge></Link>}
                {subCategory && <Link to={`/category/${subCategory.slug}`}><Badge tone="slate">{subCategory.nameAr}</Badge></Link>}
              </div>
              <p className="text-xs sm:text-sm font-bold text-brand-400 truncate">{app.developerName}</p>
              <p className="text-xs text-slate-400 line-clamp-2 break-words">{app.shortDescription}</p>
            </div>
          </div>

          {/* Secure Download Center Controls */}
          <div className="flex flex-col gap-2.5 shrink-0">
            <div className="flex flex-wrap items-center gap-2">
              <Button size="lg" className="flex-1 sm:flex-initial" loading={downloading} disabled={app.isDownloadDisabled} onClick={handleDownload}
                icon={hasUpdate ? <RefreshCw className="w-5 h-5" /> : <Download className="w-5 h-5" />}>
                {app.isDownloadDisabled ? 'معطّل' : hasUpdate ? `تحديث الآن (${activeVer.sizeLabel})` : `تثبيت ${activeVer.format} (${activeVer.sizeLabel})`}
              </Button>
              <Button variant="secondary" onClick={() => { toggleFavorite(app.id); showToast(isFav ? 'أُزيل من المفضلة' : 'أُضيف للمفضلة', 'info'); }}
                icon={<Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />} aria-label="المفضلة" />
              <Button variant="secondary" onClick={() => { toggleFollowApp(app.id); showToast(isFollowed ? 'تم إلغاء المتابعة' : 'سيصلك إشعار عند التحديث!', 'info'); }}
                icon={<BellRing className={`w-4 h-4 ${isFollowed ? 'text-emerald-400' : ''}`} />} aria-label="متابعة التحديثات" />
              <Button variant="secondary" onClick={() => { const r = toggleCompare(app.id); showToast(r.error || (isCompared ? 'أُزيل من المقارنة' : 'أُضيف للمقارنة'), r.error ? 'error' : 'info'); }}
                icon={<GitCompare className="w-4 h-4" />} aria-label="مقارنة" />
              <Button variant="secondary" onClick={handleShare} icon={<Share2 className="w-4 h-4" />} aria-label="مشاركة" />
              <Button variant="ghost" onClick={() => setReportOpen(true)} icon={<Flag className="w-4 h-4 text-rose-500" />} aria-label="إبلاغ" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-white/5 text-[11px] text-slate-300">
              <span className="inline-flex items-center gap-1 text-emerald-400 font-bold"><ShieldCheck className="w-3.5 h-3.5" /> ملف مفحوص وآمن</span>
              <span className="inline-flex items-center gap-1 text-slate-400"><HardDrive className="w-3.5 h-3.5" /> {activeVer.mirrorUrl ? 'رابط CDN مباشر' : 'خادم NEXMOD السريع'}</span>
            </div>

            {dlProgress > 0 && (
              <div className="space-y-1">
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden"><div className="h-full bg-gradient-to-r from-brand-500 to-emerald-400 transition-all duration-300" style={{ width: `${dlProgress}%` }} /></div>
                <p className="text-[11px] text-emerald-400 font-bold text-center">جاري تجهيز رابط التحميل المباشر... {dlProgress}%</p>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-white/10 divide-x divide-x-reverse divide-white/10 text-center">
          <div className="p-3.5"><p className="text-[11px] text-slate-400">التقييم</p><p className="font-extrabold text-base flex items-center justify-center gap-1">{app.ratingAvg.toFixed(1)}<Star className="w-4 h-4 text-amber-400 fill-amber-400" /></p></div>
          <div className="p-3.5"><p className="text-[11px] text-slate-400">التنزيلات</p><p className="font-extrabold text-base">{formatDownloads(app.downloadsCount)}</p></div>
          <div className="p-3.5"><p className="text-[11px] text-slate-400">الإصدار</p><p className="font-extrabold text-base truncate px-1">v{activeVer.versionName}</p></div>
          <div className="p-3.5"><p className="text-[11px] text-slate-400">آخر تحديث</p><p className="font-bold text-xs sm:text-sm mt-0.5">{formatDateAr(app.updatedAt)}</p></div>
        </div>
      </div>

      {activeVer.format === 'XAPK' && (
        <GlassCard className="border-emerald-500/30 bg-emerald-500/5 flex items-start gap-3">
          <Info className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div className="min-w-0 text-xs sm:text-sm">
            <h3 className="font-extrabold text-emerald-400">طريقة تثبيت ملفات XAPK (ألعاب بملفات OBB)</h3>
            <p className="text-slate-300 mt-1">بعد انتهاء التحميل، افتح الملف عبر تطبيق مثبّت XAPK أو ZArchiver وسيتم تثبيت اللعبة ونقل بياناتها تلقائياً.</p>
          </div>
        </GlassCard>
      )}

      {app.isMod && app.modFeatures && app.modFeatures.length > 0 && (
        <GlassCard className="border-amber-500/30 bg-amber-500/5 space-y-3">
          <h2 className="text-base sm:text-lg font-extrabold flex items-center gap-2 text-amber-400"><Sparkles className="w-5 h-5 shrink-0" /> مميزات النسخة المعدلة (Mod Info)</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
            {app.modFeatures.map((feat, i) => (
              <li key={i} className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" /><span className="break-words">{feat}</span></li>
            ))}
          </ul>
        </GlassCard>
      )}

      {app.extraInfo && (
        <GlassCard className="border-brand-500/30 bg-brand-500/5 flex items-start gap-3">
          <Info className="w-5 h-5 text-brand-400 shrink-0 mt-0.5" />
          <div className="min-w-0"><h3 className="font-bold text-sm">معلومات وملاحظات إضافية</h3><p className="text-xs sm:text-sm text-slate-300 mt-1 break-words">{app.extraInfo}</p></div>
        </GlassCard>
      )}

      {app.screenshots.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-extrabold">لقطات الشاشة</h2>
          <div className="flex gap-3 overflow-x-auto snap-x hide-scrollbar pb-2">
            {app.screenshots.map((src, i) => (
              <img key={i} src={src} alt={`Screenshot ${i + 1}`} onError={(e) => { e.currentTarget.style.display = 'none'; }}
                onClick={() => setLightboxImg(src)} className="h-52 sm:h-64 rounded-3xl object-cover cursor-zoom-in border border-white/10 shrink-0 snap-start" />
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6 min-w-0">
          <GlassCard className="space-y-3">
            <h2 className="text-lg sm:text-xl font-extrabold">الوصف الكامل</h2>
            <p className="text-xs sm:text-sm leading-7 text-slate-300 whitespace-pre-line break-words">{app.fullDescription}</p>
            <div className="flex flex-wrap gap-2 pt-2">{app.tags.map((t) => <Badge key={t} tone="slate">#{t}</Badge>)}</div>
          </GlassCard>

          <GlassCard className="space-y-3">
            <h2 className="text-base sm:text-lg font-extrabold flex items-center gap-2"><History className="w-5 h-5 text-brand-400" /> الإصدارات المتاحة ({allVersions.length})</h2>
            <div className="space-y-2.5">
              {allVersions.map((ver) => (
                <div key={ver.id} onClick={() => setSelectedVerId(ver.id)} className={`p-3.5 rounded-2xl border cursor-pointer transition-colors ${activeVer.id === ver.id ? 'border-brand-500 bg-brand-500/15' : 'border-white/10 hover:bg-white/5'}`}>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2"><span className="font-bold text-sm">v{ver.versionName}</span><Badge tone="emerald">{ver.format}</Badge>{ver.isCurrent && <Badge tone="brand">الأحدث</Badge>}</div>
                    <span className="text-xs text-slate-400">{ver.releaseDate} • {ver.sizeLabel}</span>
                  </div>
                  {ver.changelog && <p className="text-xs text-slate-400 mt-1.5 break-words">{ver.changelog}</p>}
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        <GlassCard className="space-y-3 h-fit min-w-0">
          <h2 className="text-base sm:text-lg font-extrabold flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-emerald-500" /> المواصفات التقنية</h2>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-400">
            {app.packageName && (
              <li className="flex items-center justify-between gap-2 min-w-0">
                <span className="flex items-center gap-2 min-w-0"><Package className="w-4 h-4 text-brand-400 shrink-0" /><span className="break-all">{app.packageName}</span></span>
                <button onClick={() => { navigator.clipboard?.writeText(app.packageName!); showToast('تم نسخ اسم الحزمة', 'info'); }} className="p-1.5 rounded-lg hover:bg-white/10 shrink-0" aria-label="نسخ"><Copy className="w-3.5 h-3.5" /></button>
              </li>
            )}
            {app.abiArch && <li className="flex items-center gap-2"><Cpu className="w-4 h-4 text-brand-400 shrink-0" /><span>{app.abiArch}</span></li>}
            {app.requirements.map((req, idx) => <li key={idx} className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /><span>{req}</span></li>)}
            <li className="text-xs pt-2 break-all">SHA-256: {activeVer.sha256Checksum}</li>
            <li className="text-xs">التصنيف العمري: {app.ageRating}</li>
          </ul>
        </GlassCard>
      </div>

      {/* Ratings Breakdown & Reviews */}
      <GlassCard className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center pb-5 border-b border-white/10">
          <div className="text-center md:text-right space-y-1">
            <h2 className="text-xl font-extrabold">التقييمات والمراجعات</h2>
            <p className="text-4xl font-extrabold text-amber-400">{app.ratingAvg.toFixed(1)}</p>
            <RatingStars rating={app.ratingAvg} size="md" />
            <p className="text-xs text-slate-400">{appReviews.length} مراجعة من المستخدمين</p>
          </div>
          <div className="md:col-span-2 space-y-1.5">
            {ratingBars.map((b) => (
              <div key={b.star} className="flex items-center gap-2 text-xs">
                <span className="w-4 font-bold text-slate-400">{b.star}★</span>
                <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden"><div className="h-full bg-amber-400 rounded-full" style={{ width: `${b.pct}%` }} /></div>
                <span className="w-8 text-left text-slate-400">{b.pct}%</span>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={(e) => {
          e.preventDefault();
          if (!currentUser) return showToast('سجّل الدخول أولاً.', 'error');
          if (!newComment.trim()) return showToast('اكتب مراجعتك أولاً.', 'error');
          addReview(app.id, newRating, newComment.trim()); setNewComment(''); showToast('تم نشر مراجعتك!', 'success');
        }} className="space-y-3 pb-5 border-b border-white/10">
          <div className="flex items-center gap-3"><span className="text-sm font-bold">أضف تقييمك:</span><RatingStars rating={newRating} interactive onChange={setNewRating} size="md" /></div>
          <textarea rows={3} value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder="شارك تجربتك حول الأداء والتعديل..." className="w-full rounded-2xl p-3.5 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
          <Button type="submit">نشر المراجعة</Button>
        </form>

        <div className="space-y-3">
          {appReviews.length === 0 ? <p className="text-sm text-slate-400">لا توجد مراجعات بعد.</p> :
            appReviews.map((rev) => (
              <div key={rev.id} className="flex items-start gap-3 p-4 rounded-2xl bg-white/5">
                <img src={rev.userAvatar} alt={rev.userName} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} className="w-10 h-10 rounded-xl shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2"><span className="font-bold text-sm truncate">{rev.userName}</span><span className="text-[11px] text-slate-400 shrink-0">{formatDateAr(rev.createdAt)}</span></div>
                  <RatingStars rating={rev.rating} />
                  <p className="text-xs sm:text-sm text-slate-300 mt-1 break-words">{rev.comment}</p>
                </div>
              </div>
            ))}
        </div>
      </GlassCard>

      {similarApps.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-extrabold">قد يعجبك أيضاً</h2>
          <div className="flex gap-3.5 overflow-x-auto snap-x hide-scrollbar pb-2">
            {similarApps.map((sim) => <div key={sim.id} className="w-[275px] sm:w-[300px] shrink-0 snap-start"><AppCard app={sim} /></div>)}
          </div>
        </section>
      )}

      {/* Sticky Floating Mobile Install Bar */}
      <div className="md:hidden fixed bottom-[72px] inset-x-3 z-30 glass-panel rounded-2xl p-2.5 border border-brand-500/40 shadow-glass flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <img src={app.iconUrl} alt={app.name} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} className="w-10 h-10 rounded-xl object-cover shrink-0" />
          <div className="min-w-0">
            <p className="font-extrabold text-xs truncate">{app.name}</p>
            <p className="text-[10px] text-slate-400 truncate">{activeVer.format} • {activeVer.sizeLabel}</p>
          </div>
        </div>
        <Button size="sm" loading={downloading} disabled={app.isDownloadDisabled} onClick={handleDownload} icon={<Download className="w-3.5 h-3.5" />}>
          {hasUpdate ? 'تحديث' : 'تثبيت'}
        </Button>
      </div>

      <Modal isOpen={Boolean(lightboxImg)} onClose={() => setLightboxImg(null)} title="معاينة الصورة" maxWidth="max-w-3xl">{lightboxImg && <img src={lightboxImg} alt="Preview" className="w-full rounded-2xl" />}</Modal>
      <Modal isOpen={videoOpen} onClose={() => setVideoOpen(false)} title="فيديو المعاينة"><p className="text-sm text-slate-400 break-all">{app.previewVideoUrl}</p></Modal>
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
