import { AppItem, Category, DeveloperProfile, StoreSettings, User } from '@/types/domain';

export interface AuthCredentials { email: string; password: string; }
export interface RegisterPayload { name: string; username: string; email: string; password: string; }
export interface AuthSession { user: User; accessToken?: string; }

export interface IAuthService {
  login(credentials: AuthCredentials): Promise<AuthSession>;
  register(payload: RegisterPayload): Promise<AuthSession>;
  requestPasswordReset(email: string): Promise<{ message: string }>;
  logout(): Promise<void>;
}

export interface IStorageService {
  uploadPackage(
    file: File,
    appId: string,
    versionName: string,
    onProgress?: (percent: number) => void
  ): Promise<{ objectKey: string; cdnUrl: string; sha256Placeholder: string }>;
  uploadImage(file: File, folder: 'icons' | 'screenshots' | 'banners' | 'avatars'): Promise<{ cdnUrl: string }>;
  getSignedDownloadUrl(appId: string, versionId: string, fallbackUrl: string): Promise<string>;
}

export interface IStoreBackendAdapter {
  mode: 'mock' | 'rest' | 'supabase';
  fetchInitialSnapshot(): Promise<{
    apps: AppItem[];
    categories: Category[];
    developers: DeveloperProfile[];
    settings: StoreSettings;
  }>;
}
