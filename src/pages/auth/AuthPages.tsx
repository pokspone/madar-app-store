import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, Mail, Sparkles, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { isLiveMode, supabase } from '@/services/supabase';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';

export const LoginPage: React.FC = () => {
  const { currentUser, loginWithEmail } = useAuth();
  const [email, setEmail] = useState(isLiveMode ? '' : 'user@madar.app');
  const [password, setPassword] = useState(isLiveMode ? '' : '12345678');
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  if (currentUser) return <Navigate to="/" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    const res = await loginWithEmail(email, password); setLoading(false);
    if (!res.ok) showToast(res.error || 'فشل الدخول', 'error');
    else { showToast('مرحباً بك في متجر مَدَار!', 'success'); navigate('/'); }
  };

  return (
    <div className="max-w-md mx-auto py-8 animate-fade-in">
      <GlassCard className="space-y-6 p-7 border-brand-500/20">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-brand-600 to-emerald-500 flex items-center justify-center text-white shadow-glow">
            <Sparkles className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold">تسجيل الدخول للمتجر</h1>
          <p className="text-xs text-slate-400">سجّل دخولك للوصول إلى جميع التطبيقات والألعاب المعدلة</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative"><Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="البريد الإلكتروني" className="w-full pr-10 pl-3 py-2.5 rounded-2xl bg-slate-100 dark:bg-obsidian-850 border border-white/10 text-sm" />
          </div>
          <div className="relative"><Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="كلمة المرور" className="w-full pr-10 pl-3 py-2.5 rounded-2xl bg-slate-100 dark:bg-obsidian-850 border border-white/10 text-sm" />
          </div>
          <div className="flex justify-end"><Link to="/forgot-password" className="text-xs text-brand-500 hover:underline">نسيت كلمة المرور؟</Link></div>
          <Button type="submit" loading={loading} className="w-full">دخول</Button>
        </form>
        <p className="text-center text-xs text-slate-400">جديد هنا؟ <Link to="/register" className="text-brand-500 font-bold">إنشاء حساب جديد</Link></p>
      </GlassCard>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { currentUser, registerAccount } = useAuth();
  const [name, setName] = useState(''); const [username, setUsername] = useState('');
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { settings } = useStore(); const { showToast } = useToast(); const navigate = useNavigate();

  if (currentUser) return <Navigate to="/" replace />;
  if (!settings.allowPublicRegistration) return <GlassCard className="max-w-md mx-auto my-12 text-center"><h1 className="text-xl font-bold">التسجيل متوقف مؤقتاً</h1></GlassCard>;

  return (
    <div className="max-w-md mx-auto py-8 animate-fade-in">
      <GlassCard className="space-y-5 p-7 border-brand-500/20">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-extrabold">إنشاء حساب جديد</h1>
          <p className="text-xs text-slate-400">انضم الآن لتحميل أحدث التطبيقات والألعاب المعدلة</p>
        </div>
        <form onSubmit={async (e) => {
          e.preventDefault(); setLoading(true);
          const res = await registerAccount({ name, username, email, password });
          setLoading(false);
          if (!res.ok) showToast(res.error || 'خطأ', 'error');
          else { showToast('تم إنشاء حسابك!', 'success'); navigate('/'); }
        }} className="space-y-3.5">
          <div className="relative"><UserIcon className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="الاسم الكامل" className="w-full pr-10 pl-3 py-2.5 rounded-2xl bg-slate-100 dark:bg-obsidian-850 border border-white/10 text-sm" />
          </div>
          <input required value={username} onChange={(e) => setUsername(e.target.value)} placeholder="اسم المستخدم" className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-obsidian-850 border border-white/10 text-sm" />
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="البريد الإلكتروني" className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-obsidian-850 border border-white/10 text-sm" />
          <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="كلمة المرور (8 أحرف فأكثر)" className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-obsidian-850 border border-white/10 text-sm" />
          <Button type="submit" loading={loading} className="w-full">إنشاء الحساب</Button>
        </form>
        <p className="text-center text-xs text-slate-400">لديك حساب بالفعل؟ <Link to="/login" className="text-brand-500 font-bold">تسجيل الدخول</Link></p>
      </GlassCard>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState(''); const [sent, setSent] = useState(false); const { showToast } = useToast();
  return (
    <div className="max-w-md mx-auto py-10 animate-fade-in">
      <GlassCard className="space-y-5 p-7">
        <h1 className="text-2xl font-extrabold text-center">استعادة كلمة المرور</h1>
        {sent ? <p className="text-sm text-emerald-500 text-center">تم إرسال رابط استعادة كلمة المرور إلى بريدك إن كان مسجلاً.</p> : (
          <form onSubmit={async (e) => {
            e.preventDefault();
            if (isLiveMode && supabase) await supabase.auth.resetPasswordForEmail(email.trim());
            setSent(true); showToast('تم إرسال طلب استعادة كلمة المرور.', 'info');
          }} className="space-y-4">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="أدخل بريدك الإلكتروني" className="w-full px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-obsidian-850 border border-white/10 text-sm" />
            <Button type="submit" className="w-full">إرسال رابط الاستعادة</Button>
          </form>
        )}
      </GlassCard>
    </div>
  );
};
