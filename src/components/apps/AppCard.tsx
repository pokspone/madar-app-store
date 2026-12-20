import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Download, GitCompare, Heart, RefreshCw, Sparkles, Star } from 'lucide-react';
import { AppItem } from '@/types/domain';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { formatDownloads } from '@/utils/format';
import { Badge } from '@/components/ui/Badge';

const FALLBACK_ICON = '/nexmod-logo.png';

interface AppCardProps {
  app: AppItem;
  variant?: 'card' | 'row';
  rank?: number;
}

export const AppCard: React.FC<AppCardProps> = ({ app, variant = 'card', rank }) => {
  const { categories, favorites, compareIds, downloadHistory, toggleFavorite, toggleCompare, recordDownload } = useStore();
  const { showToast } = useToast();
  const [imgSrc, setImgSrc] = useState(app.iconUrl || FALLBACK_ICON);

  const category = categories.find((c) => c.id === app.categoryId);
  const isFav = favorites.includes(app.id);
  const isCompared = compareIds.includes(app.id);

  const dlState = useMemo(() => {
    const prev = downloadHistory.find((d) => d.appId === app.id);
    if (!prev) return 'NONE';
    return prev.versionName !== app.currentVersion.versionName ? 'UPDATE' : 'INSTALLED';
  }, [downloadHistory, app.id, app.currentVersion.versionName]);

  const onDownload = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (app.isDownloadDisabled) return showToast('تم تعطيل التحميل مؤقتاً.', 'error');
    recordDownload(app.id);
    showToast(`بدأ تحميل ${app.name} (${app.currentVersion.sizeLabel})`, 'success');
  };

  const rankColors = rank === 1 ? 'from-amber-400 to-yellow-600 text-black' : rank === 2 ? 'from-slate-200 to-slate-400 text-black' : rank === 3 ? 'from-amber-600 to-orange-800 text-white' : 'from-white/15 to-white/5 text-slate-300';

  if (variant === 'row') {
    return (
      <Link to={`/app/${app.slug}`}
        className="group glass-panel rounded-2xl p-3 flex items-center gap-3 hover:border-brand-500/40 active:scale-[0.99] transition-all overflow-hidden">
        {rank !== undefined && (
          <span className={`w-7 h-7 rounded-xl bg-gradient-to-br ${rankColors} text-xs font-extrabold flex items-center justify-center shrink-0 shadow-sm`}>
            {rank}
          </span>
        )}
        <img src={imgSrc} alt={app.name} onError={() => setImgSrc(FALLBACK_ICON)} className="w-14 h-14 rounded-2xl object-cover shrink-0 ring-1 ring-white/10" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <h3 className="font-bold text-sm truncate group-hover:text-brand-400">{app.name}</h3>
            {app.isMod && <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-400 text-[9px] font-extrabold shrink-0">MOD</span>}
          </div>
          <p className="text-[11px] text-slate-400 truncate">{category?.nameAr || app.developerName}</p>
          <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-0.5 font-bold text-amber-400"><Star className="w-3 h-3 fill-amber-400" />{app.ratingAvg.toFixed(1)}</span>
            <span>•</span><span className="truncate">{app.currentVersion.sizeLabel}</span>
            <span>•</span><span className="truncate">{formatDownloads(app.downloadsCount)}</span>
          </div>
        </div>
        <button onClick={onDownload} disabled={app.isDownloadDisabled}
          className={`px-3.5 py-2 rounded-xl text-white text-xs font-extrabold shrink-0 shadow-glow disabled:opacity-40 ${dlState === 'UPDATE' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-brand-600 hover:bg-brand-500'}`}>
          {app.isDownloadDisabled ? 'مغلق' : dlState === 'UPDATE' ? 'تحديث' : dlState === 'INSTALLED' ? 'محمّل ✓' : 'تثبيت'}
        </button>
      </Link>
    );
  }

  return (
    <Link to={`/app/${app.slug}`}
      className="group glass-panel rounded-3xl p-4 flex flex-col justify-between gap-3.5 hover:-translate-y-1 hover:shadow-glass hover:border-brand-500/40 active:scale-[0.99] transition-all duration-200 overflow-hidden min-w-0">
      <div className="min-w-0">
        <div className="flex items-start gap-3 min-w-0">
          <div className="relative shrink-0">
            <img src={imgSrc} alt={app.name} onError={() => setImgSrc(FALLBACK_ICON)}
              className="w-16 h-16 rounded-2xl object-cover shadow-md ring-1 ring-white/15 group-hover:scale-105 transition-transform" />
            {app.isMod && (
              <span className="absolute -bottom-1.5 right-1/2 translate-x-1/2 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-black text-[9px] font-extrabold shadow-sm inline-flex items-center gap-0.5 whitespace-nowrap">
                <Sparkles className="w-2.5 h-2.5" /> MOD
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-extrabold text-sm sm:text-base truncate group-hover:text-brand-400">{app.name}</h3>
            <p className="text-xs text-slate-400 truncate mt-0.5">{app.developerName}</p>
            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-400"><Star className="w-3.5 h-3.5 fill-amber-400" />{app.ratingAvg.toFixed(1)}</span>
              <span className="text-[11px] text-slate-400">• {formatDownloads(app.downloadsCount)}</span>
              {category && <Badge tone="slate" className="max-w-[100px] truncate">{category.nameAr}</Badge>}
            </div>
          </div>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-300 line-clamp-2 mt-3 leading-relaxed break-words">{app.shortDescription}</p>
      </div>

      <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-200/70 dark:border-white/10">
        <button onClick={onDownload} disabled={app.isDownloadDisabled}
          className={`flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-white text-xs font-extrabold shadow-glow disabled:opacity-40 truncate ${dlState === 'UPDATE' ? 'bg-gradient-to-l from-emerald-600 to-emerald-500' : 'bg-gradient-to-l from-brand-600 to-brand-500 hover:brightness-110'}`}>
          {dlState === 'UPDATE' ? <RefreshCw className="w-3.5 h-3.5 shrink-0" /> : dlState === 'INSTALLED' ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <Download className="w-3.5 h-3.5 shrink-0" />}
          <span className="truncate">{app.isDownloadDisabled ? 'معطّل' : dlState === 'UPDATE' ? `تحديث ↑ (${app.currentVersion.sizeLabel})` : dlState === 'INSTALLED' ? 'محمّل ✓' : `تحميل ${app.currentVersion.format} (${app.currentVersion.sizeLabel})`}</span>
        </button>
        <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFavorite(app.id); showToast(isFav ? 'أُزيل من المفضلة' : 'أُضيف للمفضلة', 'info'); }}
          className={`p-2.5 rounded-xl border shrink-0 ${isFav ? 'bg-rose-500/15 border-rose-500/30 text-rose-500' : 'border-white/10 text-slate-400 hover:text-rose-400'}`} aria-label="المفضلة">
          <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500' : ''}`} />
        </button>
        <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); const r = toggleCompare(app.id); showToast(r.error || (r.added ? 'أُضيف للمقارنة' : 'أُزيل من المقارنة'), r.error ? 'error' : 'info'); }}
          className={`p-2.5 rounded-xl border shrink-0 ${isCompared ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : 'border-white/10 text-slate-400 hover:text-emerald-400'}`} aria-label="مقارنة">
          <GitCompare className="w-4 h-4" />
        </button>
      </div>
    </Link>
  );
};
