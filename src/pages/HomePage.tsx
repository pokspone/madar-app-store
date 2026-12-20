import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, Clock, Flame, Gamepad2, Search, Shield, Smartphone, Sparkles, Star, Trophy } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { AppCard } from '@/components/apps/AppCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AppCardSkeleton } from '@/components/ui/Skeleton';
import { AppItem } from '@/types/domain';

const CarouselSection: React.FC<{ title: string; icon: React.ReactNode; apps: AppItem[]; viewAllTo?: string }> = ({ title, icon, apps, viewAllTo }) => {
  if (apps.length === 0) return null;
  return (
    <section className="space-y-3.5 min-w-0">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="p-2 rounded-xl bg-brand-500/15 text-brand-400 shrink-0">{icon}</span>
          <h2 className="text-base sm:text-xl font-extrabold truncate">{title}</h2>
        </div>
        {viewAllTo && (
          <Link to={viewAllTo} className="inline-flex items-center gap-0.5 text-xs font-bold text-brand-400 hover:underline shrink-0">
            المزيد <ChevronLeft className="w-4 h-4" />
          </Link>
        )}
      </div>
      <div className="flex gap-3.5 overflow-x-auto snap-x snap-mandatory hide-scrollbar pb-2">
        {apps.slice(0, 8).map((app) => (
          <div key={app.id} className="w-[275px] sm:w-[305px] shrink-0 snap-start">
            <AppCard app={app} />
          </div>
        ))}
      </div>
    </section>
  );
};

