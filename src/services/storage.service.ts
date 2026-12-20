import { IStorageService } from './contracts';

class StorageService implements IStorageService {
  private cdnBase = import.meta.env.VITE_CDN_BASE_URL || 'https://cdn.madar-store.local';

  async uploadPackage(
    file: File,
    appId: string,
    versionName: string,
    onProgress?: (percent: number) => void
  ): Promise<{ objectKey: string; cdnUrl: string; sha256Placeholder: string }> {
    for (const step of [20, 45, 75, 100]) {
      await new Promise((r) => setTimeout(r, 120));
      onProgress?.(step);
    }
    const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const objectKey = `packages/${appId}/${versionName}/${safeFileName}`;
    return {
      objectKey,
      cdnUrl: `${this.cdnBase}/${objectKey}`,
      sha256Placeholder: `pending-server-hash-${Date.now()}`,
    };
  }

  async uploadImage(
    file: File,
    folder: 'icons' | 'screenshots' | 'banners' | 'avatars'
  ): Promise<{ cdnUrl: string }> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') resolve({ cdnUrl: reader.result });
        else reject(new Error(`تعذر قراءة الصورة للمجلد ${folder}`));
      };
      reader.onerror = () => reject(new Error('فشل قراءة ملف الصورة'));
      reader.readAsDataURL(file);
    });
  }

  async getSignedDownloadUrl(_appId: string, _versionId: string, fallbackUrl: string): Promise<string> {
    return fallbackUrl;
  }
}

export const storageService = new StorageService();
