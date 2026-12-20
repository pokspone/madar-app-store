import { PackageFormat, Role } from '@/types/domain';

export type Permission =
  | 'app:download' | 'app:review' | 'app:submit' | 'app:update_own'
  | 'app:approve_reject' | 'app:delete_any' | 'app:feature'
  | 'category:manage' | 'user:view' | 'user:ban' | 'user:manage_roles'
  | 'developer:review' | 'banner:manage' | 'settings:manage' | 'audit:view';

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  USER: ['app:download', 'app:review'],
  DEVELOPER: ['app:download', 'app:review', 'app:submit', 'app:update_own'],
  MODERATOR: ['app:download', 'app:review', 'app:approve_reject', 'user:view', 'developer:review'],
  ADMIN: [
    'app:download', 'app:review', 'app:submit', 'app:update_own', 'app:approve_reject',
    'app:delete_any', 'app:feature', 'category:manage', 'user:view', 'user:ban',
    'developer:review', 'banner:manage', 'audit:view',
  ],
  OWNER: [
    'app:download', 'app:review', 'app:submit', 'app:update_own', 'app:approve_reject',
    'app:delete_any', 'app:feature', 'category:manage', 'user:view', 'user:ban',
    'user:manage_roles', 'developer:review', 'banner:manage', 'settings:manage', 'audit:view',
  ],
};

export function hasPermission(role: Role | undefined, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function canAccessAdminPanel(role: Role | undefined): boolean {
  return role === 'OWNER' || role === 'ADMIN' || role === 'MODERATOR';
}

export function canAccessDeveloperPortal(role: Role | undefined): boolean {
  return role === 'DEVELOPER' || role === 'ADMIN' || role === 'OWNER';
}

const ALLOWED_PACKAGE_EXTENSIONS = ['.apk', '.aab', '.xapk'];
const ALLOWED_IMAGE_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

export interface FileValidationResult {
  valid: boolean;
  detectedFormat?: PackageFormat;
  error?: string;
}

export function validatePackageFile(file: File, maxMb = 2048): FileValidationResult {
  const lower = file.name.toLowerCase();
  const matchedExt = ALLOWED_PACKAGE_EXTENSIONS.find((ext) => lower.endsWith(ext));
  if (!matchedExt) {
    return { valid: false, error: 'نوع الملف غير مدعوم. يُسمح فقط بملفات APK أو AAB أو XAPK.' };
  }
  if (file.size === 0) return { valid: false, error: 'الملف فارغ ولا يمكن رفعه.' };
  if (file.size > maxMb * 1024 * 1024) {
    return { valid: false, error: `حجم الملف يتجاوز الحد الأقصى (${maxMb} MB).` };
  }
  const detectedFormat: PackageFormat =
    matchedExt === '.xapk' ? 'XAPK' : matchedExt === '.aab' ? 'AAB' : 'APK';
  return { valid: true, detectedFormat };
}

export function validateImageFile(file: File, maxMb = 5): FileValidationResult {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
    return { valid: false, error: 'صيغة الصورة غير صالحة. استخدم PNG أو JPG أو WebP.' };
  }
  if (file.size > maxMb * 1024 * 1024) {
    return { valid: false, error: `حجم الصورة يتجاوز ${maxMb} ميجابايت.` };
  }
  return { valid: true };
}

export function sanitizeInput(value: string): string {
  return value.replace(/[<>]/g, '').trim();
}
