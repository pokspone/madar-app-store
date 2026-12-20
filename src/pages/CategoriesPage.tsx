import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '@/context/StoreContext';
import { AppCard } from '@/components/apps/AppCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export const CategoriesPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const { categories, apps } = useStore();
  const [kindFilter, setKindFilter] = useState<'ALL' | 'GAME' | 'APP'>('ALL');

  const activeCats = categories.filter((c) => c.isActive).sort((a, b) => a.order - b.order);
  const selected = slug ? activeCats.find((c) => c.slug === slug) : undefined;

  if (slug && !selected) {
    return <EmptyState title="التصنيف غير موجود" description="ربما تم حذف هذا التصنيف." action={<Link to="/categories"><Button>كل التصنيفات</Button></Link>} />;
  }

  if (selected) {
    const childCats = activeCats.filter((c) => c.parentId === selected.id);
    const filtered = apps.filter(
      (a) => a.status === 'PUBLISHED' && (a.categoryId === selected.id || a.subcategoryId === selected.id)
    );
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-3.5 h-10 rounded-full shrink-0" style={{ backgroundColor: selected.color }} />
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-extrabold truncate">{selected.nameAr}</h1>
              <p className="text-xs text-slate-400">{selected.nameEn} • {filtered.length} عنصر متاح</p>
            </div>
          </div>
          <Link to="/categories"><Button size="sm" variant="secondary">كل التصنيفات</Button></Link>
        </div>

        {childCats.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1">
            {childCats.map((sub) => (
              <Link key={sub.id} to={`/category/${sub.slug}`} className="glass-panel px-3.5 py-2 rounded-2xl text-xs font-bold shrink-0 hover:border-brand-500/40">
                {sub.nameAr}
              </Link>
            ))}
          </div>
        )}

        {filtered.length === 0 ? <EmptyState title="لا توجد عناصر بعد" description="لم يتم نشر تطبيقات أو ألعاب في هذا التصنيف حتى الآن." /> :
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{filtered.map((app) => <AppCard key={app.id} app={app} />)}</div>}
      </div>
    );
  }

  const mainCats = activeCats.filter((c) => !c.parentId && (kindFilter === 'ALL' || c.kind === kindFilter || c.kind === 'BOTH'));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">التصنيفات والأقسام</h1>
          <p className="text-xs text-slate-400 mt-1">اختر القسم الرئيسي أو الفرعي لاستعراض المحتوى المناسب</p>
        </div>
        <div className="flex gap-1.5 glass-panel p-1 rounded-2xl">
          {[{ id: 'ALL', label: 'الكل' }, { id: 'GAME', label: 'ألعاب' }, { id: 'APP', label: 'تطبيقات' }].map((k) => (
            <button key={k.id} onClick={() => setKindFilter(k.id as typeof kindFilter)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold ${kindFilter === k.id ? 'bg-brand-600 text-white' : 'text-slate-400'}`}>
              {k.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {mainCats.map((cat) => {
          const count = apps.filter((a) => a.status === 'PUBLISHED' && (a.categoryId === cat.id || a.subcategoryId === cat.id)).length;
          const subs = activeCats.filter((c) => c.parentId === cat.id);
          return (
            <GlassCard key={cat.id} className="flex flex-col justify-between gap-4">
              <Link to={`/category/${cat.slug}`} className="flex items-center justify-between gap-3 group">
                <div className="min-w-0">
                  <h3 className="font-extrabold text-base sm:text-lg group-hover:text-brand-400 truncate">{cat.nameAr}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{count} تطبيق/لعبة</p>
                </div>
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-extrabold shrink-0 shadow-md" style={{ backgroundColor: cat.color }}>
                  {cat.nameEn.slice(0, 2).toUpperCase()}
                </div>
              </Link>
              {subs.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/10">
                  {subs.map((s) => (
                    <Link key={s.id} to={`/category/${s.slug}`}>
                      <Badge tone="slate" className="hover:border-brand-500/40">{s.nameAr}</Badge>
                    </Link>
                  ))}
                </div>
              )}
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
};
