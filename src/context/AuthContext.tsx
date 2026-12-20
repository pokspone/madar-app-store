import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_USERS } from '@/data/seed';
import { Role, User } from '@/types/domain';
import { sanitizeInput } from '@/security/rbac';

interface AuthContextValue {
  currentUser: User | null;
  users: User[];
  isAuthenticated: boolean;
  loginWithEmail: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  switchDemoRole: (role: Role) => void;
  registerAccount: (data: { name: string; username: string; email: string; password: string }) => Promise<{ ok: boolean; error?: string }>;
  updateProfile: (updates: Partial<Pick<User, 'name' | 'username' | 'avatarUrl' | 'privacySettings'>>) => void;
  logout: () => void;
  adminUpdateUser: (userId: string, updates: Partial<User>) => void;
  adminDeleteUser: (userId: string) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const STORAGE_USERS_KEY = 'madar_users_v1';
const STORAGE_SESSION_KEY = 'madar_active_user_id_v1';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => {
    const raw = localStorage.getItem(STORAGE_USERS_KEY);
    return raw ? (JSON.parse(raw) as User[]) : INITIAL_USERS;
  });
  const [activeUserId, setActiveUserId] = useState<string | null>(() => {
    return localStorage.getItem(STORAGE_SESSION_KEY) ?? 'usr-user-1';
  });

  useEffect(() => { localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users)); }, [users]);
  useEffect(() => {
    if (activeUserId) localStorage.setItem(STORAGE_SESSION_KEY, activeUserId);
    else localStorage.removeItem(STORAGE_SESSION_KEY);
  }, [activeUserId]);

  const currentUser = users.find((u) => u.id === activeUserId) ?? null;

  const loginWithEmail = async (email: string, password: string) => {
    if (!email.trim() || password.length < 6) return { ok: false, error: 'البريد أو كلمة المرور غير صالحة.' };
    const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) return { ok: false, error: 'لا يوجد حساب مسجل بهذا البريد.' };
    if (found.isBanned) return { ok: false, error: 'هذا الحساب محظور إدارياً.' };
    setActiveUserId(found.id);
    return { ok: true };
  };

  const switchDemoRole = (role: Role) => {
    const target = users.find((u) => u.role === role && !u.isBanned);
    if (target) setActiveUserId(target.id);
  };

  const registerAccount = async (data: { name: string; username: string; email: string; password: string }) => {
    const cleanEmail = sanitizeInput(data.email).toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) return { ok: false, error: 'البريد مستخدم بالفعل.' };
    if (data.password.length < 8) return { ok: false, error: 'كلمة المرور 8 أحرف على الأقل.' };
    const newUser: User = {
      id: `usr-${Date.now()}`, name: sanitizeInput(data.name), username: sanitizeInput(data.username), email: cleanEmail,
      avatarUrl: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(data.username)}`,
      role: 'USER', isBanned: false,
      privacySettings: { showDownloadsPublicly: true, allowPersonalizedRecommendations: true, receiveEmailUpdates: true },
      createdAt: new Date().toISOString(),
    };
    setUsers((prev) => [newUser, ...prev]);
    setActiveUserId(newUser.id);
    return { ok: true };
  };

  const updateProfile = (updates: Partial<Pick<User, 'name' | 'username' | 'avatarUrl' | 'privacySettings'>>) => {
    if (!currentUser) return;
    setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? { ...u, ...updates } : u)));
  };

  const logout = () => setActiveUserId(null);
  const adminUpdateUser = (userId: string, updates: Partial<User>) =>
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, ...updates } : u)));
  const adminDeleteUser = (userId: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    if (activeUserId === userId) setActiveUserId(null);
  };

  return (
    <AuthContext.Provider value={{ currentUser, users, isAuthenticated: Boolean(currentUser), loginWithEmail, switchDemoRole, registerAccount, updateProfile, logout, adminUpdateUser, adminDeleteUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
