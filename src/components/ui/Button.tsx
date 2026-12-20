import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'glass';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ variant = 'primary', size = 'md', loading = false, icon, children, className = '', disabled, ...props }) => {
  const variants = {
    primary: 'bg-brand-600 hover:bg-brand-500 text-white shadow-glow',
    secondary: 'bg-slate-200/80 hover:bg-slate-300/80 text-slate-900 dark:bg-obsidian-800 dark:hover:bg-obsidian-850 dark:text-slate-100',
    ghost: 'hover:bg-slate-200/60 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200',
    danger: 'bg-rose-600 hover:bg-rose-500 text-white',
    glass: 'glass-panel hover:bg-white/20 dark:hover:bg-white/10 text-slate-900 dark:text-white',
  };
  const sizes = { sm: 'text-xs px-3 py-1.5', md: 'text-sm px-4 py-2.5', lg: 'text-base px-6 py-3' };
  return (
    <button className={`inline-flex items-center justify-center gap-2 font-semibold rounded-2xl transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${className}`} disabled={disabled || loading} {...props}>
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : icon}{children}
    </button>
  );
};
