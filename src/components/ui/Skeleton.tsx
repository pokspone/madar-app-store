import React from 'react';
export const AppCardSkeleton: React.FC = () => (
  <div className="glass-panel rounded-3xl p-4 animate-pulse space-y-3">
    <div className="flex items-center gap-3"><div className="w-16 h-16 rounded-2xl bg-white/10 shrink-0" /><div className="flex-1 space-y-2"><div className="h-4 bg-white/10 rounded w-3/4" /><div className="h-3 bg-white/10 rounded w-1/2" /></div></div>
    <div className="h-3 bg-white/10 rounded w-full" /><div className="h-9 bg-white/10 rounded-xl w-full" />
  </div>
);
