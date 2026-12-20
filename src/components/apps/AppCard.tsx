import React from 'react';
import { Link } from 'react-router-dom';
import { Download, GitCompare, Heart, Star } from 'lucide-react';
import { AppItem } from '@/types/domain';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { formatDownloads } from '@/utils/format';
import { Badge } from '@/components/ui/Badge';

export const AppCard: React.FC<{ app: AppItem; compact?: boolean }> = ({ app, compact = false }) => {
  const { categories, favorites, compareIds, toggleFavorite, toggleCompare, recordDownload } = useStore();
  const { showToast } = useToast();
  const category = categories.find((c) => c.id === app.categoryId);
  const isFav = favorites.includes(app.id);
  const isCompared = compareIds.includes(app.id);

  const onDownload = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (app.isDownloadDisabled) return showToast('تم تعطيل تحميل هذا التطبيق مؤقتاً.', 'error');
    recordDownload(app.id);
    showToast(`بدأ تحميل ${app.name} (${app.currentVersion.sizeLabel})`, 'success');
  };

  return (
    <Link to={`/app/${app.slug}`} className="group glass-panel rounded-3xl p-4 flex flex-col justify-between gap-4 hover:-translate-y-1 hover:shadow-glass hover:border-brand-500/40 transition-all duration-300">
      <div>
        <div className="flex items-start gap-3.5">
          <img src={app.iconUrl} alt={app.name} className="w-16 h-16 rounded-2xl object-cover shadow-md ring-1 ring-white/10 shrink-0 group-hover:scale-105 transition-transform" />
          <div className="min-w-0 flex-1">
            <h3 className="font-bold text-base truncate group-hover:text-brand-500">{app.name}</h3>
            <p className="text-xs text-slate-400 truncate mt-0.5">{app.developerName}</p>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-400"><Star className="w-3.5 h-3.5 fill-amber-400" />{app.ratingAvg.toFixed(1)}</span>
              <span className="text-xs text-slate-400">• {formatDownloads(app.downloadsCount)}</span>
              {category && <Badge tone="slate">{category.nameAr}</Badge>}
            </div>
          </div>
        </div>
        {!compact && <p className="text-xs text-slate-500 dark:text-slate-300 line-clamp-2 mt-3">{app.shortDescription}</p>}
      </div>
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-white/5">
        <button onClick={onDownload} disabled={app.isDownloadDisabled}
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold disabled:opacity-40">
          <Download className="w-3.5 h-3.5" /><span>{app.isDownloadDisabled ? 'معطّل' : `تحميل (${app.currentVersion.sizeLabel})`}</span>
        </button>
        <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFavorite(app.id); showToast(isFav ? 'أُزيل من المفضلة' : 'أُضيف للمفضلة', 'info'); }}
          className={`p-2 rounded-xl border ${isFav ? 'bg-rose-500/15 border-rose-500/30 text-rose-500' : 'border-white/10 text-slate-400'}`} aria-label="المفضلة">
          <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500' : ''}`} />
        </button>
        <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); const r = toggleCompare(app.id); showToast(r.error || (r.added ? 'أُضيف للمقارنة' : 'أُزيل من المقارنة'), r.error ? 'error' : 'info'); }}
          className={`p-2 rounded-xl border ${isCompared ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-500' : 'border-white/10 text-slate-400'}`} aria-label="مقارنة">
          <GitCompare className="w-4 h-4" />
        </button>
      </div>
    </Link>
  );
};
