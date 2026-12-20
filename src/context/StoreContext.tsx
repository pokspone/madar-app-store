import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_APPS, INITIAL_AUDIT_LOGS, INITIAL_BANNERS, INITIAL_CATEGORIES,
  INITIAL_DEVELOPERS, INITIAL_NOTIFICATIONS, INITIAL_REPORTS, INITIAL_REVIEWS, INITIAL_SETTINGS,
} from '@/data/seed';
import {
  AppItem, AppReport, AppReview, AppVersion, AuditLog, Category,
  DeveloperProfile, DownloadHistoryEntry, HomeBanner, NotificationItem, StoreSettings, User,
} from '@/types/domain';
import { useAuth } from './AuthContext';
import { isLiveMode } from '@/services/supabase';
import { httpRequest } from '@/services/httpClient';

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
  loadingStore: boolean;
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
  submitApp: (app: AppItem) => Promise<void>;
  updateApp: (appId: string, updates: Partial<AppItem>, auditAction?: string) => void;
  releaseAppVersion: (appId: string, version: AppVersion) => Promise<void>;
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

function mapVersion(v: any): AppVersion {
  return {
    id: v.id, appId: v.app_id, versionName: v.version_name, versionCode: Number(v.version_code || 100),
    format: v.format || 'APK', sizeBytes: Number(v.size_bytes || 0), sizeLabel: v.size_label || '0 MB',
    minOsVersion: v.min_os_version || 'Android 9+', changelog: v.changelog || '',
    downloadUrl: v.mirror_url || v.object_key || '#', objectKey: v.object_key, mirrorUrl: v.mirror_url,
    sha256Checksum: v.sha256_checksum || 'verified', releaseDate: String(v.release_date || '').slice(0, 10),
    isCurrent: Boolean(v.is_current),
  };
}

