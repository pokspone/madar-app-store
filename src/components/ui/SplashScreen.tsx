import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const SPLASH_KEY = 'nexmod_splash_seen';
const DURATION_MS = 5000;

export const SplashScreen: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { authLoading } = useAuth();
  const [done, setDone] = useState(() => Boolean(sessionStorage.getItem(SPLASH_KEY)));
  const [fading, setFading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logoErr, setLogoErr] = useState(false);

  useEffect(() => {
    if (done) return;
    const start = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / DURATION_MS) * 100));
      setProgress(pct);
      if (pct >= 100 && !authLoading) {
        clearInterval(timer);
        setFading(true);
        setTimeout(() => {
          sessionStorage.setItem(SPLASH_KEY, '1');
          setDone(true);
        }, 450);
      }
    }, 50);
    return () => clearInterval(timer);
  }, [done, authLoading]);

  const statusText =
    progress < 30 ? 'جاري تهيئة محرك NEXMOD...'
    : progress < 65 ? 'تحميل قائمة الألعاب والتطبيقات المعدلة...'
    : progress < 95 ? 'فحص التحديثات وأمان الحزم...'
    : 'مرحباً بك في عالمك!';

  const skipSplash = () => {
    if (authLoading) return;
    setFading(true);
    setTimeout(() => {
      sessionStorage.setItem(SPLASH_KEY, '1');
      setDone(true);
    }, 300);
  };

  return (
    <>
      {!done && (
        <div className={`fixed inset-0 z-[100] bg-obsidian-950 text-white flex flex-col items-center justify-between p-8 overflow-hidden transition-opacity duration-500 ${fading ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
          {/* هالات إضاءة نيون خلفية */}
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-brand-600/30 blur-[100px] animate-pulse" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-fuchsia-600/25 blur-[100px] animate-pulse" />

          <div className="w-full flex justify-end relative z-10">
            {progress >= 30 && !authLoading && (
              <button onClick={skipSplash} className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold text-slate-300 transition-colors">
                تخطي
              </button>
            )}
          </div>

          <div className="relative z-10 flex flex-col items-center text-center gap-6 my-auto">
            <div className="relative flex items-center justify-center">
              <div className="absolute -inset-2 rounded-[2.2rem] bg-gradient-to-tr from-brand-500 via-fuchsia-500 to-emerald-400 opacity-75 blur-md animate-pulse" />
              <div className="relative p-1 rounded-[2rem] bg-gradient-to-tr from-brand-500 via-fuchsia-500 to-amber-400 shadow-glow">
                {!logoErr ? (
                  <img src="/nexmod-logo.png" alt="NEXMOD STORE" onError={() => setLogoErr(true)}
                    className="w-36 h-36 sm:w-44 sm:h-44 rounded-[1.8rem] object-cover bg-obsidian-900" />
                ) : (
                  <div className="w-36 h-36 rounded-[1.8rem] bg-obsidian-900 flex items-center justify-center">
                    <Sparkles className="w-16 h-16 text-brand-400" />
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-widest bg-gradient-to-r from-white via-brand-400 to-fuchsia-400 bg-clip-text text-transparent">
                NEXMOD STORE
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 font-semibold tracking-wide">
                Your Apps. Your Games. <span className="text-brand-400 font-bold">Your World.</span>
              </p>
            </div>
          </div>

          <div className="relative z-10 w-full max-w-xs space-y-2.5 text-center">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
              <span>{statusText}</span>
              <span className="text-brand-400">{progress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden p-0.5">
              <div className="h-full rounded-full bg-gradient-to-l from-brand-500 via-fuchsia-500 to-emerald-400 transition-all duration-75 shadow-glow"
                style={{ width: `${progress}%` }} />
            </div>
            <p className="text-[10px] text-slate-500 tracking-wider">MOD APK &amp; MOD GAMES PLATFORM</p>
          </div>
        </div>
      )}
      {children}
    </>
  );
};
