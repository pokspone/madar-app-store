import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Flame, Gamepad2, GitCompare, Home, Moon, Search, ShieldCheck,
  Smartphone, Sparkles, Sun, Terminal, User as UserIcon, Wrench,
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import { canAccessAdminPanel, canAccessDeveloperPortal } from '@/security/rbac';
import { NotificationBell } from '@/components/navigation/NotificationBell';
import { Role } from '@/types/domain';
import { isLiveMode } from '@/services/supabase';

export const MainLayout: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { currentUser, switchDemoRole } = useAuth();
  const { settings, compareIds, addSearchQuery } = useStore();
  const [quickQuery, setQuickQuery] = useState('');
  const navigate = useNavigate();

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickQuery.trim()) return navigate('/search');
    addSearchQuery(quickQuery);
    navigate(`/search?q=${encodeURIComponent(quickQuery.trim())}`);
  };

  if (settings.maintenanceMode && !canAccessAdminPanel(currentUser?.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center">
        <div className="glass-panel rounded-3xl p-10 max-w-md space-y-4">
          <Wrench className="w-12 h-12 text-amber-500 mx-auto" />
          <h1 className="text-2xl font-extrabold">{settings.storeName} في وضع الصيانة</h1>
          <p className="text-slate-400">{settings.maintenanceMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col pb-20 md:pb-0">
      <header className="sticky top-0 z-40 glass-panel border-b border-slate-200/70 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 to-emerald-500 flex items-center justify-center text-white shadow-glow">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-base sm:text-lg block leading-none">{settings.storeName}</span>
              <span className="text-[10px] sm:text-[11px] text-amber-400 font-bold">MOD APK & GAMES</span>
            </div>
          </Link>

          {currentUser && (
            <nav className="hidden lg:flex items-center gap-1">
              {[
                { to: '/', label: 'الرئيسية', end: true },
                { to: '/explore?tab=apps', label: 'التطبيقات' },
                { to: '/explore?tab=games', label: 'الألعاب' },
                { to: '/explore?tab=mod-apps', label: 'MOD APK' },
                { to: '/explore?tab=mod-games', label: 'MOD Games' },
                { to: '/categories', label: 'التصنيفات' },
              ].map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end}
                  className={({ isActive }) => `px-3 py-2 rounded-xl text-xs font-bold transition-colors ${isActive ? 'bg-brand-500/15 text-brand-500' : 'text-slate-600 dark:text-slate-300 hover:bg-white/5'}`}>
                  {item.label}
                </NavLink>
              ))}
            </nav>
          )}

          {currentUser && (
            <form onSubmit={handleQuickSearch} className="flex-1 max-w-xs hidden md:block">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input value={quickQuery} onChange={(e) => setQuickQuery(e.target.value)} placeholder="ابحث عن لعبة أو تطبيق MOD..."
                  className="w-full pr-10 pl-4 py-2 rounded-2xl text-xs bg-slate-100 dark:bg-obsidian-850 border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand-500/50" />
              </div>
            </form>
          )}

          <div className="flex items-center gap-1.5">
            {currentUser && compareIds.length > 0 && (
              <Link to="/compare" className="inline-flex items-center gap-1 px-2.5 py-2 rounded-2xl bg-emerald-500/15 text-emerald-500 text-xs font-bold">
                <GitCompare className="w-4 h-4" /><span className="hidden sm:inline">مقارنة</span>({compareIds.length})
              </Link>
            )}
            <button onClick={toggleTheme} className="p-2.5 rounded-2xl hover:bg-white/10" aria-label="تبديل المظهر">
              {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
            </button>
            {currentUser && <NotificationBell />}

            {canAccessDeveloperPortal(currentUser?.role) && (
              <Link to="/developer" className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white/10 text-xs font-bold">
                <Terminal className="w-4 h-4" /> المطورون
              </Link>
            )}
            {canAccessAdminPanel(currentUser?.role) && (
              <Link to="/admin" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-brand-500/20 text-brand-400 text-xs font-bold">
                <ShieldCheck className="w-4 h-4" /><span className="hidden sm:inline">الإدارة</span>
              </Link>
            )}
            {!isLiveMode && currentUser && (
              <select aria-label="تبديل الدور التجريبي" value={currentUser.role} onChange={(e) => switchDemoRole(e.target.value as Role)}
                className="hidden xl:block text-xs rounded-xl bg-obsidian-800 border border-white/10 px-2.5 py-1.5 font-semibold">
                <option value="USER">مستخدم</option><option value="DEVELOPER">مطور</option><option value="ADMIN">مدير</option><option value="OWNER">مالك</option>
              </select>
            )}
            <Link to={currentUser ? '/profile' : '/login'} className="p-1.5 rounded-2xl hover:bg-white/10">
              {currentUser ? <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-8 h-8 rounded-xl object-cover ring-2 ring-brand-500/30" />
                : <div className="w-8 h-8 rounded-xl bg-brand-600 text-white flex items-center justify-center"><UserIcon className="w-4 h-4" /></div>}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6"><Outlet /></main>

      <footer className="border-t border-slate-200 dark:border-white/10 mt-12 py-8 text-sm text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} {settings.storeName} — متجر التطبيقات والألعاب المعدلة.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/about" className="hover:text-brand-500">عن المتجر</Link>
            <Link to="/faq" className="hover:text-brand-500">الأسئلة الشائعة</Link>
            <Link to="/privacy" className="hover:text-brand-500">الخصوصية</Link>
            <Link to="/terms" className="hover:text-brand-500">الشروط</Link>
            <Link to="/support" className="hover:text-brand-500">الدعم</Link>
          </div>
        </div>
      </footer>

      {currentUser && (
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 glass-panel border-t border-white/10 flex items-center justify-around py-2">
          {[
            { to: '/', icon: Home, label: 'الرئيسية', end: true },
            { to: '/explore?tab=apps', icon: Smartphone, label: 'تطبيقات' },
            { to: '/explore?tab=games', icon: Gamepad2, label: 'ألعاب' },
            { to: '/explore?tab=mod-games', icon: Flame, label: 'MOD' },
            { to: '/search', icon: Search, label: 'بحث' },
            { to: '/profile', icon: UserIcon, label: 'حسابي' },
          ].map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}
              className={({ isActive }) => `flex flex-col items-center gap-0.5 text-[10px] font-bold px-2 py-1 ${isActive ? 'text-brand-500' : 'text-slate-400'}`}>
              <item.icon className="w-4 h-4" /><span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  );
};
