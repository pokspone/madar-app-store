export function safeGetJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    try { localStorage.removeItem(key); } catch {}
    return fallback;
  }
}

export function safeSetJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // تجاهل امتلاء المساحة في WebView بدون كسر التطبيق
  }
}

export function safeGetString(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}

export function safeSetString(key: string, value: string): void {
  try { localStorage.setItem(key, value); } catch {}
}

export function safeRemove(key: string): void {
  try { localStorage.removeItem(key); } catch {}
}