export const HomePage: React.FC = () => {
  const { apps, categories, banners, favorites, downloadHistory, loadingStore, addSearchQuery } = useStore();
  const [heroSearch, setHeroSearch] = useState('');
  const [bannerIdx, setBannerIdx] = useState(0);
  const [chartType, setChartType] = useState<'GAME' | 'APP'>('GAME');
  const navigate = useNavigate();

  const pub = useMemo(() => apps.filter((a) => a.status === 'PUBLISHED').sort((a, b) => a.sortOrder - b.sortOrder), [apps]);
  const activeBanners = useMemo(() => banners.filter((b) => b.isActive).sort((a, b) => a.order - b.order), [banners]);

  const suggestions = useMemo(() => {
    const q = heroSearch.trim().toLowerCase();
    return q ? pub.filter((a) => a.name.toLowerCase().includes(q) || a.developerName.toLowerCase().includes(q)).slice(0, 5) : [];
  }, [heroSearch, pub]);

  const topCharts = useMemo(() => {
    return [...pub]
      .filter((a) => (chartType === 'GAME' ? a.appType === 'GAME' : a.appType !== 'GAME'))
      .sort((a, b) => b.downloadsCount - a.downloadsCount)
      .slice(0, 5);
  }, [pub, chartType]);

  const recommended = useMemo(() => {
    const likedCats = new Set(pub.filter((a) => favorites.includes(a.id) || downloadHistory.some((d) => d.appId === a.id)).map((a) => a.categoryId));
    const matching = pub.filter((a) => likedCats.has(a.categoryId) && !favorites.includes(a.id));
    return (matching.length > 0 ? matching : [...pub].sort((a, b) => b.ratingAvg - a.ratingAvg)).slice(0, 8);
  }, [pub, favorites, downloadHistory]);

  const currentBanner = activeBanners[bannerIdx] || activeBanners[0];

  return (
    <div className="space-y-8 animate-fade-in min-w-0">
      {/* Spotlight Banner */}
      {currentBanner && (
        <section className="relative rounded-[2rem] overflow-hidden min-h-[230px] sm:min-h-[320px] flex items-end shadow-glass border border-white/10">
          <img src={currentBanner.imageUrl} alt={currentBanner.title} onError={(e) => { e.currentTarget.src = '/nexmod-logo.png'; }}
            className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950 via-obsidian-950/75 to-transparent" />
          <div className="relative z-10 p-5 sm:p-8 w-full flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-xl space-y-2 text-white min-w-0">
              <Badge tone="amber">NEXMOD FEATURED</Badge>
              <h1 className="text-xl sm:text-3xl font-extrabold leading-snug line-clamp-2">{currentBanner.title}</h1>
              <p className="text-xs sm:text-sm text-slate-200 line-clamp-2">{currentBanner.subtitle}</p>
              <div className="pt-1.5 flex flex-wrap gap-2.5">
                <Link to={currentBanner.targetPath}><Button size="md">{currentBanner.ctaLabel}</Button></Link>
                <Link to="/explore?tab=mod-games"><Button variant="glass" size="md" className="text-white border-white/20">ألعاب MOD</Button></Link>
              </div>
            </div>
            {activeBanners.length > 1 && (
              <div className="flex items-center gap-1.5">
                {activeBanners.map((b, idx) => (
                  <button key={b.id} onClick={() => setBannerIdx(idx)} className={`h-2 rounded-full transition-all ${idx === bannerIdx ? 'w-7 bg-brand-400' : 'w-2 bg-white/40'}`} aria-label={`بانر ${idx + 1}`} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Smart Instant Search */}
      <section className="relative max-w-3xl mx-auto z-20">
        <form onSubmit={(e) => { e.preventDefault(); if (!heroSearch.trim()) return navigate('/search'); addSearchQuery(heroSearch); navigate(`/search?q=${encodeURIComponent(heroSearch.trim())}`); }}
          className="glass-panel rounded-3xl p-1.5 flex items-center gap-2 shadow-glass border-brand-500/20">
          <Search className="w-4 h-4 text-slate-400 mr-3 shrink-0" />
          <input value={heroSearch} onChange={(e) => setHeroSearch(e.target.value)} placeholder="ابحث عن لعبة أو تطبيق MOD APK..."
            className="flex-1 min-w-0 bg-transparent py-2 text-xs sm:text-sm focus:outline-none" />
          <Button type="submit" size="sm">بحث</Button>
        </form>
        {suggestions.length > 0 && (
          <div className="absolute inset-x-0 mt-2 glass-panel rounded-2xl p-2 shadow-glass z-30 space-y-1">
            {suggestions.map((app) => (
              <Link key={app.id} to={`/app/${app.slug}`} className="flex items-center gap-3 p-2 rounded-xl hover:bg-brand-500/10 min-w-0">
                <img src={app.iconUrl} alt={app.name} onError={(e) => { e.currentTarget.src = '/nexmod-logo.png'; }} className="w-9 h-9 rounded-xl object-cover shrink-0" />
                <div className="min-w-0 flex-1"><p className="text-xs sm:text-sm font-bold truncate">{app.name}</p><p className="text-[11px] text-slate-400 truncate">{app.developerName}</p></div>
                {app.isMod && <Badge tone="amber">MOD</Badge>}
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 4 Store Quick Hubs */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { to: '/explore?tab=apps', label: 'التطبيقات', sub: 'برامج أندرويد', icon: Smartphone, color: 'from-brand-600/25 to-brand-500/5 text-brand-400' },
          { to: '/explore?tab=games', label: 'الألعاب', sub: 'أقوى الألعاب', icon: Gamepad2, color: 'from-emerald-600/25 to-emerald-500/5 text-emerald-400' },
          { to: '/explore?tab=mod-apps', label: 'MOD APK', sub: 'تطبيقات معدلة', icon: Shield, color: 'from-amber-600/25 to-amber-500/5 text-amber-400' },
          { to: '/explore?tab=mod-games', label: 'MOD Games', sub: 'ألعاب معدلة', icon: Flame, color: 'from-rose-600/25 to-rose-500/5 text-rose-400' },
        ].map((card) => (
          <Link key={card.to} to={card.to} className={`glass-panel rounded-3xl p-3.5 sm:p-4 bg-gradient-to-br ${card.color} hover:-translate-y-0.5 active:scale-[0.98] transition-all min-w-0`}>
            <card.icon className="w-5 h-5 sm:w-6 sm:h-6 mb-1.5" />
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white truncate">{card.label}</h3>
            <p className="text-[11px] text-slate-400 truncate">{card.sub}</p>
          </Link>
        ))}
      </section>

      {/* Categories Chips */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-extrabold">التصنيفات</h2>
          <Link to="/categories" className="text-xs font-bold text-brand-400 hover:underline">عرض الكل ({categories.filter((c) => c.isActive).length})</Link>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1">
          {categories.filter((c) => c.isActive && !c.parentId).sort((a, b) => a.order - b.order).map((cat) => (
            <Link key={cat.id} to={`/category/${cat.slug}`} className="glass-panel shrink-0 px-3.5 py-2 rounded-2xl flex items-center gap-2 hover:border-brand-500/40">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
              <span className="text-xs font-bold whitespace-nowrap">{cat.nameAr}</span>
            </Link>
          ))}
        </div>
      </section>

      {loadingStore ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{[1, 2, 3].map((i) => <AppCardSkeleton key={i} />)}</div>
      ) : (
        <>
          {/* Top Charts Ranked Section */}
          {pub.length > 0 && (
            <section className="space-y-3.5">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-amber-500/15 text-amber-400"><Trophy className="w-5 h-5" /></span>
                  <h2 className="text-base sm:text-xl font-extrabold">قائمة الصدارة (Top Charts)</h2>
                </div>
                <div className="flex gap-1.5 glass-panel p-1 rounded-2xl">
                  <button onClick={() => setChartType('GAME')} className={`px-3 py-1 rounded-xl text-xs font-bold ${chartType === 'GAME' ? 'bg-brand-600 text-white' : 'text-slate-400'}`}>الألعاب</button>
                  <button onClick={() => setChartType('APP')} className={`px-3 py-1 rounded-xl text-xs font-bold ${chartType === 'APP' ? 'bg-brand-600 text-white' : 'text-slate-400'}`}>التطبيقات</button>
                </div>
              </div>
              {topCharts.length === 0 ? (
                <p className="text-xs text-slate-400 glass-panel rounded-2xl p-4 text-center">لا توجد عناصر منشورة في هذا التصنيف حالياً.</p>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {topCharts.map((app, i) => <AppCard key={app.id} app={app} variant="row" rank={i + 1} />)}
                </div>
              )}
            </section>
          )}

          <CarouselSection title="المميزة في NEXMOD" icon={<Sparkles className="w-5 h-5" />} apps={pub.filter((a) => a.isFeatured)} viewAllTo="/explore?tab=featured" />
          <CarouselSection title="ألعاب معدلة (MOD GAMES)" icon={<Flame className="w-5 h-5 text-rose-500" />} apps={pub.filter((a) => a.appType === 'GAME' && a.isMod)} viewAllTo="/explore?tab=mod-games" />
          <CarouselSection title="تطبيقات معدلة (MOD APK)" icon={<Shield className="w-5 h-5 text-amber-400" />} apps={pub.filter((a) => a.appType !== 'GAME' && a.isMod)} viewAllTo="/explore?tab=mod-apps" />
          <CarouselSection title="أحدث الإصدارات والتحديثات" icon={<Clock className="w-5 h-5 text-emerald-400" />} apps={[...pub].sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))} viewAllTo="/explore?tab=new" />
          <CarouselSection title="موصى بها لك" icon={<Star className="w-5 h-5 text-amber-400" />} apps={recommended} viewAllTo="/explore?tab=recommended" />
        </>
      )}
    </div>
  );
};
