import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Award, ChevronLeft, Clock, Flame, Gamepad2, Search, Sparkles, Star, Tag, TrendingUp } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { AppCard } from '@/components/apps/AppCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AppItem } from '@/types/domain';

const SectionBlock: React.FC<{ title: string; icon: React.ReactNode; apps: AppItem[]; viewAllTo?: string }> = ({ title, icon, apps, viewAllTo }) => {
  if (apps.length === 0) return null;
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2"><span className="p-2 rounded-xl bg-brand-500/15 text-brand-500">{icon}</span><h2 className="text-xl sm:text-2xl font-extrabold">{title}</h2></div>
        {viewAllTo && <Link to={viewAllTo} className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-brand-500 hover:underline">عرض الكل <ChevronLeft className="w-4 h-4" /></Link>}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{apps.slice(0, 6).map((app) => <AppCard key={app.id} app={app} />)}</div>
    </section>
  );
};

export const HomePage: React.FC = () => {
  const { apps, categories, banners, addSearchQuery } = useStore();
  const [heroSearch, setHeroSearch] = useState('');
  const [bannerIdx, setBannerIdx] = useState(0);
  const navigate = useNavigate();

  const pub = useMemo(() => apps.filter((a) => a.status === 'PUBLISHED').sort((a, b) => a.sortOrder - b.sortOrder), [apps]);
  const activeBanners = useMemo(() => banners.filter((b) => b.isActive).sort((a, b) => a.order - b.order), [banners]);
  const suggestions = useMemo(() => {
    const q = heroSearch.trim().toLowerCase();
    return q ? pub.filter((a) => a.name.toLowerCase().includes(q) || a.developerName.toLowerCase().includes(q)).slice(0, 5) : [];
  }, [heroSearch, pub]);

  const currentBanner = activeBanners[bannerIdx] || activeBanners[0];

  return (
    <div className="space-y-12 animate-fade-in">
      {currentBanner && (
        <section className="relative rounded-[2rem] overflow-hidden min-h-[280px] sm:min-h-[340px] flex items-end shadow-glass">
          <img src={currentBanner.imageUrl} alt={currentBanner.title} className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950 via-obsidian-950/70 to-transparent" />
          <div className="relative z-10 p-6 sm:p-10 w-full flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3 text-white">
              <Badge tone="brand">إطلاق مميز في مَدَار</Badge>
              <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight">{currentBanner.title}</h1>
              <p className="text-sm sm:text-base text-slate-200">{currentBanner.subtitle}</p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link to={currentBanner.targetPath}><Button size="lg">{currentBanner.ctaLabel}</Button></Link>
                <Link to="/explore"><Button variant="glass" size="lg" className="text-white border-white/20">تصفح المتجر</Button></Link>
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

      <section className="relative max-w-3xl mx-auto -mt-4 z-20">
        <form onSubmit={(e) => { e.preventDefault(); if (!heroSearch.trim()) return navigate('/search'); addSearchQuery(heroSearch); navigate(`/search?q=${encodeURIComponent(heroSearch.trim())}`); }}
          className="glass-panel rounded-3xl p-2 flex items-center gap-2 shadow-glass">
          <Search className="w-5 h-5 text-slate-400 mr-3 shrink-0" />
          <input value={heroSearch} onChange={(e) => setHeroSearch(e.target.value)} placeholder="ابحث باسم التطبيق، المطور، أو التصنيف..." className="flex-1 bg-transparent py-2.5 text-sm sm:text-base focus:outline-none" />
          <Button type="submit">بحث</Button>
        </form>
        {suggestions.length > 0 && (
          <div className="absolute inset-x-0 mt-2 glass-panel rounded-2xl p-2 shadow-glass z-30 space-y-1">
            {suggestions.map((app) => (
              <Link key={app.id} to={`/app/${app.slug}`} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-brand-500/10">
                <img src={app.iconUrl} alt={app.name} className="w-9 h-9 rounded-xl object-cover" />
                <div className="min-w-0 flex-1"><p className="text-sm font-bold truncate">{app.name}</p><p className="text-xs text-slate-400">{app.developerName}</p></div>
                <span className="text-xs font-bold text-amber-400">★ {app.ratingAvg.toFixed(1)}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold">تصفح حسب التصنيف</h2>
          <Link to="/categories" className="text-xs sm:text-sm font-bold text-brand-500 hover:underline">كافة التصنيفات ({categories.filter((c) => c.isActive).length})</Link>
        </div>
        <div className="flex items-center gap-3 overflow-x-auto hide-scrollbar pb-2">
          {categories.filter((c) => c.isActive).sort((a, b) => a.order - b.order).map((cat) => (
            <Link key={cat.id} to={`/category/${cat.slug}`} className="glass-panel shrink-0 px-4 py-3 rounded-2xl flex items-center gap-2.5 hover:border-brand-500/40">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
              <span className="text-sm font-bold">{cat.nameAr}</span>
            </Link>
          ))}
        </div>
      </section>

      <SectionBlock title="التطبيقات المميزة" icon={<Sparkles className="w-5 h-5" />} apps={pub.filter((a) => a.isFeatured)} viewAllTo="/explore?tab=featured" />
      <SectionBlock title="اختيارات المحررين" icon={<Award className="w-5 h-5" />} apps={pub.filter((a) => a.isEditorsChoice)} viewAllTo="/explore?tab=editors" />

      <section className="glass-panel rounded-3xl p-6 sm:p-8 bg-gradient-to-l from-brand-600/20 via-transparent to-emerald-500/15 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-500"><Tag className="w-4 h-4" /> عروض وتوصيات خاصة</div>
          <h3 className="text-xl sm:text-2xl font-extrabold">حزمة الإنتاجية والذكاء الاصطناعي</h3>
          <p className="text-sm text-slate-500 dark:text-slate-300">قارن بين أقوى أدوات العمل والتصميم العربية المجانية والموثوقة.</p>
        </div>
        <div className="flex gap-3 shrink-0">
          <Link to="/compare"><Button variant="glass">أداة المقارنة</Button></Link>
          <Link to="/developer"><Button>بوابة المطورين</Button></Link>
        </div>
      </section>

      <SectionBlock title="التطبيقات الرائجة" icon={<Flame className="w-5 h-5" />} apps={pub.filter((a) => a.isTrending)} viewAllTo="/explore?tab=trending" />
      <SectionBlock title="الأكثر تحميلاً" icon={<TrendingUp className="w-5 h-5" />} apps={[...pub].sort((a, b) => b.downloadsCount - a.downloadsCount)} viewAllTo="/explore?tab=top" />
      <SectionBlock title="الأكثر تقييماً" icon={<Star className="w-5 h-5" />} apps={[...pub].sort((a, b) => b.ratingAvg - a.ratingAvg)} viewAllTo="/explore?tab=rated" />
      <SectionBlock title="الألعاب المميزة" icon={<Gamepad2 className="w-5 h-5" />} apps={pub.filter((a) => a.categoryId === 'cat-games')} viewAllTo="/category/games" />
      <SectionBlock title="الجديدة والمقترحة" icon={<Sparkles className="w-5 h-5" />} apps={[...pub].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))} viewAllTo="/explore?tab=new" />
      <SectionBlock title="تم تحديثها مؤخراً" icon={<Clock className="w-5 h-5" />} apps={[...pub].sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))} viewAllTo="/explore?tab=updated" />
    </div>
  );
};
