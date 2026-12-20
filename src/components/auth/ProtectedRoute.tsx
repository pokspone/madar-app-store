import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Role } from '@/types/domain';
import { Button } from '@/components/ui/Button';

export const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: Role[] }> = ({ children, allowedRoles }) => {
  const { currentUser, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 animate-fade-in">
        <img src="/nexmod-logo.png" alt="NEXMOD STORE" onError={(e) => { e.currentTarget.style.display = 'none'; }}
          className="w-24 h-24 rounded-3xl object-cover ring-2 ring-brand-500/60 shadow-glow animate-pulse" />
        <div className="w-8 h-8 rounded-full border-3 border-brand-500 border-t-transparent animate-spin" />
        <p className="text-xs font-bold tracking-widest text-brand-400">NEXMOD STORE</p>
      </div>
    );
  }

  if (!currentUser) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return (
      <div className="glass-panel rounded-3xl p-10 text-center max-w-md mx-auto my-12 space-y-4">
        <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-extrabold">صلاحية غير كافية</h2>
        <p className="text-sm text-slate-400">لا يملك حسابك ({currentUser.role}) صلاحية الوصول لهذه الصفحة.</p>
        <Link to="/"><Button variant="secondary">العودة للرئيسية</Button></Link>
      </div>
    );
  }
  return <>{children}</>;
};
