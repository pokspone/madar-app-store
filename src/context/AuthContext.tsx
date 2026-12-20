import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_USERS } from '@/data/seed';
import { Role, User } from '@/types/domain';
import { sanitizeInput } from '@/security/rbac';
import { isLiveMode, supabase } from '@/services/supabase';
import { httpRequest } from '@/services/httpClient';
import { safeGetJson, safeGetString, safeRemove, safeSetJson, safeSetString } from '@/utils/storageSafe';

interface AuthContextValue {
  currentUser: User | null;
  authLoading: boolean;
  accessToken: string | null;
  users: User[];
  isAuthenticated: boolean;
  loginWithEmail: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  switchDemoRole: (role: Role) => void;
  registerAccount: (data: { name: string; username: string; email: string; password: string }) => Promise<{ ok: boolean; error?: string }>;
  updateProfile: (updates: Partial<Pick<User, 'name' | 'username' | 'avatarUrl' | 'privacySettings'>>) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  adminUpdateUser: (userId: string, updates: Partial<User>) => void;
  adminDeleteUser: (userId: string) => void;
  setUsersFromServer: (list: User[]) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const STORAGE_USERS_KEY = 'madar_users_v1';
const STORAGE_SESSION_KEY = 'madar_active_user_id_v1';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => (isLiveMode ? [] : safeGetJson(STORAGE_USERS_KEY, INITIAL_USERS)));
  const [activeUserId, setActiveUserId] = useState<string | null>(() => (isLiveMode ? null : (safeGetString(STORAGE_SESSION_KEY) ?? 'usr-user-1')));
  const [liveUser, setLiveUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isLiveMode);

  useEffect(() => {
    if (!isLiveMode || !supabase) { setAuthLoading(false); return; }
    const client = supabase;

    const loadProfile = async (uid: string, email: string) => {
      const { data } = await client.from('users').select('*').eq('id', uid).maybeSingle();
      if (data) {
        setLiveUser({
          id: data.id, name: data.name, username: data.username, email: data.email || email,
          avatarUrl: data.avatar_url || `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(data.username || 'Nexmod')}`,
          role: data.role, isBanned: data.is_banned,
          privacySettings: data.privacy_settings || { showDownloadsPublicly: true, allowPersonalizedRecommendations: true, receiveEmailUpdates: true },
          createdAt: data.created_at,
        });
      } else {
        setLiveUser({
          id: uid, name: email.split('@')[0] || 'User', username: email.split('@')[0] || 'user', email,
          avatarUrl: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(uid)}`,
          role: 'USER', isBanned: false,
          privacySettings: { showDownloadsPublicly: true, allowPersonalizedRecommendations: true, receiveEmailUpdates: true },
          createdAt: new Date().toISOString(),
        });
      }
    };

    client.auth.getSession().then(async ({ data }) => {
      try {
        const sess = data.session;
        setAccessToken(sess?.access_token ?? null);
        if (sess?.user) await loadProfile(sess.user.id, sess.user.email || '');
      } finally {
        setAuthLoading(false);
      }
    }).catch(() => setAuthLoading(false));

    const { data: sub } = client.auth.onAuthStateChange(async (_event, sess) => {
      setAccessToken(sess?.access_token ?? null);
      if (sess?.user) await loadProfile(sess.user.id, sess.user.email || '');
      else setLiveUser(null);
      setAuthLoading(false);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => { if (!isLiveMode) safeSetJson(STORAGE_USERS_KEY, users); }, [users]);
  useEffect(() => {
    if (isLiveMode) return;
    if (activeUserId) safeSetString(STORAGE_SESSION_KEY, activeUserId);
    else safeRemove(STORAGE_SESSION_KEY);
  }, [activeUserId]);

  const currentUser = isLiveMode ? liveUser : (users.find((u) => u.id === activeUserId) ?? null);

  const loginWithEmail = async (email: string, password: string) => {
    if (isLiveMode && supabase) {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    }
    if (!email.trim() || password.length < 6) return { ok: false, error: 'البريد أو كلمة المرور غير صالحة.' };
    const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) return { ok: false, error: 'لا يوجد حساب مسجل بهذا البريد.' };
    if (found.isBanned) return { ok: false, error: 'هذا الحساب محظور إدارياً.' };
    setActiveUserId(found.id);
    return { ok: true };
  };

  const switchDemoRole = (role: Role) => {
    if (isLiveMode) return;
    const target = users.find((u) => u.role === role && !u.isBanned);
    if (target) setActiveUserId(target.id);
  };

  const registerAccount = async (data: { name: string; username: string; email: string; password: string }) => {
    const cleanEmail = sanitizeInput(data.email).toLowerCase();
    if (data.password.length < 8) return { ok: false, error: 'كلمة المرور 8 أحرف على الأقل.' };
    if (isLiveMode && supabase) {
      const { data: signUpData, error } = await supabase.auth.signUp({
        email: cleanEmail, password: data.password,
        options: { data: { name: sanitizeInput(data.name), username: sanitizeInput(data.username) } },
      });
      if (error) return { ok: false, error: error.message };
      if (!signUpData.session) return { ok: false, error: 'تم التسجيل! فعّل حسابك من البريد أو عطّل تأكيد الإيميل في Supabase.' };
      return { ok: true };
    }
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) return { ok: false, error: 'البريد مستخدم بالفعل.' };
    const newUser: User = {
      id: `usr-${Date.now()}`, name: sanitizeInput(data.name), username: sanitizeInput(data.username), email: cleanEmail,
      avatarUrl: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(data.username)}`, role: 'USER', isBanned: false,
      privacySettings: { showDownloadsPublicly: true, allowPersonalizedRecommendations: true, receiveEmailUpdates: true },
      createdAt: new Date().toISOString(),
    };
    setUsers((prev) => [newUser, ...prev]);
    setActiveUserId(newUser.id);
    return { ok: true };
  };

  const updateProfile = async (updates: Partial<Pick<User, 'name' | 'username' | 'avatarUrl' | 'privacySettings'>>) => {
    if (!currentUser) return { ok: false, error: 'غير مسجل دخول' };
    try {
      if (isLiveMode && accessToken) {
        const updated = await httpRequest<any>('/api/user/profile', { method: 'PATCH', token: accessToken, body: JSON.stringify(updates) });
        setLiveUser((prev) => (prev ? {
          ...prev, name: updated.name ?? prev.name, username: updated.username ?? prev.username,
          avatarUrl: updated.avatar_url ?? prev.avatarUrl, privacySettings: updated.privacy_settings ?? prev.privacySettings,
        } : prev));
        return { ok: true };
      }
      setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? { ...u, ...updates } : u)));
      return { ok: true };
    } catch (err: any) { return { ok: false, error: err?.message || 'تعذر حفظ التعديلات.' }; }
  };

  const logout = async () => {
    safeRemove('madar_favorites_v1'); safeRemove('madar_follows_v1'); safeRemove('madar_downloads_v1');
    if (isLiveMode && supabase) { await supabase.auth.signOut(); setLiveUser(null); setAccessToken(null); return; }
    setActiveUserId(null);
  };

  const adminUpdateUser = async (userId: string, updates: Partial<User>) => {
    if (isLiveMode && accessToken) {
      await httpRequest(`/api/admin/users/${userId}`, {
        method: 'PATCH', token: accessToken,
        body: JSON.stringify({ ...(updates.role ? { role: updates.role } : {}), ...(updates.isBanned !== undefined ? { is_banned: updates.isBanned } : {}) }),
      });
    }
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, ...updates } : u)));
  };

  const adminDeleteUser = (userId: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    if (activeUserId === userId) setActiveUserId(null);
  };

  return (
    <AuthContext.Provider value={{
      currentUser, authLoading, accessToken, users, isAuthenticated: Boolean(currentUser),
      loginWithEmail, switchDemoRole, registerAccount, updateProfile, logout,
      adminUpdateUser, adminDeleteUser, setUsersFromServer: setUsers,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
