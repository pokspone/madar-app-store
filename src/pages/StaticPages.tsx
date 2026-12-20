import React, { useState } from 'react';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/context/ToastContext';

export const AboutPage: React.FC = () => (
  <GlassCard className="space-y-4 max-w-3xl mx-auto"><h1 className="text-3xl font-extrabold">عن NEXMOD STORE</h1><p className="text-sm leading-7 text-slate-400">منصة مَدَار متجر تطبيقات مستقل يركز على تجربة عربية وعالمية فاخرة ومراجعة أمنية صارمة.</p></GlassCard>
);
export const PrivacyPolicyPage: React.FC = () => (
  <GlassCard className="space-y-4 max-w-3xl mx-auto"><h1 className="text-3xl font-extrabold">سياسة الخصوصية</h1><p className="text-sm leading-7 text-slate-400">نلتزم بحماية بيانات المستخدمين والتحكم الكامل في الخصوصية من الملف الشخصي.</p></GlassCard>
);
export const TermsPage: React.FC = () => (
  <GlassCard className="space-y-4 max-w-3xl mx-auto"><h1 className="text-3xl font-extrabold">شروط الاستخدام</h1><p className="text-sm leading-7 text-slate-400">يُمنع رفع أي حزم APK أو AAB ضارة أو مخالفة لحقوق الملكية.</p></GlassCard>
);
export const FaqPage: React.FC = () => (
  <GlassCard className="space-y-4 max-w-3xl mx-auto">
    <h1 className="text-3xl font-extrabold">الأسئلة الشائعة</h1>
    <div className="p-4 rounded-2xl bg-white/5"><h3 className="font-bold">كيف أنشر تطبيقي؟</h3><p className="text-sm text-slate-400">من بوابة المطورين، وسيراجعه الفريق الإداري قبل النشر.</p></div>
  </GlassCard>
);
export const SupportContactPage: React.FC = () => {
  const [msg, setMsg] = useState(''); const [email, setEmail] = useState(''); const { showToast } = useToast();
  return (
    <GlassCard className="space-y-4 max-w-xl mx-auto">
      <h1 className="text-2xl font-extrabold">التواصل والدعم الفني</h1>
      <form onSubmit={(e) => { e.preventDefault(); setMsg(''); setEmail(''); showToast('تم استلام رسالتك.', 'success'); }} className="space-y-4">
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="بريدك الإلكتروني" className="w-full rounded-xl p-3 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
        <textarea required rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="رسالتك..." className="w-full rounded-xl p-3 text-sm bg-slate-100 dark:bg-obsidian-850 border border-white/10" />
        <Button type="submit" className="w-full">إرسال</Button>
      </form>
    </GlassCard>
  );
};
