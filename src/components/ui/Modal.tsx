import React, { useEffect } from 'react';
import { X } from 'lucide-react';
export const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode; maxWidth?: string }> = ({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className={`glass-panel w-full ${maxWidth} rounded-3xl p-6 shadow-glass border border-white/10 max-h-[90vh] overflow-y-auto animate-slide-up`}>
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200 dark:border-white/10">
          <h3 className="text-lg font-bold">{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-white/10" aria-label="إغلاق"><X className="w-5 h-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
};
