import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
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
  const [logoFailed, setLogoFailed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isAuthRoute = ['/login', '/register', '/forgot-password'].includes(location.pathname);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickQuery.trim()) return navigate('/search');
    addSearchQuery(quickQuery);
    navigate(`/search?q=${encodeURIComponent(quickQuery.trim())}`);
  };

  if (settings.maintenanceMode && !canAccessAdminPanel(currentUser?.role) && !isAuthRoute) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center">
        <div className="glass-panel rounded-3xl p-8 max-w-md w-full space-y-5 border-brand-500/30">
          <Wrench className="w-12 h-12 text-amber-400 mx-auto" />
          <h1 className="text-2xl font-extrabold">NEXMOD STORE في وضع الصيانة</h1>
          <p className="text-sm text-slate-400">{settings.maintenanceMessage}</p>
          <Link to="/login" className="inline-flex items-center justify-center w-full py-3 rounded-2xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm shadow-glow">
            تسجيل دخول المالك / الإدارة
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col pb-24 md:pb-0">
      <header className="sticky top-0 z-40 glass-panel border-b border-slate-200/70 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 h-16 flex items-center justify-between gap-2.5">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            {!logoFailed ? (
              <img src="/nexmod-logo.png" alt="NEXMOD STORE" onError={() => setLogoFailed(true)}
                className="w-10 h-10 rounded-2xl object-cover ring-2 ring-brand-500/50 shadow-glow" />
            ) : (
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 to-fuchsia-500 flex items-center justify-center text-white shadow-glow">
                <Sparkles className="w-5 h-5" />
              </div>
            )}
            <div>
              <span className="font-extrabold text-base sm:text-lg tracking-wide block leading-none bg-gradient-to-l from-brand-600 to-brand-400 dark:from-white dark:to-brand-400 bg-clip-text text-transparent">
                NEXMOD
              </span>
              <span className="text-[10px] text-brand-500 font-bold tracking-widest">STORE</span>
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
                  className={({ isActive }) => `px-3 py-2 rounded-xl text-xs font-bold transition-colors ${isActive ? 'bg-brand-500/20 text-brand-500' : 'text-slate-700 dark:text-slate-300 hover:bg-white/5'}`}>
                  {item.label}
                </NavLink>
              ))}
            </nav>
          )}

          {currentUser && (
            <form onSubmit={handleQuickSearch} className="flex-1 max-w-xs hidden md:block">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input value={quickQuery} onChange={(e) => setQuickQuery(e.target.value)} placeholder="ابحث في NEXMOD STORE..."
                  className="w-full pr-10 pl-4 py-2 rounded-2xl text-xs bg-slate-100 dark:bg-obsidian-850 border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand-500/50" />
              </div>
            </form>
          )}

          <div className="flex items-center gap-1">
            {currentUser && (
              <Link to="/search" className="md:hidden p-2.5 rounded-2xl hover:bg-white/10" aria-label="بحث">
                <Search className="w-5 h-5" />
              </Link>
            )}
            {currentUser && compareIds.length > 0 && (
              <Link to="/compare" className="inline-flex items-center gap-1 px-2.5 py-2 rounded-2xl bg-emerald-500/15 text-emerald-400 text-xs font-bold">
                <GitCompare className="w-4 h-4" />({compareIds.length})
              </Link>
            )}
            <button onClick={toggleTheme} className="p-2.5 rounded-2xl hover:bg-white/10" aria-label="تبديل المظهر">
              {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
            </button>
            {currentUser && <NotificationBell />}

            {canAccessDeveloperPortal(currentUser?.role) && (
              <Link to="/developer" className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white/10 text-xs font-bold">
                <Terminal className="w-4 h-4" /> النشر
              </Link>
            )}
            {canAccessAdminPanel(currentUser?.role) && (
              <Link to="/admin" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-brand-600/25 text-brand-400 border border-brand-500/30 text-xs font-bold">
                <ShieldCheck className="w-4 h-4" /><span className="hidden sm:inline">الإدارة</span>
              </Link>
            )}
            {!isLiveMode && currentUser && (
              <select aria-label="تبديل الدور" value={currentUser.role} onChange={(e) => switchDemoRole(e.target.value as Role)}
                className="hidden xl:block text-xs rounded-xl bg-obsidian-800 border border-white/10 px-2.5 py-1.5 font-semibold">
                <option value="USER">مستخدم</option><option value="DEVELOPER">مطور</option><option value="ADMIN">مدير</option><option value="OWNER">مالك</option>
              </select>
            )}
            <Link to={currentUser ? '/profile' : '/login'} className="p-1 rounded-2xl hover:bg-white/10">
              {currentUser ? <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-8 h-8 rounded-xl object-cover ring-2 ring-brand-500/40" />
                : <div className="w-8 h-8 rounded-xl bg-brand-600 text-white flex items-center justify-center"><UserIcon className="w-4 h-4" /></div>}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 py-5"><Outlet /></main>

      <footer className="hidden md:block border-t border-white/10 mt-12 py-6 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <p>© {new Date().getFullYear()} NEXMOD STORE — Your Apps. Your Games. Your World.</p>
          <div className="flex items-center gap-5">
            <Link to="/about" className="hover:text-brand-400">عن المتجر</Link>
            <Link to="/faq" className="hover:text-brand-400">الأسئلة الشائعة</Link>
            <Link to="/privacy" className="hover:text-brand-400">الخصوصية</Link>
            <Link to="/terms" className="hover:text-brand-400">الشروط</Link>
            <Link to="/support" className="hover:text-brand-400">الدعم</Link>
          </div>
        </div>
      </footer>

      {currentUser && (
        <nav className="md:hidden fixed bottom-2 inset-x-3 z-40 glass-panel rounded-3xl border border-white/15 shadow-glass grid grid-cols-5 py-1.5 px-1">
          {[
            { to: '/', icon: Home, label: 'الرئيسية', match: (p: string, s: string) => p === '/' && !s },
            { to: '/explore?tab=apps', icon: Smartphone, label: 'التطبيقات', match: (p: string, s: string) => p === '/explore' && s.includes('tab=apps') },
            { to: '/explore?tab=games', icon: Gamepad2, label: 'الألعاب', match: (p: string, s: string) => p === '/explore' && s.includes('tab=games') },
            { to: '/explore?tab=mod-games', icon: Flame, label: 'MOD', match: (p: string, s: string) => p === '/explore' && s.includes('mod') },
            { to: '/profile', icon: UserIcon, label: 'حسابي', match: (p: string) => p === '/profile' || p === '/admin' || p === '/developer' },
          ].map((item) => {
            const active = item.match(location.pathname, location.search);
            return (
              <NavLink key={item.to} to={item.to}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-2xl text-[10px] font-extrabold transition-all ${
                  active ? 'bg-brand-600/25 text-brand-400 shadow-sm scale-[1.03]' : 'text-slate-400'
                }`}>
                <item.icon className={`w-5 h-5 ${active ? 'text-brand-400' : ''}`} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      )}
    </div>
  );
};
