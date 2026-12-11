import type {
  GroupPhotoState,
  MemberOverridesMap,
  PublishedCastPayload,
} from './castLogic';

const DB_NAME = 'gatsby_monograph_studio_db';
const DB_VERSION = 1;
const STORE_NAME = 'cast_overrides';
const RECORD_KEY = 'ensemble_v1';
const GROUP_PHOTO_KEY = 'group_photo_v1';
const FALLBACK_STORAGE_KEY = 'gatsby_monograph_cast_v1';
const FALLBACK_GROUP_KEY = 'gatsby_monograph_group_v1';

export async function loadPublishedCast(): Promise<PublishedCastPayload> {
  try {
    const res = await fetch('/published-cast.json', { cache: 'no-cache' });
    if (!res.ok) return {};
    const data = await res.json();
    if (!data || typeof data !== 'object') return {};
    return data as PublishedCastPayload;
  } catch {
    return {};
  }
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function loadCastOverrides(): Promise<MemberOverridesMap> {
  try {
    const db = await openDatabase();
    return await new Promise<MemberOverridesMap>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(RECORD_KEY);
      req.onsuccess = () => {
        const result = req.result;
        resolve(result && typeof result === 'object' ? (result as MemberOverridesMap) : {});
      };
      req.onerror = () => reject(req.error ?? new Error('Failed to read cast overrides'));
      tx.oncomplete = () => db.close();
    });
  } catch {
    try {
      const raw = localStorage.getItem(FALLBACK_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? (parsed as MemberOverridesMap) : {};
    } catch {
      return {};
    }
  }
}

export async function saveCastOverrides(overrides: MemberOverridesMap): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(overrides, RECORD_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => reject(tx.error ?? new Error('Failed to persist cast overrides'));
    });
  } catch {
    try {
      localStorage.setItem(FALLBACK_STORAGE_KEY, JSON.stringify(overrides));
    } catch {
      // Ignore storage quota errors in restricted modes
    }
  }
}

export async function clearCastOverrides(): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(RECORD_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => reject(tx.error ?? new Error('Failed to clear cast overrides'));
    });
  } catch {
    // Ignore
  }
  try {
    localStorage.removeItem(FALLBACK_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export async function loadGroupPhoto(): Promise<GroupPhotoState> {
  try {
    const db = await openDatabase();
    return await new Promise<GroupPhotoState>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(GROUP_PHOTO_KEY);
      req.onsuccess = () => {
        const result = req.result;
        resolve(result && typeof result === 'object' ? (result as GroupPhotoState) : {});
      };
      req.onerror = () => reject(req.error ?? new Error('Failed to read group photo'));
      tx.oncomplete = () => db.close();
    });
  } catch {
    try {
      const raw = localStorage.getItem(FALLBACK_GROUP_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? (parsed as GroupPhotoState) : {};
    } catch {
      return {};
    }
  }
}

export async function saveGroupPhoto(groupPhoto: GroupPhotoState): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(groupPhoto, GROUP_PHOTO_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => reject(tx.error ?? new Error('Failed to persist group photo'));
    });
  } catch {
    try {
      localStorage.setItem(FALLBACK_GROUP_KEY, JSON.stringify(groupPhoto));
    } catch {
      // Ignore storage quota errors in restricted modes
    }
  }
}

export async function clearGroupPhoto(): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(GROUP_PHOTO_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => reject(tx.error ?? new Error('Failed to clear group photo'));
    });
  } catch {
    // Ignore
  }
  try {
    localStorage.removeItem(FALLBACK_GROUP_KEY);
  } catch {
    // Ignore
  }
}

/**
 * Reads an image file and normalizes/compresses large camera photos so they load
 * instantaneously and stay comfortably within cloud document size limits.
 */
export function processImageFileToDataUrl(
  file: File,
  maxDim = 960,
  maxDataUrlChars = 420000
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const rawDataUrl = reader.result;
      if (typeof rawDataUrl !== 'string') {
        reject(new Error('Invalid image file contents.'));
        return;
      }

      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }

        const qualities = [0.84, 0.72, 0.58, 0.45];
        let dim = maxDim;
        let encoded = rawDataUrl;

        for (let attempt = 0; attempt < 3; attempt += 1) {
          const scale = Math.min(1, dim / Math.max(img.width || 1, img.height || 1));
          const targetWidth = Math.max(1, Math.round(img.width * scale));
          const targetHeight = Math.max(1, Math.round(img.height * scale));
          canvas.width = targetWidth;
          canvas.height = targetHeight;
          ctx.clearRect(0, 0, targetWidth, targetHeight);
          ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

          for (const q of qualities) {
            encoded = canvas.toDataURL('image/jpeg', q);
            if (encoded.length <= maxDataUrlChars) {
              resolve(encoded);
              return;
            }
          }
          dim = Math.round(dim * 0.72);
        }

        resolve(encoded);
      };
      img.onerror = () => {
        if (file.type === 'image/svg+xml') {
          resolve(rawDataUrl);
          return;
        }
        reject(
          new Error(
            'This image format could not be loaded by your browser. Please select a JPG, PNG, or WebP photo.'
          )
        );
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}
