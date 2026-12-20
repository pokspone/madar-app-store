import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_APPS, INITIAL_AUDIT_LOGS, INITIAL_BANNERS, INITIAL_CATEGORIES,
  INITIAL_DEVELOPERS, INITIAL_NOTIFICATIONS, INITIAL_REPORTS, INITIAL_REVIEWS, INITIAL_SETTINGS,
} from '@/data/seed';
import {
  AppItem, AppReport, AppReview, AppVersion, AuditLog, Category,
  DeveloperProfile, DownloadHistoryEntry, HomeBanner, NotificationItem, StoreSettings,
} from '@/types/domain';
import { useAuth } from './AuthContext';

interface StoreContextValue {
  apps: AppItem[];
  categories: Category[];
  developers: DeveloperProfile[];
  banners: HomeBanner[];
  reviews: AppReview[];
  reports: AppReport[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  settings: StoreSettings;
  favorites: string[];
  compareIds: string[];
  downloadHistory: DownloadHistoryEntry[];
  searchHistory: string[];
  toggleFavorite: (appId: string) => void;
  toggleCompare: (appId: string) => { added: boolean; error?: string };
  clearCompare: () => void;
  recordDownload: (appId: string) => void;
  addSearchQuery: (query: string) => void;
  clearSearchHistory: () => void;
  addReview: (appId: string, rating: number, comment: string) => void;
  deleteReview: (reviewId: string) => void;
  submitReport: (appId: string, reason: string, details: string) => void;
  resolveReport: (reportId: string, status: 'RESOLVED' | 'DISMISSED') => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  submitApp: (app: AppItem) => void;
  updateApp: (appId: string, updates: Partial<AppItem>, auditAction?: string) => void;
  releaseAppVersion: (appId: string, version: AppVersion) => void;
  deleteApp: (appId: string) => void;
  upsertCategory: (category: Category) => void;
  deleteCategory: (categoryId: string) => void;
  reorderCategory: (categoryId: string, direction: 'up' | 'down') => void;
  upsertBanner: (banner: HomeBanner) => void;
  deleteBanner: (bannerId: string) => void;
  applyAsDeveloper: (profile: Omit<DeveloperProfile, 'id' | 'verified' | 'status' | 'totalDownloads' | 'createdAt'>) => void;
  updateDeveloperStatus: (devId: string, status: DeveloperProfile['status']) => void;
  updateSettings: (updates: Partial<StoreSettings>) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function loadState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const [apps, setApps] = useState<AppItem[]>(() => loadState('madar_apps_v1', INITIAL_APPS));
  const [categories, setCategories] = useState<Category[]>(() => loadState('madar_cats_v1', INITIAL_CATEGORIES));
  const [developers, setDevelopers] = useState<DeveloperProfile[]>(() => loadState('madar_devs_v1', INITIAL_DEVELOPERS));
  const [banners, setBanners] = useState<HomeBanner[]>(() => loadState('madar_banners_v1', INITIAL_BANNERS));
  const [reviews, setReviews] = useState<AppReview[]>(() => loadState('madar_reviews_v1', INITIAL_REVIEWS));
  const [reports, setReports] = useState<AppReport[]>(() => loadState('madar_reports_v1', INITIAL_REPORTS));
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => loadState('madar_notifs_v1', INITIAL_NOTIFICATIONS));
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => loadState('madar_logs_v1', INITIAL_AUDIT_LOGS));
  const [settings, setSettings] = useState<StoreSettings>(() => loadState('madar_settings_v1', INITIAL_SETTINGS));
  const [favorites, setFavorites] = useState<string[]>(() => loadState('madar_favorites_v1', ['app-bayan-ai']));
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [downloadHistory, setDownloadHistory] = useState<DownloadHistoryEntry[]>(() =>
    loadState('madar_downloads_v1', [{ id: 'dl-1', appId: 'app-bayan-ai', versionName: '3.2.1', downloadedAt: '2026-12-01T10:00:00Z' }])
  );
  const [searchHistory, setSearchHistory] = useState<string[]>(() => loadState('madar_search_v1', ['بيان AI', 'القرآن', 'تصميم']));

  useEffect(() => localStorage.setItem('madar_apps_v1', JSON.stringify(apps)), [apps]);
  useEffect(() => localStorage.setItem('madar_cats_v1', JSON.stringify(categories)), [categories]);
  useEffect(() => localStorage.setItem('madar_devs_v1', JSON.stringify(developers)), [developers]);
  useEffect(() => localStorage.setItem('madar_banners_v1', JSON.stringify(banners)), [banners]);
  useEffect(() => localStorage.setItem('madar_reviews_v1', JSON.stringify(reviews)), [reviews]);
  useEffect(() => localStorage.setItem('madar_reports_v1', JSON.stringify(reports)), [reports]);
  useEffect(() => localStorage.setItem('madar_notifs_v1', JSON.stringify(notifications)), [notifications]);
  useEffect(() => localStorage.setItem('madar_logs_v1', JSON.stringify(auditLogs)), [auditLogs]);
  useEffect(() => localStorage.setItem('madar_settings_v1', JSON.stringify(settings)), [settings]);
  useEffect(() => localStorage.setItem('madar_favorites_v1', JSON.stringify(favorites)), [favorites]);
  useEffect(() => localStorage.setItem('madar_downloads_v1', JSON.stringify(downloadHistory)), [downloadHistory]);
  useEffect(() => localStorage.setItem('madar_search_v1', JSON.stringify(searchHistory)), [searchHistory]);

  const appendAudit = (action: string, targetType: AuditLog['targetType'], targetId: string, details: string) => {
    if (!currentUser) return;
    setAuditLogs((p) => [{ id: `log-${Date.now()}`, actorId: currentUser.id, actorName: currentUser.name, actorRole: currentUser.role, action, targetType, targetId, details, createdAt: new Date().toISOString() }, ...p]);
  };

  const pushNotification = (n: Omit<NotificationItem, 'id' | 'isRead' | 'createdAt'>) =>
    setNotifications((p) => [{ ...n, id: `not-${Date.now()}`, isRead: false, createdAt: new Date().toISOString() }, ...p]);

  const toggleFavorite = (appId: string) =>
    setFavorites((p) => (p.includes(appId) ? p.filter((i) => i !== appId) : [...p, appId]));

  const toggleCompare = (appId: string) => {
    if (compareIds.includes(appId)) { setCompareIds((p) => p.filter((i) => i !== appId)); return { added: false }; }
    if (compareIds.length >= 3) return { added: false, error: 'الحد الأقصى للمقارنة 3 تطبيقات.' };
    setCompareIds((p) => [...p, appId]);
    return { added: true };
  };

  const clearCompare = () => setCompareIds([]);

  const recordDownload = (appId: string) => {
    const app = apps.find((a) => a.id === appId);
    if (!app) return;
    setApps((p) => p.map((a) => (a.id === appId ? { ...a, downloadsCount: a.downloadsCount + 1 } : a)));
    setDownloadHistory((p) => [{ id: `dl-${Date.now()}`, appId, versionName: app.currentVersion.versionName, downloadedAt: new Date().toISOString() }, ...p]);
  };

  const addSearchQuery = (q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setSearchHistory((p) => [clean, ...p.filter((x) => x !== clean)].slice(0, 8));
  };

  const clearSearchHistory = () => setSearchHistory([]);

  const addReview = (appId: string, rating: number, comment: string) => {
    if (!currentUser) return;
    const rev: AppReview = { id: `rev-${Date.now()}`, appId, userId: currentUser.id, userName: currentUser.name, userAvatar: currentUser.avatarUrl, rating, comment, helpfulCount: 0, isFlagged: false, createdAt: new Date().toISOString() };
    const next = [rev, ...reviews];
    setReviews(next);
    const list = next.filter((r) => r.appId === appId);
    const avg = Number((list.reduce((s, r) => s + r.rating, 0) / list.length).toFixed(2));
    setApps((p) => p.map((a) => (a.id === appId ? { ...a, ratingAvg: avg, ratingCount: a.ratingCount + 1 } : a)));
  };

  const deleteReview = (id: string) => { setReviews((p) => p.filter((r) => r.id !== id)); appendAudit('DELETE_REVIEW', 'REVIEW', id, 'حذف مراجعة'); };

  const submitReport = (appId: string, reason: string, details: string) => {
    if (!currentUser) return;
    const app = apps.find((a) => a.id === appId);
    if (!app) return;
    setReports((p) => [{ id: `rep-${Date.now()}`, appId, appName: app.name, reporterId: currentUser.id, reason, details, status: 'OPEN', createdAt: new Date().toISOString() }, ...p]);
  };

  const resolveReport = (id: string, status: 'RESOLVED' | 'DISMISSED') => {
    setReports((p) => p.map((r) => (r.id === id ? { ...r, status } : r)));
    appendAudit('RESOLVE_REPORT', 'REVIEW', id, `تحديث البلاغ إلى ${status}`);
  };

  const markNotificationRead = (id: string) => setNotifications((p) => p.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  const markAllNotificationsRead = () => setNotifications((p) => p.map((n) => ({ ...n, isRead: true })));

  const submitApp = (app: AppItem) => {
    const status = settings.requireAppReviewBeforePublish ? 'PENDING_REVIEW' : app.status;
    setApps((p) => [{ ...app, status }, ...p]);
    pushNotification({ userId: 'ALL', type: 'ADMIN_NOTICE', title: 'طلب نشر تطبيق جديد', message: `تم إرسال "${app.name}" للمراجعة.` });
  };

  const updateApp = (appId: string, updates: Partial<AppItem>, auditAction?: string) => {
    const target = apps.find((a) => a.id === appId);
    setApps((p) => p.map((a) => (a.id === appId ? { ...a, ...updates, updatedAt: new Date().toISOString() } : a)));
    if (updates.status === 'PUBLISHED' && target?.status !== 'PUBLISHED') {
      pushNotification({ userId: 'ALL', type: 'APP_APPROVED', title: `تم نشر ${target?.name}`, message: 'متاح الآن للتحميل.', link: `/app/${target?.slug}` });
    }
    if (updates.status === 'REJECTED') {
      pushNotification({ userId: 'ALL', type: 'APP_REJECTED', title: `رفض تطبيق ${target?.name}`, message: updates.rejectionReason || 'يرجى المراجعة.' });
    }
    if (auditAction) appendAudit(auditAction, 'APP', appId, `تحديث ${target?.name || appId}`);
  };

  const releaseAppVersion = (appId: string, version: AppVersion) => {
    setApps((p) => p.map((a) => a.id !== appId ? a : { ...a, currentVersion: { ...version, isCurrent: true }, versions: [{ ...version, isCurrent: true }, ...a.versions.map((v) => ({ ...v, isCurrent: false }))], updatedAt: new Date().toISOString() }));
  };

  const deleteApp = (id: string) => { setApps((p) => p.filter((a) => a.id !== id)); appendAudit('DELETE_APP', 'APP', id, 'حذف تطبيق'); };
  const upsertCategory = (cat: Category) => {
    setCategories((p) => (p.some((c) => c.id === cat.id) ? p.map((c) => (c.id === cat.id ? cat : c)) : [...p, cat]));
    appendAudit('UPSERT_CATEGORY', 'CATEGORY', cat.id, cat.nameAr);
  };
  const deleteCategory = (id: string) => { setCategories((p) => p.filter((c) => c.id !== id)); appendAudit('DELETE_CATEGORY', 'CATEGORY', id, 'حذف تصنيف'); };
  const reorderCategory = (id: string, dir: 'up' | 'down') => {
    setCategories((p) => {
      const s = [...p].sort((a, b) => a.order - b.order);
      const i = s.findIndex((c) => c.id === id);
      const j = dir === 'up' ? i - 1 : i + 1;
      if (i < 0 || j < 0 || j >= s.length) return p;
      const tmp = s[i].order; s[i] = { ...s[i], order: s[j].order }; s[j] = { ...s[j], order: tmp };
      return s.sort((a, b) => a.order - b.order);
    });
  };

  const upsertBanner = (b: HomeBanner) => setBanners((p) => (p.some((x) => x.id === b.id) ? p.map((x) => (x.id === b.id ? b : x)) : [...p, b]));
  const deleteBanner = (id: string) => setBanners((p) => p.filter((b) => b.id !== id));
  const applyAsDeveloper = (profile: Omit<DeveloperProfile, 'id' | 'verified' | 'status' | 'totalDownloads' | 'createdAt'>) =>
    setDevelopers((p) => [{ ...profile, id: `dev-${Date.now()}`, verified: false, status: 'PENDING', totalDownloads: 0, createdAt: new Date().toISOString() }, ...p]);
  const updateDeveloperStatus = (id: string, status: DeveloperProfile['status']) => {
    setDevelopers((p) => p.map((d) => (d.id === id ? { ...d, status, verified: status === 'APPROVED' } : d)));
    appendAudit('UPDATE_DEVELOPER', 'DEVELOPER', id, `الحالة: ${status}`);
  };
  const updateSettings = (updates: Partial<StoreSettings>) => { setSettings((p) => ({ ...p, ...updates })); appendAudit('UPDATE_SETTINGS', 'SETTINGS', 'global', 'تحديث الإعدادات'); };

  return (
    <StoreContext.Provider value={{
      apps, categories, developers, banners, reviews, reports, notifications, auditLogs, settings,
      favorites, compareIds, downloadHistory, searchHistory, toggleFavorite, toggleCompare, clearCompare,
      recordDownload, addSearchQuery, clearSearchHistory, addReview, deleteReview, submitReport, resolveReport,
      markNotificationRead, markAllNotificationsRead, submitApp, updateApp, releaseAppVersion, deleteApp,
      upsertCategory, deleteCategory, reorderCategory, upsertBanner, deleteBanner, applyAsDeveloper, updateDeveloperStatus, updateSettings,
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