function mapApp(a: any, versions: any[]): AppItem {
  const appVers = versions.filter((v) => v.app_id === a.id).map(mapVersion);
  const current = appVers.find((v) => v.isCurrent) || appVers[0] || {
    id: `ver-${a.id}`, appId: a.id, versionName: '1.0.0', versionCode: 100, format: 'APK' as const,
    sizeBytes: 0, sizeLabel: 'N/A', minOsVersion: 'Android 9+', changelog: '', downloadUrl: '#',
    sha256Checksum: 'pending', releaseDate: String(a.updated_at || '').slice(0, 10), isCurrent: true,
  };
  return {
    id: a.id, slug: a.slug, packageName: a.package_name, name: a.name,
    shortDescription: a.short_description, fullDescription: a.full_description,
    iconUrl: a.icon_url, coverUrl: a.cover_url || a.icon_url,
    screenshots: Array.isArray(a.screenshots) ? a.screenshots : [],
    previewVideoUrl: a.preview_video_url, categoryId: a.category_id,
    developerId: a.developer_id, developerName: a.developer_name, status: a.status,
    rejectionReason: a.rejection_reason, isMod: Boolean(a.is_mod),
    modFeatures: Array.isArray(a.mod_features) ? a.mod_features : [],
    abiArch: a.abi_arch || 'Universal (arm64-v8a)',
    isFeatured: Boolean(a.is_featured), isEditorsChoice: Boolean(a.is_editors_choice),
    isTrending: Boolean(a.is_trending), isDownloadDisabled: Boolean(a.is_download_disabled),
    sortOrder: Number(a.sort_order ?? 50), ratingAvg: Number(a.rating_avg || 0),
    ratingCount: Number(a.rating_count || 0), downloadsCount: Number(a.downloads_count || 0),
    ageRating: a.age_rating || '4+',
    requirements: Array.isArray(a.requirements) ? a.requirements : ['Android 9.0+'],
    tags: Array.isArray(a.tags) ? a.tags : [],
    currentVersion: current, versions: appVers,
    createdAt: a.created_at, updatedAt: a.updated_at,
  };
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, accessToken, setUsersFromServer } = useAuth();
  const [loadingStore, setLoadingStore] = useState<boolean>(isLiveMode);

  const [apps, setApps] = useState<AppItem[]>(() => (isLiveMode ? [] : loadState('madar_apps_v1', INITIAL_APPS)));
  const [categories, setCategories] = useState<Category[]>(() => (isLiveMode ? [] : loadState('madar_cats_v1', INITIAL_CATEGORIES)));
  const [developers, setDevelopers] = useState<DeveloperProfile[]>(() => (isLiveMode ? [] : loadState('madar_devs_v1', INITIAL_DEVELOPERS)));
  const [banners, setBanners] = useState<HomeBanner[]>(() => (isLiveMode ? [] : loadState('madar_banners_v1', INITIAL_BANNERS)));
  const [reviews, setReviews] = useState<AppReview[]>(() => (isLiveMode ? [] : loadState('madar_reviews_v1', INITIAL_REVIEWS)));
  const [reports, setReports] = useState<AppReport[]>(() => (isLiveMode ? [] : loadState('madar_reports_v1', INITIAL_REPORTS)));
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => loadState('madar_notifs_v1', INITIAL_NOTIFICATIONS));
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => (isLiveMode ? [] : loadState('madar_logs_v1', INITIAL_AUDIT_LOGS)));
  const [settings, setSettings] = useState<StoreSettings>(() => loadState('madar_settings_v1', INITIAL_SETTINGS));
  const [favorites, setFavorites] = useState<string[]>(() => loadState('madar_favorites_v1', []));
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [downloadHistory, setDownloadHistory] = useState<DownloadHistoryEntry[]>(() => loadState('madar_downloads_v1', []));
  const [searchHistory, setSearchHistory] = useState<string[]>(() => loadState('madar_search_v1', ['ألعاب', 'ذكاء اصطناعي']));

  const fetchLiveBootstrap = useCallback(async () => {
    if (!isLiveMode) return;
    setLoadingStore(true);
    try {
      const res = await httpRequest<any>('/api/store/bootstrap');
      const vers = res.versions || [];
      setApps((res.apps || []).map((a: any) => mapApp(a, vers)));
      setCategories((res.categories || []).map((c: any) => ({
        id: c.id, slug: c.slug, nameAr: c.name_ar, nameEn: c.name_en,
        iconName: c.icon_name || 'Tag', color: c.color, order: c.sort_order, isActive: c.is_active,
      })));
      setBanners((res.banners || []).map((b: any) => ({
        id: b.id, title: b.title, subtitle: b.subtitle || '', ctaLabel: b.cta_label || 'استكشف',
        targetPath: b.target_path || '/explore', imageUrl: b.image_url, accentColor: b.accent_color || '#6366f1',
        isActive: b.is_active, order: b.sort_order,
      })));
      setReviews((res.reviews || []).map((r: any) => ({
        id: r.id, appId: r.app_id, userId: r.user_id,
        userName: r.users?.name || 'مستخدم', userAvatar: r.users?.avatar_url || 'https://api.dicebear.com/9.x/avataaars/svg?seed=User',
        rating: r.rating, comment: r.comment, helpfulCount: 0, isFlagged: r.is_flagged, createdAt: r.created_at,
      })));
      if (res.settings) {
        setSettings((p) => ({
          ...p,
          storeName: res.settings.store_name, tagline: res.settings.tagline,
          allowPublicRegistration: res.settings.allow_public_registration,
          requireAppReviewBeforePublish: res.settings.require_app_review_before_publish,
          maxUploadSizeMb: res.settings.max_upload_size_mb,
          maintenanceMode: res.settings.maintenance_mode,
          maintenanceMessage: res.settings.maintenance_message,
        }));
      }
    } finally { setLoadingStore(false); }
  }, []);

  useEffect(() => { fetchLiveBootstrap(); }, [fetchLiveBootstrap]);

  useEffect(() => {
    if (!isLiveMode || !accessToken || !currentUser) return;
    if (['OWNER', 'ADMIN', 'MODERATOR'].includes(currentUser.role)) {
      httpRequest<any>('/api/admin/overview', { token: accessToken }).then((data) => {
        setApps((data.apps || []).map((a: any) => mapApp(a, [])));
        setUsersFromServer((data.users || []).map((u: any): User => ({
          id: u.id, name: u.name, username: u.username, email: u.email,
          avatarUrl: u.avatar_url || '', role: u.role, isBanned: u.is_banned,
          privacySettings: u.privacy_settings, createdAt: u.created_at,
        })));
        setDevelopers((data.developers || []).map((d: any): DeveloperProfile => ({
          id: d.id, userId: d.user_id, studioName: d.studio_name, website: d.website,
          supportEmail: d.support_email, bio: d.bio || '', verified: d.verified,
          status: d.status, totalDownloads: Number(d.total_downloads || 0), createdAt: d.created_at,
        })));
        setReports((data.reports || []).map((r: any): AppReport => ({
          id: r.id, appId: r.app_id, appName: r.apps?.name || r.app_id,
          reporterId: r.reporter_id, reason: r.reason, details: r.details,
          status: r.status, createdAt: r.created_at,
        })));
        setAuditLogs((data.auditLogs || []).map((l: any): AuditLog => ({
          id: l.id, actorId: l.actor_id, actorName: l.actor_name, actorRole: l.actor_role,
          action: l.action, targetType: l.target_type, targetId: l.target_id, details: l.details, createdAt: l.created_at,
        })));
      }).catch(() => {});
    } else if (currentUser.role === 'DEVELOPER') {
      httpRequest<any>('/api/developer/my-apps', { token: accessToken }).then((data) => {
        if (data.developer) {
          const d = data.developer;
          setDevelopers([{ id: d.id, userId: d.user_id, studioName: d.studio_name, website: d.website, supportEmail: d.support_email, bio: d.bio || '', verified: d.verified, status: d.status, totalDownloads: Number(d.total_downloads || 0), createdAt: d.created_at }]);
        }
        const devApps = (data.apps || []).map((a: any) => mapApp(a, []));
        setApps((prev) => [...devApps, ...prev.filter((p) => !devApps.some((da: AppItem) => da.id === p.id))]);
      }).catch(() => {});
    }
  }, [accessToken, currentUser, setUsersFromServer]);

  useEffect(() => {
    if (isLiveMode) return;
    localStorage.setItem('madar_apps_v1', JSON.stringify(apps));
    localStorage.setItem('madar_cats_v1', JSON.stringify(categories));
    localStorage.setItem('madar_devs_v1', JSON.stringify(developers));
    localStorage.setItem('madar_banners_v1', JSON.stringify(banners));
    localStorage.setItem('madar_reviews_v1', JSON.stringify(reviews));
    localStorage.setItem('madar_reports_v1', JSON.stringify(reports));
    localStorage.setItem('madar_logs_v1', JSON.stringify(auditLogs));
    localStorage.setItem('madar_settings_v1', JSON.stringify(settings));
  }, [apps, categories, developers, banners, reviews, reports, auditLogs, settings]);

  useEffect(() => localStorage.setItem('madar_favorites_v1', JSON.stringify(favorites)), [favorites]);
  useEffect(() => localStorage.setItem('madar_downloads_v1', JSON.stringify(downloadHistory)), [downloadHistory]);
  useEffect(() => localStorage.setItem('madar_search_v1', JSON.stringify(searchHistory)), [searchHistory]);
  useEffect(() => localStorage.setItem('madar_notifs_v1', JSON.stringify(notifications)), [notifications]);

  const appendAudit = (action: string, targetType: AuditLog['targetType'], targetId: string, details: string) => {
    if (!currentUser) return;
    setAuditLogs((p) => [{ id: `log-${Date.now()}`, actorId: currentUser.id, actorName: currentUser.name, actorRole: currentUser.role, action, targetType, targetId, details, createdAt: new Date().toISOString() }, ...p]);
  };

  const toggleFavorite = (id: string) => setFavorites((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const toggleCompare = (id: string) => {
    if (compareIds.includes(id)) { setCompareIds((p) => p.filter((x) => x !== id)); return { added: false }; }
    if (compareIds.length >= 3) return { added: false, error: 'الحد الأقصى للمقارنة 3 تطبيقات.' };
    setCompareIds((p) => [...p, id]); return { added: true };
  };
  const clearCompare = () => setCompareIds([]);

  const recordDownload = (appId: string) => {
    const app = apps.find((a) => a.id === appId);
    if (!app) return;
    setApps((p) => p.map((a) => (a.id === appId ? { ...a, downloadsCount: a.downloadsCount + 1 } : a)));
    setDownloadHistory((p) => [{ id: `dl-${Date.now()}`, appId, versionName: app.currentVersion.versionName, downloadedAt: new Date().toISOString() }, ...p]);
    if (isLiveMode) {
      httpRequest<{ downloadUrl: string }>(`/api/apps/${appId}/download`, {
        method: 'POST', body: JSON.stringify({ versionId: app.currentVersion.id }),
      }).then((res) => { if (res.downloadUrl && res.downloadUrl !== '#') window.open(res.downloadUrl, '_blank'); }).catch(() => {});
    }
  };

  const addSearchQuery = (q: string) => { const c = q.trim(); if (c) setSearchHistory((p) => [c, ...p.filter((x) => x !== c)].slice(0, 8)); };
  const clearSearchHistory = () => setSearchHistory([]);

  const addReview = async (appId: string, rating: number, comment: string) => {
    if (!currentUser) return;
    if (isLiveMode && accessToken) {
      await httpRequest(`/api/apps/${appId}/reviews`, { method: 'POST', token: accessToken, body: JSON.stringify({ rating, comment }) });
    }
    const rev: AppReview = { id: `rev-${Date.now()}`, appId, userId: currentUser.id, userName: currentUser.name, userAvatar: currentUser.avatarUrl, rating, comment, helpfulCount: 0, isFlagged: false, createdAt: new Date().toISOString() };
    setReviews((p) => [rev, ...p]);
  };

  const deleteReview = async (id: string) => {
    if (isLiveMode && accessToken) await httpRequest(`/api/admin/reviews/${id}`, { method: 'DELETE', token: accessToken });
    setReviews((p) => p.filter((r) => r.id !== id));
    appendAudit('DELETE_REVIEW', 'REVIEW', id, 'حذف مراجعة');
  };

  const submitReport = async (appId: string, reason: string, details: string) => {
    if (!currentUser) return;
    if (isLiveMode && accessToken) await httpRequest(`/api/apps/${appId}/reports`, { method: 'POST', token: accessToken, body: JSON.stringify({ reason, details }) });
    const app = apps.find((a) => a.id === appId);
    if (app) setReports((p) => [{ id: `rep-${Date.now()}`, appId, appName: app.name, reporterId: currentUser.id, reason, details, status: 'OPEN', createdAt: new Date().toISOString() }, ...p]);
  };

  const resolveReport = async (id: string, status: 'RESOLVED' | 'DISMISSED') => {
    if (isLiveMode && accessToken) await httpRequest(`/api/admin/reports/${id}`, { method: 'PATCH', token: accessToken, body: JSON.stringify({ status }) });
    setReports((p) => p.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  const markNotificationRead = (id: string) => setNotifications((p) => p.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  const markAllNotificationsRead = () => setNotifications((p) => p.map((n) => ({ ...n, isRead: true })));

  const submitApp = async (app: AppItem) => {
    if (isLiveMode && accessToken) {
      const created = await httpRequest<any>('/api/developer/apps', {
        method: 'POST', token: accessToken,
        body: JSON.stringify({
          name: app.name, packageName: app.packageName, shortDescription: app.shortDescription, fullDescription: app.fullDescription,
          iconUrl: app.iconUrl, coverUrl: app.coverUrl, screenshots: app.screenshots, categoryId: app.categoryId,
          isMod: app.isMod, modFeatures: app.modFeatures, abiArch: app.abiArch,
          versionName: app.currentVersion.versionName, versionCode: app.currentVersion.versionCode,
          format: app.currentVersion.format, sizeBytes: app.currentVersion.sizeBytes, sizeLabel: app.currentVersion.sizeLabel,
          changelog: app.currentVersion.changelog, objectKey: app.currentVersion.objectKey, mirrorUrl: app.currentVersion.mirrorUrl,
        }),
      });
      setApps((p) => [mapApp(created, []), ...p]);
      return;
    }
    const status = settings.requireAppReviewBeforePublish ? 'PENDING_REVIEW' : app.status;
    setApps((p) => [{ ...app, status }, ...p]);
  };

  const updateApp = async (appId: string, updates: Partial<AppItem>, auditAction?: string) => {
    if (isLiveMode && accessToken) {
      await httpRequest(`/api/admin/apps/${appId}`, {
        method: 'PATCH', token: accessToken,
        body: JSON.stringify({
          ...(updates.status ? { status: updates.status } : {}),
          ...(updates.rejectionReason !== undefined ? { rejection_reason: updates.rejectionReason } : {}),
          ...(updates.isFeatured !== undefined ? { is_featured: updates.isFeatured } : {}),
          ...(updates.isEditorsChoice !== undefined ? { is_editors_choice: updates.isEditorsChoice } : {}),
          ...(updates.isDownloadDisabled !== undefined ? { is_download_disabled: updates.isDownloadDisabled } : {}),
        }),
      });
    }
    setApps((p) => p.map((a) => (a.id === appId ? { ...a, ...updates, updatedAt: new Date().toISOString() } : a)));
    if (auditAction) appendAudit(auditAction, 'APP', appId, `تحديث ${appId}`);
  };

  const releaseAppVersion = async (appId: string, version: AppVersion) => {
    if (isLiveMode && accessToken) {
      await httpRequest(`/api/developer/apps/${appId}/versions`, {
        method: 'POST', token: accessToken,
        body: JSON.stringify({
          versionName: version.versionName, versionCode: version.versionCode, format: version.format,
          sizeBytes: version.sizeBytes, sizeLabel: version.sizeLabel, changelog: version.changelog,
          objectKey: version.objectKey, mirrorUrl: version.mirrorUrl,
        }),
      });
    }
    setApps((p) => p.map((a) => a.id !== appId ? a : { ...a, currentVersion: { ...version, isCurrent: true }, versions: [{ ...version, isCurrent: true }, ...a.versions], updatedAt: new Date().toISOString() }));
  };

  const deleteApp = async (id: string) => {
    if (isLiveMode && accessToken) await httpRequest(`/api/admin/apps/${id}`, { method: 'DELETE', token: accessToken });
    setApps((p) => p.filter((a) => a.id !== id));
  };

  const upsertCategory = async (cat: Category) => {
    if (isLiveMode && accessToken) {
      await httpRequest('/api/admin/categories', { method: 'POST', token: accessToken, body: JSON.stringify({ id: cat.id, slug: cat.slug, name_ar: cat.nameAr, name_en: cat.nameEn, color: cat.color, sort_order: cat.order, is_active: cat.isActive }) });
    }
    setCategories((p) => (p.some((c) => c.id === cat.id) ? p.map((c) => (c.id === cat.id ? cat : c)) : [...p, cat]));
  };

  const deleteCategory = async (id: string) => {
    if (isLiveMode && accessToken) await httpRequest(`/api/admin/categories/${id}`, { method: 'DELETE', token: accessToken });
    setCategories((p) => p.filter((c) => c.id !== id));
  };

  const reorderCategory = (id: string, dir: 'up' | 'down') => {
    setCategories((p) => {
      const s = [...p].sort((a, b) => a.order - b.order);
      const i = s.findIndex((c) => c.id === id); const j = dir === 'up' ? i - 1 : i + 1;
      if (i < 0 || j < 0 || j >= s.length) return p;
      const tmp = s[i].order; s[i] = { ...s[i], order: s[j].order }; s[j] = { ...s[j], order: tmp };
      return s.sort((a, b) => a.order - b.order);
    });
  };

  const upsertBanner = async (b: HomeBanner) => {
    if (isLiveMode && accessToken) {
      await httpRequest('/api/admin/banners', { method: 'POST', token: accessToken, body: JSON.stringify({ title: b.title, subtitle: b.subtitle, cta_label: b.ctaLabel, target_path: b.targetPath, image_url: b.imageUrl, is_active: b.isActive, sort_order: b.order }) });
    }
    setBanners((p) => (p.some((x) => x.id === b.id) ? p.map((x) => (x.id === b.id ? b : x)) : [...p, b]));
  };

  const deleteBanner = async (id: string) => {
    if (isLiveMode && accessToken) await httpRequest(`/api/admin/banners/${id}`, { method: 'DELETE', token: accessToken });
    setBanners((p) => p.filter((b) => b.id !== id));
  };

  const applyAsDeveloper = async (profile: Omit<DeveloperProfile, 'id' | 'verified' | 'status' | 'totalDownloads' | 'createdAt'>) => {
    if (isLiveMode && accessToken) await httpRequest('/api/developer/apply', { method: 'POST', token: accessToken, body: JSON.stringify(profile) });
    setDevelopers((p) => [{ ...profile, id: `dev-${Date.now()}`, verified: false, status: 'PENDING', totalDownloads: 0, createdAt: new Date().toISOString() }, ...p]);
  };

  const updateDeveloperStatus = async (id: string, status: DeveloperProfile['status']) => {
    if (isLiveMode && accessToken) await httpRequest(`/api/admin/developers/${id}`, { method: 'PATCH', token: accessToken, body: JSON.stringify({ status }) });
    setDevelopers((p) => p.map((d) => (d.id === id ? { ...d, status, verified: status === 'APPROVED' } : d)));
  };

  const updateSettings = async (updates: Partial<StoreSettings>) => {
    if (isLiveMode && accessToken) {
      await httpRequest('/api/admin/settings', {
        method: 'PATCH', token: accessToken,
        body: JSON.stringify({
          ...(updates.storeName !== undefined ? { store_name: updates.storeName } : {}),
          ...(updates.maxUploadSizeMb !== undefined ? { max_upload_size_mb: updates.maxUploadSizeMb } : {}),
          ...(updates.allowPublicRegistration !== undefined ? { allow_public_registration: updates.allowPublicRegistration } : {}),
          ...(updates.requireAppReviewBeforePublish !== undefined ? { require_app_review_before_publish: updates.requireAppReviewBeforePublish } : {}),
          ...(updates.maintenanceMode !== undefined ? { maintenance_mode: updates.maintenanceMode } : {}),
        }),
      });
    }
    setSettings((p) => ({ ...p, ...updates }));
  };

  return (
    <StoreContext.Provider value={{
      apps, categories, developers, banners, reviews, reports, notifications, auditLogs, settings,
      favorites, compareIds, downloadHistory, searchHistory, loadingStore, toggleFavorite, toggleCompare, clearCompare,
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
