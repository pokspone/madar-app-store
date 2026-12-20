import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '@/context/StoreContext';
import { formatDownloads } from '@/utils/format';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { EmptyState } from '@/components/ui/EmptyState';

export const ComparePage: React.FC = () => {
  const { apps, categories, compareIds, toggleCompare, clearCompare } = useStore();
  const selected = apps.filter((a) => compareIds.includes(a.id));

  if (selected.length === 0) {
    return <EmptyState title="لا توجد تطبيقات للمقارنة" description="اختر حتى 3 تطبيقات من المتجر للمقارنة." action={<Link to="/explore"><Button>تصفح</Button></Link>} />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">مقارنة التطبيقات ({selected.length}/3)</h1>
        <Button variant="secondary" size="sm" onClick={clearCompare}>مسح الكل</Button>
      </div>
      <GlassCard className="overflow-x-auto">
        <table className="w-full text-sm text-right">
          <thead>
            <tr className="border-b border-white/10">
              <th className="p-3 text-slate-400">المعيار</th>
              {selected.map((app) => (
                <th key={app.id} className="p-3 min-w-[180px]">
                  <div className="flex items-center justify-between gap-2">
                    <Link to={`/app/${app.slug}`} className="font-bold hover:text-brand-500">{app.name}</Link>
                    <button onClick={() => toggleCompare(app.id)} className="text-xs text-rose-500">إزالة</button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            <tr><td className="p-3 font-bold text-slate-400">المطور</td>{selected.map((a) => <td key={a.id} className="p-3">{a.developerName}</td>)}</tr>
            <tr><td className="p-3 font-bold text-slate-400">التصنيف</td>{selected.map((a) => <td key={a.id} className="p-3">{categories.find((c) => c.id === a.categoryId)?.nameAr}</td>)}</tr>
            <tr><td className="p-3 font-bold text-slate-400">التقييم</td>{selected.map((a) => <td key={a.id} className="p-3 font-bold text-amber-400">★ {a.ratingAvg.toFixed(1)}</td>)}</tr>
            <tr><td className="p-3 font-bold text-slate-400">التنزيلات</td>{selected.map((a) => <td key={a.id} className="p-3">{formatDownloads(a.downloadsCount)}</td>)}</tr>
            <tr><td className="p-3 font-bold text-slate-400">الحجم</td>{selected.map((a) => <td key={a.id} className="p-3">{a.currentVersion.sizeLabel} ({a.currentVersion.format})</td>)}</tr>
          </tbody>
        </table>
      </GlassCard>
    </div>
  );
};
