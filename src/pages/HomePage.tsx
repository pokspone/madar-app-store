import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, Clock, Flame, Gamepad2, Search, Shield, Smartphone, Sparkles, Star, TrendingUp } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { AppCard } from '@/components/apps/AppCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AppCardSkeleton } from '@/components/ui/Skeleton';
import { AppItem } from '@/types/domain';

const SectionBlock: React.FC<{ title: string; icon: React.ReactNode; apps: AppItem[]; viewAllTo?: string }> = ({ title, icon, apps, viewAllTo }) => {
  if (apps.length === 0) return null;
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2"><span className="p-2 rounded-xl bg-brand-500/15 text-brand-500">{icon}</span><h2 className="text-lg sm:text-2xl font-extrabold">{title}</h2></div>
        {viewAllTo && <Link to={viewAllTo} className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-brand-500 hover:underline">عرض الكل <ChevronLeft className="w-4 h-4" /></Link>}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{apps.slice(0, 6).map((app) => <AppCard key={app.id} app={app} />)}</div>
    </section>
  );
};

export const HomePage: React.FC = () => {
  const { apps, categories, banners, favorites, downloadHistory, loadingStore, addSearchQuery } = useStore();
  const [heroSearch, setHeroSearch] = useState('');
  const [bannerIdx, setBannerIdx] = useState(0);
  const navigate = useNavigate();

  const pub = useMemo(() => apps.filter((a) => a.status === 'PUBLISHED').sort((a, b) => a.sortOrder - b.sortOrder), [apps]);
  const activeBanners = useMemo(() => banners.filter((b) => b.isActive).sort((a, b) => a.order - b.order), [banners]);

  const suggestions = useMemo(() => {
    const q = heroSearch.trim().toLowerCase();
    return q ? pub.filter((a) => a.name.toLowerCase().includes(q) || a.developerName.toLowerCase().includes(q)).slice(0, 5) : [];
  }, [heroSearch, pub]);

  // Smart recommendations based on user's favorites & download categories
  const recommended = useMemo(() => {
    const likedCats = new Set(
      pub.filter((a) => favorites.includes(a.id) || downloadHistory.some((d) => d.appId === a.id)).map((a) => a.categoryId)
    );
    const matching = pub.filter((a) => likedCats.has(a.categoryId) && !favorites.includes(a.id));
    return (matching.length > 0 ? matching : [...pub].sort((a, b) => b.ratingAvg - a.ratingAvg)).slice(0, 6);
  }, [pub, favorites, downloadHistory]);

  const currentBanner = activeBanners[bannerIdx] || activeBanners[0];

  return (
    <div className="space-y-10 animate-fade-in">
      {currentBanner && (
        <section className="relative rounded-[2rem] overflow-hidden min-h-[260px] sm:min-h-[340px] flex items-end shadow-glass">
          <img src={currentBanner.imageUrl} alt={currentBanner.title} className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950 via-obsidian-950/75 to-transparent" />
          <div className="relative z-10 p-6 sm:p-10 w-full flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2.5 text-white">
              <Badge tone="amber">MOD APK & MOD GAMES</Badge>
              <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight">{currentBanner.title}</h1>
              <p className="text-xs sm:text-base text-slate-200">{currentBanner.subtitle}</p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link to={currentBanner.targetPath}><Button size="lg">{currentBanner.ctaLabel}</Button></Link>
                <Link to="/explore?tab=mod-games"><Button variant="glass" size="lg" className="text-white border-white/20">الألعاب المعدلة</Button></Link>
              </div>
            </div>
            {activeBanners.length > 1 && (
              <div className="flex items-center gap-2">
                {activeBanners.map((b, idx) => (
                  <button key={b.id} onClick={() => setBannerIdx(idx)} className={`h-2 rounded-full transition-all ${idx === bannerIdx ? 'w-8 bg-white' : 'w-2 bg-white/40'}`} aria-label={`بانر ${idx + 1}`} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Search Bar */}
      <section className="relative max-w-3xl mx-auto -mt-3 z-20">
        <form onSubmit={(e) => { e.preventDefault(); if (!heroSearch.trim()) return navigate('/search'); addSearchQuery(heroSearch); navigate(`/search?q=${encodeURIComponent(heroSearch.trim())}`); }}
          className="glass-panel rounded-3xl p-2 flex items-center gap-2 shadow-glass">
          <Search className="w-5 h-5 text-slate-400 mr-3 shrink-0" />
          <input value={heroSearch} onChange={(e) => setHeroSearch(e.target.value)} placeholder="ابحث عن تطبيق، لعبة، أو نسخة MOD..." className="flex-1 bg-transparent py-2.5 text-sm focus:outline-none" />
          <Button type="submit">بحث</Button>
        </form>
        {suggestions.length > 0 && (
          <div className="absolute inset-x-0 mt-2 glass-panel rounded-2xl p-2 shadow-glass z-30 space-y-1">
            {suggestions.map((app) => (
              <Link key={app.id} to={`/app/${app.slug}`} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-brand-500/10">
                <img src={app.iconUrl} alt={app.name} className="w-9 h-9 rounded-xl object-cover" />
                <div className="min-w-0 flex-1"><p className="text-sm font-bold truncate">{app.name}</p><p className="text-xs text-slate-400">{app.developerName}</p></div>
                {app.isMod && <Badge tone="amber">MOD</Badge>}
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Quick Store Sections */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { to: '/explore?tab=apps', label: 'التطبيقات', sub: 'أحدث برامج أندرويد', icon: Smartphone, color: 'from-brand-600/25 to-brand-500/5 text-brand-400' },
          { to: '/explore?tab=games', label: 'الألعاب', sub: 'أقوى ألعاب الموبايل', icon: Gamepad2, color: 'from-emerald-600/25 to-emerald-500/5 text-emerald-400' },
          { to: '/explore?tab=mod-apps', label: 'تطبيقات MOD', sub: 'تطبيقات معدلة ومفتوحة', icon: Shield, color: 'from-amber-600/25 to-amber-500/5 text-amber-400' },
          { to: '/explore?tab=mod-games', label: 'ألعاب MOD', sub: 'ألعاب معدلة بأعلى سرعة', icon: Flame, color: 'from-rose-600/25 to-rose-500/5 text-rose-400' },
        ].map((card) => (
          <Link key={card.to} to={card.to} className={`glass-panel rounded-3xl p-4 bg-gradient-to-br ${card.color} hover:-translate-y-0.5 transition-all`}>
            <card.icon className="w-6 h-6 mb-2" />
            <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">{card.label}</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">{card.sub}</p>
          </Link>
        ))}
      </section>

      {/* Categories Strip */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold">التصنيفات الرئيسية والفرعية</h2>
          <Link to="/categories" className="text-xs font-bold text-brand-500 hover:underline">الكل ({categories.filter((c) => c.isActive).length})</Link>
        </div>
        <div className="flex items-center gap-2.5 overflow-x-auto hide-scrollbar pb-2">
          {categories.filter((c) => c.isActive && !c.parentId).sort((a, b) => a.order - b.order).map((cat) => (
            <Link key={cat.id} to={`/category/${cat.slug}`} className="glass-panel shrink-0 px-4 py-2.5 rounded-2xl flex items-center gap-2 hover:border-brand-500/40">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
              <span className="text-xs sm:text-sm font-bold">{cat.nameAr}</span>
            </Link>
          ))}
        </div>
      </section>

      {loadingStore ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{[1, 2, 3].map((i) => <AppCardSkeleton key={i} />)}</div>
      ) : (
        <>
          <SectionBlock title="التطبيقات والألعاب المميزة" icon={<Sparkles className="w-5 h-5" />} apps={pub.filter((a) => a.isFeatured)} viewAllTo="/explore?tab=featured" />
          <SectionBlock title="ألعاب معدلة (MOD GAMES)" icon={<Flame className="w-5 h-5 text-rose-500" />} apps={pub.filter((a) => a.appType === 'GAME' && a.isMod)} viewAllTo="/explore?tab=mod-games" />
          <SectionBlock title="تطبيقات معدلة (MOD APK)" icon={<Shield className="w-5 h-5 text-amber-400" />} apps={pub.filter((a) => a.appType !== 'GAME' && a.isMod)} viewAllTo="/explore?tab=mod-apps" />
          <SectionBlock title="أحدث الإصدارات" icon={<Clock className="w-5 h-5" />} apps={[...pub].sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))} viewAllTo="/explore?tab=new" />
          <SectionBlock title="الأكثر تحميلاً" icon={<TrendingUp className="w-5 h-5" />} apps={[...pub].sort((a, b) => b.downloadsCount - a.downloadsCount)} viewAllTo="/explore?tab=top" />
          <SectionBlock title="موصى بها لك" icon={<Star className="w-5 h-5 text-amber-400" />} apps={recommended} viewAllTo="/explore?tab=recommended" />
        </>
      )}
    </div>
  );
};
