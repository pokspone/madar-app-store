import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '@/context/StoreContext';
import { AppCard } from '@/components/apps/AppCard';
import { EmptyState } from '@/components/ui/EmptyState';

const TABS = [
  { id: 'all', label: 'الكل' }, { id: 'featured', label: 'المميزة' }, { id: 'editors', label: 'اختيارات المحررين' },
  { id: 'trending', label: 'الرائجة' }, { id: 'top', label: 'الأكثر تحميلاً' }, { id: 'rated', label: 'الأعلى تقييماً' },
  { id: 'new', label: 'الجديدة' }, { id: 'updated', label: 'المحدثة مؤخراً' },
];

export const ExplorePage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'all';
  const { apps } = useStore();

  const list = useMemo(() => {
    const pub = apps.filter((a) => a.status === 'PUBLISHED');
    if (tab === 'featured') return pub.filter((a) => a.isFeatured);
    if (tab === 'editors') return pub.filter((a) => a.isEditorsChoice);
    if (tab === 'trending') return pub.filter((a) => a.isTrending);
    if (tab === 'top') return [...pub].sort((a, b) => b.downloadsCount - a.downloadsCount);
    if (tab === 'rated') return [...pub].sort((a, b) => b.ratingAvg - a.ratingAvg);
    if (tab === 'new') return [...pub].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    if (tab === 'updated') return [...pub].sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt));
    return pub;
  }, [apps, tab]);

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl sm:text-3xl font-extrabold">استكشف التطبيقات</h1>
      <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-2">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setParams({ tab: t.id })}
            className={`px-4 py-2 rounded-2xl text-sm font-bold shrink-0 ${tab === t.id ? 'bg-brand-600 text-white shadow-glow' : 'glass-panel'}`}>
            {t.label}
          </button>
        ))}
      </div>
      {list.length === 0 ? <EmptyState title="لا توجد تطبيقات" description="لا توجد تطبيقات ضمن هذا الفلتر حالياً." /> :
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{list.map((app) => <AppCard key={app.id} app={app} />)}</div>}
    </div>
  );
};
