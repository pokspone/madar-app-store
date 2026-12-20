import React from 'react';
export const Badge: React.FC<{ children: React.ReactNode; tone?: 'brand' | 'emerald' | 'amber' | 'rose' | 'slate'; className?: string }> = ({ children, tone = 'brand', className = '' }) => {
  const tones = {
    brand: 'bg-brand-500/15 text-brand-600 dark:text-brand-400 border-brand-500/20',
    emerald: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    amber: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20',
    rose: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/20',
    slate: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/20',
  };
  return <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${tones[tone]} ${className}`}>{children}</span>;
};
