import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '@/context/StoreContext';
import { AppCard } from '@/components/apps/AppCard';
import { EmptyState } from '@/components/ui/EmptyState';

const TABS = [
  { id: 'all', label: 'الكل' },
  { id: 'apps', label: 'التطبيقات' },
  { id: 'games', label: 'الألعاب' },
  { id: 'mods', label: 'كل المعدّل MOD' },
  { id: 'mod-apps', label: 'تطبيقات MOD' },
  { id: 'mod-games', label: 'ألعاب MOD' },
  { id: 'featured', label: 'المميزة' },
  { id: 'new', label: 'الأحدث' },
  { id: 'top', label: 'الأكثر تحميلاً' },
  { id: 'recommended', label: 'موصى بها' },
];

export const ExplorePage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'all';
  const { apps, categories } = useStore();
  const [subCatId, setSubCatId] = useState<string>('ALL');
  const [sortOrder, setSortOrder] = useState<'popular' | 'newest' | 'rating'>('popular');

  const subCategories = useMemo(() => {
    const isGames = tab === 'games' || tab === 'mod-games';
    const isApps = tab === 'apps' || tab === 'mod-apps';
    return categories.filter((c) => c.isActive && c.parentId && (!isGames || c.kind !== 'APP') && (!isApps || c.kind !== 'GAME'));
  }, [categories, tab]);

  const list = useMemo(() => {
    let base = apps.filter((a) => a.status === 'PUBLISHED');
    if (tab === 'apps') base = base.filter((a) => a.appType !== 'GAME');
    else if (tab === 'games') base = base.filter((a) => a.appType === 'GAME');
    else if (tab === 'mods') base = base.filter((a) => a.isMod);
    else if (tab === 'mod-apps') base = base.filter((a) => a.appType !== 'GAME' && a.isMod);
    else if (tab === 'mod-games') base = base.filter((a) => a.appType === 'GAME' && a.isMod);
    else if (tab === 'featured') base = base.filter((a) => a.isFeatured);
    else if (tab === 'recommended') base = [...base].sort((a, b) => b.ratingAvg - a.ratingAvg);

    if (subCatId !== 'ALL') base = base.filter((a) => a.subcategoryId === subCatId || a.categoryId === subCatId);

    return [...base].sort((a, b) => {
      if (tab === 'new' || sortOrder === 'newest') return +new Date(b.updatedAt) - +new Date(a.updatedAt);
      if (sortOrder === 'rating') return b.ratingAvg - a.ratingAvg;
      return b.downloadsCount - a.downloadsCount;
    });
  }, [apps, tab, subCatId, sortOrder]);

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-3xl font-extrabold">استكشف {TABS.find((t) => t.id === tab)?.label || 'المتجر'}</h1>
          <p className="text-xs text-slate-400">{list.length} تطبيق ولعبة متاحة للتحميل المباشر</p>
        </div>
        <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value as 'popular' | 'newest' | 'rating')} className="text-xs rounded-xl px-3 py-2 bg-slate-100 dark:bg-obsidian-850 border border-white/10 font-bold">
          <option value="popular">الأكثر شعبية وتحميلاً</option>
          <option value="newest">أحدث الإصدارات</option>
          <option value="rating">الأعلى تقييماً</option>
        </select>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => { setParams({ tab: t.id }); setSubCatId('ALL'); }}
            className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold shrink-0 ${tab === t.id ? 'bg-brand-600 text-white shadow-glow' : 'glass-panel'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {subCategories.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1">
          <button onClick={() => setSubCatId('ALL')} className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 ${subCatId === 'ALL' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-slate-400'}`}>الكل</button>
          {subCategories.map((sc) => (
            <button key={sc.id} onClick={() => setSubCatId(sc.id)} className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 ${subCatId === sc.id ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-slate-400'}`}>
              {sc.nameAr}
            </button>
          ))}
        </div>
      )}

      {list.length === 0 ? <EmptyState title="لا توجد عناصر مطابقة" description="سيظهر المحتوى في هذا القسم فور إضافته ونشره." /> :
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{list.map((app) => <AppCard key={app.id} app={app} />)}</div>}
    </div>
  );
};
