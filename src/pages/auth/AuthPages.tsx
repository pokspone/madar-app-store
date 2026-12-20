import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, Mail, Sparkles, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { isLiveMode, supabase } from '@/services/supabase';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';

const NexmodBrandHeader: React.FC<{ title: string; subtitle: string }> = ({ title, subtitle }) => {
  const [imgErr, setImgErr] = useState(false);
  return (
    <div className="text-center space-y-3">
      {!imgErr ? (
        <img src="/nexmod-logo.png" alt="NEXMOD STORE" onError={() => setImgErr(true)}
          className="w-28 h-28 mx-auto rounded-3xl object-cover ring-2 ring-brand-500/60 shadow-glow" />
      ) : (
        <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-brand-600 to-fuchsia-500 flex items-center justify-center text-white shadow-glow">
          <Sparkles className="w-9 h-9" />
        </div>
      )}
      <div>
        <p className="text-xs font-extrabold tracking-widest text-brand-400">NEXMOD STORE</p>
        <h1 className="text-2xl font-extrabold mt-0.5">{title}</h1>
        <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
      </div>
    </div>
  );
};

export const LoginPage: React.FC = () => {
  const { currentUser, authLoading, loginWithEmail } = useAuth();
  const [email, setEmail] = useState(isLiveMode ? '' : 'user@madar.app');
  const [password, setPassword] = useState(isLiveMode ? '' : '12345678');
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  if (authLoading) return null;
  if (currentUser) return <Navigate to="/" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    const res = await loginWithEmail(email, password); setLoading(false);
    if (!res.ok) showToast(res.error || 'فشل الدخول', 'error');
    else { showToast('مرحباً بك في NEXMOD STORE!', 'success'); navigate('/'); }
  };

  return (
    <div className="max-w-md mx-auto py-4 animate-fade-in">
      <GlassCard className="space-y-6 p-6 sm:p-8 border-brand-500/30 shadow-glass">
        <NexmodBrandHeader title="تسجيل الدخول" subtitle="Your Apps. Your Games. Your World." />
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative"><Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="البريد الإلكتروني" className="w-full pr-10 pl-3 py-3 rounded-2xl bg-slate-100 dark:bg-obsidian-850 border border-white/10 text-sm" />
          </div>
          <div className="relative"><Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="كلمة المرور" className="w-full pr-10 pl-3 py-3 rounded-2xl bg-slate-100 dark:bg-obsidian-850 border border-white/10 text-sm" />
          </div>
          <div className="flex justify-end"><Link to="/forgot-password" className="text-xs text-brand-400 hover:underline">نسيت كلمة المرور؟</Link></div>
          <Button type="submit" loading={loading} size="lg" className="w-full">دخول إلى المتجر</Button>
        </form>
        <p className="text-center text-xs text-slate-400">ليس لديك حساب؟ <Link to="/register" className="text-brand-400 font-bold">إنشاء حساب جديد</Link></p>
      </GlassCard>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { currentUser, authLoading, registerAccount } = useAuth();
  const [name, setName] = useState(''); const [username, setUsername] = useState('');
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { settings } = useStore(); const { showToast } = useToast(); const navigate = useNavigate();

  if (authLoading) return null;
  if (currentUser) return <Navigate to="/" replace />;
  if (!settings.allowPublicRegistration) return <GlassCard className="max-w-md mx-auto my-12 text-center"><h1 className="text-xl font-bold">التسجيل متوقف مؤقتاً</h1></GlassCard>;

  return (
    <div className="max-w-md mx-auto py-4 animate-fade-in">
      <GlassCard className="space-y-5 p-6 sm:p-8 border-brand-500/30 shadow-glass">
        <NexmodBrandHeader title="إنشاء حساب جديد" subtitle="سجّل الآن لتحميل جميع التطبيقات والألعاب المعدلة" />
        <form onSubmit={async (e) => {
          e.preventDefault(); setLoading(true);
          const res = await registerAccount({ name, username, email, password });
          setLoading(false);
          if (!res.ok) showToast(res.error || 'خطأ', 'error');
          else { showToast('أهلاً بك في NEXMOD STORE!', 'success'); navigate('/'); }
        }} className="space-y-3.5">
          <div className="relative"><UserIcon className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="الاسم الكامل" className="w-full pr-10 pl-3 py-3 rounded-2xl bg-slate-100 dark:bg-obsidian-850 border border-white/10 text-sm" />
          </div>
          <input required value={username} onChange={(e) => setUsername(e.target.value)} placeholder="اسم المستخدم" className="w-full px-3.5 py-3 rounded-2xl bg-slate-100 dark:bg-obsidian-850 border border-white/10 text-sm" />
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="البريد الإلكتروني" className="w-full px-3.5 py-3 rounded-2xl bg-slate-100 dark:bg-obsidian-850 border border-white/10 text-sm" />
          <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="كلمة المرور (8 أحرف فأكثر)" className="w-full px-3.5 py-3 rounded-2xl bg-slate-100 dark:bg-obsidian-850 border border-white/10 text-sm" />
          <Button type="submit" loading={loading} size="lg" className="w-full">إنشاء الحساب</Button>
        </form>
        <p className="text-center text-xs text-slate-400">لديك حساب بالفعل؟ <Link to="/login" className="text-brand-400 font-bold">تسجيل الدخول</Link></p>
      </GlassCard>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState(''); const [sent, setSent] = useState(false); const { showToast } = useToast();
  return (
    <div className="max-w-md mx-auto py-8 animate-fade-in">
      <GlassCard className="space-y-5 p-7 border-brand-500/30">
        <NexmodBrandHeader title="استعادة كلمة المرور" subtitle="أدخل بريدك المسجل لإرسال رابط الاستعادة" />
        {sent ? <p className="text-sm text-emerald-400 text-center">تم إرسال رابط الاستعادة إن كان البريد مسجلاً.</p> : (
          <form onSubmit={async (e) => {
            e.preventDefault();
            if (isLiveMode && supabase) await supabase.auth.resetPasswordForEmail(email.trim());
            setSent(true); showToast('تم إرسال طلب استعادة كلمة المرور.', 'info');
          }} className="space-y-4">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="البريد الإلكتروني" className="w-full px-4 py-3 rounded-2xl bg-slate-100 dark:bg-obsidian-850 border border-white/10 text-sm" />
            <Button type="submit" className="w-full">إرسال الرابط</Button>
          </form>
        )}
      </GlassCard>
    </div>
  );
};
