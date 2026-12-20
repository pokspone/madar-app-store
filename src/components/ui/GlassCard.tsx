import React from 'react';
export const GlassCard: React.FC<{ children: React.ReactNode; className?: string; hover?: boolean; onClick?: () => void }> = ({ children, className = '', hover = false, onClick }) => (
  <div onClick={onClick} className={`glass-panel rounded-3xl p-5 shadow-sm transition-all duration-300 ${hover ? 'hover:-translate-y-1 hover:shadow-glass hover:border-brand-500/30 cursor-pointer' : ''} ${className}`}>{children}</div>
);
