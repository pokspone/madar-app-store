import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { History, Search, SlidersHorizontal, Trash2, TrendingUp } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { AppCard } from '@/components/apps/AppCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { PackageFormat } from '@/types/domain';

const TRENDING = ['بيان AI', 'قرآن', 'سباق', 'تصميم', 'مهام'];

export const SearchPage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const { apps, categories, searchHistory, addSearchQuery, clearSearchHistory } = useStore();
  const [query, setQuery] = useState(params.get('q') || '');
  const [selectedCat, setSelectedCat] = useState('ALL');
  const [minRating, setMinRating] = useState(0);
  const [formatFilter, setFormatFilter] = useState<'ALL' | PackageFormat>('ALL');
  const [sortBy, setSortBy] = useState<'relevance' | 'rating' | 'downloads' | 'newest'>('relevance');

  const pub = useMemo(() => apps.filter((a) => a.status === 'PUBLISHED'), [apps]);
  const liveSuggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? pub.filter((a) => a.name.toLowerCase().includes(q) || a.developerName.toLowerCase().includes(q)).slice(0, 4) : [];
  }, [query, pub]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = pub.filter((app) => {
      const cat = categories.find((c) => c.id === app.categoryId);
      const matchesQ = !q || app.name.toLowerCase().includes(q) || app.developerName.toLowerCase().includes(q) ||
        app.shortDescription.toLowerCase().includes(q) || app.tags.some((t) => t.toLowerCase().includes(q)) ||
        (cat?.nameAr.toLowerCase().includes(q) ?? false);
      return matchesQ && (selectedCat === 'ALL' || app.categoryId === selectedCat) &&
        app.ratingAvg >= minRating && (formatFilter === 'ALL' || app.currentVersion.format === formatFilter);
    });
    return [...filtered].sort((a, b) => {
      if (sortBy === 'rating') return b.ratingAvg - a.ratingAvg;
      if (sortBy === 'downloads') return b.downloadsCount - a.downloadsCount;
      if (sortBy === 'newest') return +new Date(b.updatedAt) - +new Date(a.updatedAt);
      const aE = q && a.name.toLowerCase().startsWith(q) ? 1 : 0;
      const bE = q && b.name.toLowerCase().startsWith(q) ? 1 : 0;
      return bE - aE || b.downloadsCount - a.downloadsCount;
    });
  }, [pub, categories, query, selectedCat, minRating, formatFilter, sortBy]);

  const applyQuery = (q: string) => { setQuery(q); setParams(q ? { q } : {}); if (q.trim()) addSearchQuery(q); };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl sm:text-3xl font-extrabold">البحث المتقدم</h1>
      <form onSubmit={(e) => { e.preventDefault(); applyQuery(query); }} className="glass-panel rounded-3xl p-3 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث باسم التطبيق، المطور، الوسوم، أو التصنيف..."
            className="w-full pr-11 pl-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-obsidian-850 text-sm focus:outline-none" />
        </div>
        <button type="submit" className="px-6 py-2.5 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm">تطبيق البحث</button>
      </form>

      {liveSuggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-semibold">اقتراحات فورية:</span>
          {liveSuggestions.map((s) => <button key={s.id} onClick={() => applyQuery(s.name)} className="px-3 py-1 rounded-full bg-brand-500/15 text-brand-500 font-semibold">{s.name}</button>)}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-panel rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span className="inline-flex items-center gap-1.5"><History className="w-4 h-4" /> سجل البحث</span>
            {searchHistory.length > 0 && <button onClick={clearSearchHistory} className="text-rose-500 inline-flex items-center gap-1"><Trash2 className="w-3.5 h-3.5" /> مسح</button>}
          </div>
          <div className="flex flex-wrap gap-2">
            {searchHistory.length === 0 ? <span className="text-xs text-slate-400">فارغ</span> :
              searchHistory.map((item) => <button key={item} onClick={() => applyQuery(item)} className="px-3 py-1 rounded-xl bg-white/10 text-xs font-semibold">{item}</button>)}
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4 space-y-2">
          <div className="text-xs font-bold text-slate-500 inline-flex items-center gap-1.5"><TrendingUp className="w-4 h-4 text-emerald-500" /> عمليات البحث الشائعة</div>
          <div className="flex flex-wrap gap-2">
            {TRENDING.map((item) => <button key={item} onClick={() => applyQuery(item)} className="px-3 py-1 rounded-xl bg-emerald-500/10 text-emerald-500 text-xs font-semibold">{item}</button>)}
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-4 flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500"><SlidersHorizontal className="w-4 h-4" /> فلاتر:</span>
        <select value={selectedCat} onChange={(e) => setSelectedCat(e.target.value)} className="text-xs rounded-xl px-3 py-2 bg-slate-100 dark:bg-obsidian-850 border border-white/10">
          <option value="ALL">كل التصنيفات</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.nameAr}</option>)}
        </select>
        <select value={minRating} onChange={(e) => setMinRating(Number(e.target.value))} className="text-xs rounded-xl px-3 py-2 bg-slate-100 dark:bg-obsidian-850 border border-white/10">
          <option value={0}>كل التقييمات</option><option value={4}>4★ فأكثر</option><option value={4.5}>4.5★ فأكثر</option>
        </select>
        <select value={formatFilter} onChange={(e) => setFormatFilter(e.target.value as 'ALL' | PackageFormat)} className="text-xs rounded-xl px-3 py-2 bg-slate-100 dark:bg-obsidian-850 border border-white/10">
          <option value="ALL">APK & AAB & XAPK</option><option value="XAPK">XAPK</option><option value="APK">APK</option><option value="AAB">AAB</option>
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as 'relevance' | 'rating' | 'downloads' | 'newest')} className="text-xs rounded-xl px-3 py-2 bg-slate-100 dark:bg-obsidian-850 border border-white/10 mr-auto">
          <option value="relevance">الأكثر صلة</option><option value="downloads">الأكثر تحميلاً</option><option value="rating">الأعلى تقييماً</option><option value="newest">الأحدث</option>
        </select>
      </div>

      <p className="text-sm text-slate-500">النتائج: {results.length}</p>
      {results.length === 0 ? <EmptyState title="لا توجد نتائج مطابقة" description="جرب تغيير كلمات البحث أو الفلاتر." /> :
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{results.map((app) => <AppCard key={app.id} app={app} />)}</div>}
    </div>
  );
};
