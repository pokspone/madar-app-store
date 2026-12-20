import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('user@madar.app');
  const [password, setPassword] = useState('12345678');
  const [loading, setLoading] = useState(false);
  const { loginWithEmail } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    const res = await loginWithEmail(email, password); setLoading(false);
    if (!res.ok) showToast(res.error || 'فشل الدخول', 'error');
    else { showToast('مرحباً بعودتك!', 'success'); navigate('/'); }
  };

  return (
    <div className="max-w-md mx-auto py-10 animate-fade-in">
      <GlassCard className="space-y-6 p-7">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-extrabold">تسجيل الدخول</h1>
          <p className="text-xs text-slate-400">حسابات تجربة: user@madar.app | dev@nabd.io | admin@madar.app</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative"><Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full pr-10 pl-3 py-2.5 rounded-2xl bg-slate-100 dark:bg-obsidian-850 border border-white/10 text-sm" />
          </div>
          <div className="relative"><Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full pr-10 pl-3 py-2.5 rounded-2xl bg-slate-100 dark:bg-obsidian-850 border border-white/10 text-sm" />
          </div>
          <div className="flex justify-end"><Link to="/forgot-password" className="text-xs text-brand-500 hover:underline">نسيت كلمة المرور؟</Link></div>
          <Button type="submit" loading={loading} className="w-full">دخول</Button>
        </form>
        <p className="text-center text-xs text-slate-400">جديد هنا؟ <Link to="/register" className="text-brand-500 font-bold">إنشاء حساب</Link></p>
      </GlassCard>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const [name, setName] = useState(''); const [username, setUsername] = useState('');
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const { registerAccount } = useAuth(); const { settings } = useStore(); const { showToast } = useToast(); const navigate = useNavigate();

  if (!settings.allowPublicRegistration) return <GlassCard className="max-w-md mx-auto my-12 text-center"><h1 className="text-xl font-bold">التسجيل متوقف مؤقتاً</h1></GlassCard>;

  return (
    <div className="max-w-md mx-auto py-10 animate-fade-in">
      <GlassCard className="space-y-5 p-7">
        <h1 className="text-2xl font-extrabold text-center">إنشاء حساب جديد</h1>
        <form onSubmit={async (e) => {
          e.preventDefault();
          const res = await registerAccount({ name, username, email, password });
          if (!res.ok) showToast(res.error || 'خطأ', 'error');
          else { showToast('تم إنشاء حسابك!', 'success'); navigate('/profile'); }
        }} className="space-y-3.5">
          <div className="relative"><UserIcon className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="الاسم الكامل" className="w-full pr-10 pl-3 py-2.5 rounded-2xl bg-slate-100 dark:bg-obsidian-850 border border-white/10 text-sm" />
          </div>
          <input required value={username} onChange={(e) => setUsername(e.target.value)} placeholder="اسم المستخدم" className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-obsidian-850 border border-white/10 text-sm" />
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="البريد الإلكتروني" className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-obsidian-850 border border-white/10 text-sm" />
          <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="كلمة المرور (8 أحرف فأكثر)" className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-obsidian-850 border border-white/10 text-sm" />
          <Button type="submit" className="w-full">إنشاء الحساب</Button>
        </form>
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
        {sent ? <p className="text-sm text-emerald-500 text-center">تم تجهيز الطلب (يتطلب ربط SMTP في السيرفر).</p> : (
          <form onSubmit={(e) => { e.preventDefault(); setSent(true); showToast('تم تسجيل طلب الاستعادة.', 'info'); }} className="space-y-4">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="أدخل بريدك الإلكتروني" className="w-full px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-obsidian-850 border border-white/10 text-sm" />
            <Button type="submit" className="w-full">إرسال رابط الاستعادة</Button>
          </form>
        )}
      </GlassCard>
    </div>
  );
};
