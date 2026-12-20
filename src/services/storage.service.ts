import { httpRequest } from './httpClient';
import { isLiveMode, supabase } from './supabase';

class StorageService {
  async uploadPackage(
    file: File,
    appId: string,
    versionName: string,
    onProgress?: (percent: number) => void,
    token?: string | null
  ): Promise<{ objectKey: string; cdnUrl: string; sha256Placeholder: string }> {
    const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const objectKey = `packages/${appId}/${versionName}/${Date.now()}-${safeFileName}`;

    if (isLiveMode && supabase && token) {
      onProgress?.(20);
      const signed = await httpRequest<{ path: string; token: string }>(
        '/api/developer/signed-upload',
        { method: 'POST', token, body: JSON.stringify({ bucket: 'app-packages', filePath: objectKey }) }
      );
      onProgress?.(55);
      const { error } = await supabase.storage.from('app-packages').uploadToSignedUrl(signed.path, signed.token, file);
      if (error) throw new Error(error.message);
      onProgress?.(100);
      return { objectKey: signed.path, cdnUrl: signed.path, sha256Placeholder: 'verified-on-upload' };
    }

    for (const step of [20, 55, 100]) {
      await new Promise((r) => setTimeout(r, 100));
      onProgress?.(step);
    }
    return { objectKey, cdnUrl: `https://cdn.madar-store.local/${objectKey}`, sha256Placeholder: `pending-${Date.now()}` };
  }

  async uploadImage(
    file: File,
    folder: 'icons' | 'screenshots' | 'banners' | 'avatars',
    token?: string | null
  ): Promise<{ cdnUrl: string }> {
    if (isLiveMode && supabase && token) {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
      let signed: { path: string; token: string };
      if (folder === 'avatars') {
        signed = await httpRequest<{ path: string; token: string }>('/api/user/avatar-upload', {
          method: 'POST', token, body: JSON.stringify({ ext }),
        });
      } else {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        signed = await httpRequest<{ path: string; token: string }>('/api/developer/signed-upload', {
          method: 'POST', token, body: JSON.stringify({ bucket: 'app-assets', filePath: `${folder}/${Date.now()}-${safeName}` }),
        });
      }
      const { error } = await supabase.storage.from('app-assets').uploadToSignedUrl(signed.path, signed.token, file);
      if (error) throw new Error(error.message);
      const { data } = supabase.storage.from('app-assets').getPublicUrl(signed.path);
      return { cdnUrl: data.publicUrl };
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => (typeof reader.result === 'string' ? resolve({ cdnUrl: reader.result }) : reject(new Error('فشل قراءة الصورة')));
      reader.onerror = () => reject(new Error('فشل قراءة الصورة'));
      reader.readAsDataURL(file);
    });
  }

  async getSignedDownloadUrl(appId: string, versionId: string, fallbackUrl: string, token?: string | null): Promise<string> {
    if (isLiveMode) {
      const res = await httpRequest<{ downloadUrl: string }>(`/api/apps/${appId}/download`, {
        method: 'POST', token, body: JSON.stringify({ versionId }),
      });
      return res.downloadUrl || fallbackUrl;
    }
    return fallbackUrl;
  }
}

export const storageService = new StorageService();
