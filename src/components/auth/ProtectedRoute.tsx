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
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-4 border-brand-500 border-t-transparent animate-spin" />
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
