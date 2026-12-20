export type Role = 'OWNER' | 'ADMIN' | 'MODERATOR' | 'DEVELOPER' | 'USER';
export type AppStatus = 'PENDING_REVIEW' | 'PUBLISHED' | 'REJECTED' | 'HIDDEN' | 'SUSPENDED';
export type DeveloperStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
export type PackageFormat = 'APK' | 'AAB' | 'XAPK';
export type AppType = 'APP' | 'GAME';

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  avatarUrl: string;
  role: Role;
  isBanned: boolean;
  privacySettings: {
    showDownloadsPublicly: boolean;
    allowPersonalizedRecommendations: boolean;
    receiveEmailUpdates: boolean;
  };
  createdAt: string;
}

export interface DeveloperProfile {
  id: string;
  userId: string;
  studioName: string;
  website?: string;
  supportEmail: string;
  bio: string;
  verified: boolean;
  status: DeveloperStatus;
  totalDownloads: number;
  createdAt: string;
}

export interface Category {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  iconName: string;
  color: string;
  order: number;
  isActive: boolean;
  parentId?: string | null;
  kind?: 'APP' | 'GAME' | 'BOTH';
}

export interface AppVersion {
  id: string;
  appId: string;
  versionName: string;
  versionCode: number;
  format: PackageFormat;
  sizeBytes: number;
  sizeLabel: string;
  minOsVersion: string;
  changelog: string;
  downloadUrl: string;
  objectKey?: string;
  mirrorUrl?: string;
  sha256Checksum: string;
  releaseDate: string;
  isCurrent: boolean;
}

export interface AppItem {
  id: string;
  slug: string;
  packageName?: string;
  appType?: AppType;
  name: string;
  shortDescription: string;
  fullDescription: string;
  iconUrl: string;
  coverUrl: string;
  screenshots: string[];
  previewVideoUrl?: string;
  categoryId: string;
  subcategoryId?: string;
  developerId: string;
  developerName: string;
  status: AppStatus;
  rejectionReason?: string;
  isMod?: boolean;
  modFeatures?: string[];
  abiArch?: string;
  extraInfo?: string;
  linkStatus?: 'OK' | 'BROKEN' | 'UNCHECKED';
  lastLinkCheck?: string;
  isFeatured: boolean;
  isEditorsChoice: boolean;
  isTrending: boolean;
  isDownloadDisabled: boolean;
  sortOrder: number;
  ratingAvg: number;
  ratingCount: number;
  downloadsCount: number;
  ageRating: string;
  requirements: string[];
  tags: string[];
  currentVersion: AppVersion;
  versions: AppVersion[];
  createdAt: string;
  updatedAt: string;
}

export interface AppReview {
  id: string;
  appId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  rating: number;
  comment: string;
  helpfulCount: number;
  isFlagged: boolean;
  createdAt: string;
}

export interface AppReport {
  id: string;
  appId: string;
  appName: string;
  reporterId: string;
  reason: string;
  details: string;
  status: 'OPEN' | 'RESOLVED' | 'DISMISSED';
  createdAt: string;
}

export interface HomeBanner {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  targetPath: string;
  imageUrl: string;
  accentColor: string;
  isActive: boolean;
  order: number;
}

export interface NotificationItem {
  id: string;
  userId: string | 'ALL';
  type: 'UPDATE' | 'NEW_APP' | 'ADMIN_NOTICE' | 'APP_APPROVED' | 'APP_REJECTED';
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: Role;
  action: string;
  targetType: 'APP' | 'USER' | 'DEVELOPER' | 'CATEGORY' | 'REVIEW' | 'SETTINGS';
  targetId: string;
  details: string;
  createdAt: string;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  primaryColor: string;
  defaultTheme: 'dark' | 'light';
  allowPublicRegistration: boolean;
  allowDeveloperApplications: boolean;
  requireAppReviewBeforePublish: boolean;
  maxUploadSizeMb: number;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  pushNotificationsEnabled: boolean;
}

export interface DownloadHistoryEntry {
  id: string;
  appId: string;
  versionName: string;
  downloadedAt: string;
}
