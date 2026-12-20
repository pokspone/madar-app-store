import React from 'react';
import { RefreshCw } from 'lucide-react';

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 text-center bg-obsidian-950 text-white">
          <div className="glass-panel rounded-3xl p-8 max-w-sm space-y-4">
            <h2 className="text-xl font-extrabold">حدث خطأ غير متوقع</h2>
            <p className="text-xs text-slate-400">اضغط لإعادة تشغيل NEXMOD STORE.</p>
            <button onClick={() => window.location.reload()} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-brand-600 text-white font-bold text-sm">
              <RefreshCw className="w-4 h-4" /> إعادة التشغيل
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
