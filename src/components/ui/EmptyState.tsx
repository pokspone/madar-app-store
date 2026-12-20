import React from 'react';
import { Inbox } from 'lucide-react';
export const EmptyState: React.FC<{ title: string; description: string; action?: React.ReactNode; icon?: React.ReactNode }> = ({ title, description, action, icon }) => (
  <div className="glass-panel rounded-3xl p-10 text-center flex flex-col items-center justify-center gap-3">
    <div className="w-14 h-14 rounded-2xl bg-brand-500/10 text-brand-500 flex items-center justify-center">{icon || <Inbox className="w-7 h-7" />}</div>
    <h3 className="text-lg font-bold">{title}</h3>
    <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">{description}</p>
    {action && <div className="mt-2">{action}</div>}
  </div>
);
