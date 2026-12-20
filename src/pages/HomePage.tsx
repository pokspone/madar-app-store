import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronLeft, Clock, Dices, Flame, Gamepad2, MessageSquarePlus,
  Search, Shield, Smartphone, Sparkles, Star, Trophy, Zap,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { httpRequest } from '@/services/httpClient';
import { isLiveMode } from '@/services/supabase';
import { AppCard } from '@/components/apps/AppCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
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
            عرض الكل ({apps.length}) <ChevronLeft className="w-4 h-4" />
          </Link>
        )}
      </div>
      <div className="flex gap-3.5 overflow-x-auto snap-x snap-mandatory hide-scrollbar pb-2">
        {apps.slice(0, 10).map((app) => (
          <div key={app.id} className="w-[275px] sm:w-[305px] shrink-0 snap-start">
            <AppCard app={app} />
          </div>
        ))}
      </div>
    </section>
  );
};

export const HomePage: React.FC = () => {
  const { accessToken } = useAuth();
  const { apps, categories, banners, favorites, downloadHistory, loadingStore, addSearchQuery } = useStore();
  const { showToast } = useToast();
  const [heroSearch, setHeroSearch] = useState('');
  const [bannerIdx, setBannerIdx] = useState(0);
  const [chartType, setChartType] = useState<'GAME' | 'APP' | 'MOD'>('GAME');
  const [reqOpen, setReqOpen] = useState(false);
  const [reqName, setReqName] = useState('');
  const [reqDetails, setReqDetails] = useState('');
  const [sendingReq, setSendingReq] = useState(false);
  const navigate = useNavigate();

  const pub = useMemo(() => apps.filter((a) => a.status === 'PUBLISHED').sort((a, b) => a.sortOrder - b.sortOrder), [apps]);
  const activeBanners = useMemo(() => banners.filter((b) => b.isActive).sort((a, b) => a.order - b.order), [banners]);
  const latestUpdate = useMemo(() => [...pub].sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))[0], [pub]);

  const counts = useMemo(() => ({
    apps: pub.filter((a) => a.appType !== 'GAME').length,
    games: pub.filter((a) => a.appType === 'GAME').length,
    modApps: pub.filter((a) => a.appType !== 'GAME' && a.isMod).length,
    modGames: pub.filter((a) => a.appType === 'GAME' && a.isMod).length,
  }), [pub]);

  const suggestions = useMemo(() => {
    const q = heroSearch.trim().toLowerCase();
    return q ? pub.filter((a) => a.name.toLowerCase().includes(q) || a.developerName.toLowerCase().includes(q)).slice(0, 5) : [];
  }, [heroSearch, pub]);

  const topCharts = useMemo(() => {
    return [...pub]
      .filter((a) => (chartType === 'GAME' ? a.appType === 'GAME' : chartType === 'APP' ? a.appType !== 'GAME' : Boolean(a.isMod)))
      .sort((a, b) => b.downloadsCount - a.downloadsCount)
      .slice(0, 5);
  }, [pub, chartType]);

  const recommended = useMemo(() => {
    const likedCats = new Set(pub.filter((a) => favorites.includes(a.id) || downloadHistory.some((d) => d.appId === a.id)).map((a) => a.categoryId));
    const matching = pub.filter((a) => likedCats.has(a.categoryId) && !favorites.includes(a.id));
    return (matching.length > 0 ? matching : [...pub].sort((a, b) => b.ratingAvg - a.ratingAvg)).slice(0, 8);
  }, [pub, favorites, downloadHistory]);

  const handleSurpriseMe = () => {
    const pool = pub.filter((a) => a.isMod);
    const list = pool.length > 0 ? pool : pub;
    if (list.length === 0) return showToast('لا توجد تطبيقات منشورة بعد.', 'info');
    navigate(`/app/${list[Math.floor(Math.random() * list.length)].slug}`);
  };

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingReq(true);
    try {
      if (isLiveMode && accessToken) {
        await httpRequest('/api/user/request-app', {
          method: 'POST', token: accessToken, body: JSON.stringify({ appName: reqName, details: reqDetails }),
        });
      }
      setReqOpen(false); setReqName(''); setReqDetails('');
      showToast('تم إرسال طلبك للإدارة بنجاح!', 'success');
    } catch (err: any) {
      showToast(err?.message || 'تعذر إرسال الطلب.', 'error');
    } finally { setSendingReq(false); }
  };

  const currentBanner = activeBanners[bannerIdx] || activeBanners[0];

  return (
    <div className="space-y-7 animate-fade-in min-w-0">
      {/* Live Updates Ticker */}
      {latestUpdate && (
        <Link to={`/app/${latestUpdate.slug}`}
          className="glass-panel rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 border-brand-500/25 hover:border-brand-500/50 transition-colors">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-400 text-[10px] font-extrabold shrink-0">
              <Zap className="w-3 h-3" /> أحدث إصدار
            </span>
            <p className="text-xs font-bold truncate">
              {latestUpdate.name} — v{latestUpdate.currentVersion.versionName} ({latestUpdate.currentVersion.format})
            </p>
          </div>
          <ChevronLeft className="w-4 h-4 text-slate-400 shrink-0" />
        </Link>
      )}

      {/* Spotlight Banner */}
      {currentBanner && (
        <section className="relative rounded-[2rem] overflow-hidden min-h-[220px] sm:min-h-[310px] flex items-end shadow-glass border border-white/10">
          <img src={currentBanner.imageUrl} alt={currentBanner.title} onError={(e) => { e.currentTarget.src = '/nexmod-logo.png'; }}
            className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950 via-obsidian-950/75 to-transparent" />
          <div className="relative z-10 p-5 sm:p-8 w-full flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-xl space-y-2 text-white min-w-0">
              <Badge tone="amber">NEXMOD STORE • {pub.length} تطبيق ولعبة</Badge>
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
          <input value={heroSearch} onChange={(e) => setHeroSearch(e.target.value)} placeholder="ابحث عن لعبة، تطبيق، أو نسخة MOD..."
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

      {/* 4 Store Quick Hubs with Live Counts */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { to: '/explore?tab=apps', label: 'التطبيقات', sub: `${counts.apps} تطبيق`, icon: Smartphone, color: 'from-brand-600/25 to-brand-500/5 text-brand-400' },
          { to: '/explore?tab=games', label: 'الألعاب', sub: `${counts.games} لعبة`, icon: Gamepad2, color: 'from-emerald-600/25 to-emerald-500/5 text-emerald-400' },
          { to: '/explore?tab=mod-apps', label: 'MOD APK', sub: `${counts.modApps} تطبيق معدل`, icon: Shield, color: 'from-amber-600/25 to-amber-500/5 text-amber-400' },
          { to: '/explore?tab=mod-games', label: 'MOD Games', sub: `${counts.modGames} لعبة معدلة`, icon: Flame, color: 'from-rose-600/25 to-rose-500/5 text-rose-400' },
        ].map((card) => (
          <Link key={card.to} to={card.to} className={`glass-panel rounded-3xl p-3.5 sm:p-4 bg-gradient-to-br ${card.color} hover:-translate-y-0.5 active:scale-[0.98] transition-all min-w-0`}>
            <card.icon className="w-5 h-5 sm:w-6 sm:h-6 mb-1.5" />
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white truncate">{card.label}</h3>
            <p className="text-[11px] text-slate-400 truncate">{card.sub}</p>
          </Link>
        ))}
      </section>

      {/* Surprise Me + Request App */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button onClick={handleSurpriseMe} className="glass-panel rounded-2xl p-3.5 flex items-center justify-between gap-3 hover:border-brand-500/50 active:scale-[0.99] transition-all text-right">
          <div className="min-w-0"><p className="font-extrabold text-sm truncate">فاجئني بلعبة أو تطبيق MOD!</p><p className="text-[11px] text-slate-400 truncate">اختيار عشوائي سريع من المتجر</p></div>
          <span className="p-2.5 rounded-xl bg-brand-600/20 text-brand-400 shrink-0"><Dices className="w-5 h-5" /></span>
        </button>
        <button onClick={() => setReqOpen(true)} className="glass-panel rounded-2xl p-3.5 flex items-center justify-between gap-3 hover:border-emerald-500/50 active:scale-[0.99] transition-all text-right">
          <div className="min-w-0"><p className="font-extrabold text-sm truncate">ملقتش لعبتك؟ اطلبها الآن!</p><p className="text-[11px] text-slate-400 truncate">ارسل اسم أي لعبة أو تطبيق للإدارة</p></div>
          <span className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 shrink-0"><MessageSquarePlus className="w-5 h-5" /></span>
        </button>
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
          {pub.length > 0 && (
            <section className="space-y-3.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-amber-500/15 text-amber-400"><Trophy className="w-5 h-5" /></span>
                  <h2 className="text-base sm:text-xl font-extrabold">الأكثر تحميلاً (Top Charts)</h2>
                </div>
                <div className="flex gap-1 glass-panel p-1 rounded-2xl">
                  <button onClick={() => setChartType('GAME')} className={`px-3 py-1 rounded-xl text-xs font-bold ${chartType === 'GAME' ? 'bg-brand-600 text-white' : 'text-slate-400'}`}>الألعاب</button>
                  <button onClick={() => setChartType('APP')} className={`px-3 py-1 rounded-xl text-xs font-bold ${chartType === 'APP' ? 'bg-brand-600 text-white' : 'text-slate-400'}`}>التطبيقات</button>
                  <button onClick={() => setChartType('MOD')} className={`px-3 py-1 rounded-xl text-xs font-bold ${chartType === 'MOD' ? 'bg-brand-600 text-white' : 'text-slate-400'}`}>MOD</button>
                </div>
              </div>
              {topCharts.length === 0 ? (
                <p className="text-xs text-slate-400 glass-panel rounded-2xl p-4 text-center">لا توجد عناصر في هذا التبويب حالياً.</p>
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
          <CarouselSection title="قسم الألعاب" icon={<Gamepad2 className="w-5 h-5 text-emerald-400" />} apps={pub.filter((a) => a.appType === 'GAME')} viewAllTo="/explore?tab=games" />
          <CarouselSection title="قسم التطبيقات" icon={<Smartphone className="w-5 h-5 text-brand-400" />} apps={pub.filter((a) => a.appType !== 'GAME')} viewAllTo="/explore?tab=apps" />
          <CarouselSection title="أحدث الإصدارات والتحديثات" icon={<Clock className="w-5 h-5 text-emerald-400" />} apps={[...pub].sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))} viewAllTo="/explore?tab=new" />
          <CarouselSection title="موصى بها لك" icon={<Star className="w-5 h-5 text-amber-400" />} apps={recommended} viewAllTo="/explore?tab=recommended" />
        </>
      )}

      <Modal isOpen={reqOpen} onClose={() => setReqOpen(false)} title="اطلب تطبيق أو لعبة جديدة">
        <form onSubmit={handleRequestSubmit} className="space-y-4">
          <input required value={reqName} onChange={(e) => setReqName(e.target.value)} placeholder="اسم اللعبة أو التطبيق المطلوب" className="w-full rounded-xl p-3 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
          <textarea rows={3} value={reqDetails} onChange={(e) => setReqDetails(e.target.value)} placeholder="ملاحظات التعديل المطلوب أو رابط Google Play (اختياري)..." className="w-full rounded-xl p-3 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
          <Button type="submit" loading={sendingReq} className="w-full">إرسال الطلب للإدارة</Button>
        </form>
      </Modal>
    </div>
  );
};
