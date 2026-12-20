import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '@/context/StoreContext';
import { AppCard } from '@/components/apps/AppCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';

export const CategoriesPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const { categories, apps } = useStore();
  const activeCats = categories.filter((c) => c.isActive).sort((a, b) => a.order - b.order);
  const selected = slug ? activeCats.find((c) => c.slug === slug) : undefined;

  if (slug && !selected) {
    return <EmptyState title="التصنيف غير موجود" description="ربما تم حذف هذا التصنيف." action={<Link to="/categories"><Button>كل التصنيفات</Button></Link>} />;
  }

  if (selected) {
    const filtered = apps.filter((a) => a.status === 'PUBLISHED' && a.categoryId === selected.id);
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-4 h-10 rounded-full" style={{ backgroundColor: selected.color }} />
            <div><h1 className="text-2xl font-extrabold">{selected.nameAr}</h1><p className="text-sm text-slate-400">{selected.nameEn} • {filtered.length} تطبيق</p></div>
          </div>
          <Link to="/categories"><Button variant="secondary">كل التصنيفات</Button></Link>
        </div>
        {filtered.length === 0 ? <EmptyState title="لا توجد تطبيقات بعد" description="لم يتم نشر تطبيقات في هذا القسم حتى الآن." /> :
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{filtered.map((app) => <AppCard key={app.id} app={app} />)}</div>}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl sm:text-3xl font-extrabold">تصنيفات المتجر</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {activeCats.map((cat) => {
          const count = apps.filter((a) => a.status === 'PUBLISHED' && a.categoryId === cat.id).length;
          return (
            <Link key={cat.id} to={`/category/${cat.slug}`}>
              <GlassCard hover className="h-full flex items-center justify-between gap-3">
                <div><h3 className="font-bold text-lg">{cat.nameAr}</h3><p className="text-xs text-slate-400 mt-1">{count} تطبيق منشور</p></div>
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold" style={{ backgroundColor: cat.color }}>{cat.nameEn.slice(0, 2).toUpperCase()}</div>
              </GlassCard>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
