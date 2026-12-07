import { DEFAULT_SETTINGS, EMPTY_PROFILE } from '../data/sampleData';
import { ApplicantProfile, AppSettings, BackupPayload, EvidenceItem, StorageHealthInfo } from '../types/gc';

// Ruang nama storan berasingan sepenuhnya untuk MyGuruCemerlang
const DB_NAME = 'MyGuruCemerlangDB';
const DB_VERSION = 1;
const STORE_META = 'appMeta';
const STORE_EVIDENCES = 'evidences';

const LS_PROFILE_KEY = 'mgc_profile_v1';
const LS_SETTINGS_KEY = 'mgc_settings_v1';
const LS_EVIDENCES_KEY = 'mgc_evidences_v1';

let activeStorageMode: 'indexeddb' | 'localstorage' = 'indexeddb';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB tidak disokong pada pelayar ini.'));
      return;
    }

    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_META)) {
          db.createObjectStore(STORE_META);
        }
        if (!db.objectStoreNames.contains(STORE_EVIDENCES)) {
          db.createObjectStore(STORE_EVIDENCES, { keyPath: 'id' });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Gagal membuka pangkalan data tempatan.'));
      request.onblocked = () => reject(new Error('Pangkalan data tempatan sedang disekat oleh tab lain.'));
    } catch (err) {
      reject(err instanceof Error ? err : new Error('Gagal memulakan IndexedDB.'));
    }
  });
}

function readLocalFallback<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalFallback<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    throw new Error(
      err instanceof Error && err.name === 'QuotaExceededError'
        ? 'Ruang storan pelayar telah penuh. Sila eksport fail sandaran dan padam gambar atau item yang tidak diperlukan.'
        : 'Gagal menyimpan data ke storan sandaran pelayar.'
    );
  }
}

export async function loadAllData(): Promise<{
  profile: ApplicantProfile;
  settings: AppSettings;
  evidences: EvidenceItem[];
  storageMode: 'indexeddb' | 'localstorage';
}> {
  try {
    const db = await openDatabase();
    activeStorageMode = 'indexeddb';

    const profile = await new Promise<ApplicantProfile>((resolve, reject) => {
      const tx = db.transaction(STORE_META, 'readonly');
      const req = tx.objectStore(STORE_META).get('profile');
      req.onsuccess = () => resolve(req.result ? { ...EMPTY_PROFILE, ...req.result } : EMPTY_PROFILE);
      req.onerror = () => reject(req.error);
    });

    const settings = await new Promise<AppSettings>((resolve, reject) => {
      const tx = db.transaction(STORE_META, 'readonly');
      const req = tx.objectStore(STORE_META).get('settings');
      req.onsuccess = () => resolve(req.result ? { ...DEFAULT_SETTINGS, ...req.result } : DEFAULT_SETTINGS);
      req.onerror = () => reject(req.error);
    });

    const evidences = await new Promise<EvidenceItem[]>((resolve, reject) => {
      const tx = db.transaction(STORE_EVIDENCES, 'readonly');
      const req = tx.objectStore(STORE_EVIDENCES).getAll();
      req.onsuccess = () => {
        const items = Array.isArray(req.result) ? (req.result as EvidenceItem[]) : [];
        items.sort((a, b) => a.folioOrder - b.folioOrder || b.updatedAt.localeCompare(a.updatedAt));
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });

    db.close();
    return { profile, settings, evidences, storageMode: 'indexeddb' };
  } catch {
    activeStorageMode = 'localstorage';
    const profile = { ...EMPTY_PROFILE, ...readLocalFallback<Partial<ApplicantProfile>>(LS_PROFILE_KEY, EMPTY_PROFILE) };
    const settings = { ...DEFAULT_SETTINGS, ...readLocalFallback<Partial<AppSettings>>(LS_SETTINGS_KEY, DEFAULT_SETTINGS) };
    const evidences = readLocalFallback<EvidenceItem[]>(LS_EVIDENCES_KEY, []);
    return { profile, settings, evidences, storageMode: 'localstorage' };
  }
}

export async function saveProfile(profile: ApplicantProfile): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_META, 'readwrite');
      tx.objectStore(STORE_META).put(profile, 'profile');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Gagal menyimpan profil.'));
    });
    db.close();
  } catch {
    activeStorageMode = 'localstorage';
    writeLocalFallback(LS_PROFILE_KEY, profile);
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_META, 'readwrite');
      tx.objectStore(STORE_META).put(settings, 'settings');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Gagal menyimpan tetapan.'));
    });
    db.close();
  } catch {
    activeStorageMode = 'localstorage';
    writeLocalFallback(LS_SETTINGS_KEY, settings);
  }
}

export async function saveEvidence(item: EvidenceItem): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_EVIDENCES, 'readwrite');
      tx.objectStore(STORE_EVIDENCES).put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Gagal menyimpan rekod bukti.'));
    });
    db.close();
  } catch (err) {
    if (err instanceof DOMException && err.name === 'QuotaExceededError') {
      throw new Error('Ruang storan pelayar sudah penuh. Sila padam kekal item di Tong Sampah atau eksport sandaran terlebih dahulu.');
    }
    activeStorageMode = 'localstorage';
    const current = readLocalFallback<EvidenceItem[]>(LS_EVIDENCES_KEY, []);
    const idx = current.findIndex((e) => e.id === item.id);
    if (idx >= 0) {
      current[idx] = item;
    } else {
      current.push(item);
    }
    writeLocalFallback(LS_EVIDENCES_KEY, current);
  }
}

export async function saveAllEvidences(items: EvidenceItem[]): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_EVIDENCES, 'readwrite');
      const store = tx.objectStore(STORE_EVIDENCES);
      store.clear();
      for (const item of items) {
        store.put(item);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Gagal mengemas kini senarai bukti.'));
    });
    db.close();
  } catch {
    activeStorageMode = 'localstorage';
    writeLocalFallback(LS_EVIDENCES_KEY, items);
  }
}

export async function deleteEvidencePermanently(id: string): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_EVIDENCES, 'readwrite');
      tx.objectStore(STORE_EVIDENCES).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Gagal memadam bukti secara kekal.'));
    });
    db.close();
  } catch {
    activeStorageMode = 'localstorage';
    const current = readLocalFallback<EvidenceItem[]>(LS_EVIDENCES_KEY, []);
    writeLocalFallback(
      LS_EVIDENCES_KEY,
      current.filter((item) => item.id !== id)
    );
  }
}

export async function replaceEntireWorkspace(
  profile: ApplicantProfile,
  settings: AppSettings,
  evidences: EvidenceItem[]
): Promise<void> {
  await saveProfile(profile);
  await saveSettings(settings);
  await saveAllEvidences(evidences);
}

export async function checkStorageHealth(): Promise<StorageHealthInfo> {
  let usageBytes = 0;
  let quotaBytes = 0;
  let usagePercent = 0;
  let isLikelyPrivate = false;
  let isNearFull = false;

  try {
    if (navigator.storage && typeof navigator.storage.estimate === 'function') {
      const estimate = await navigator.storage.estimate();
      usageBytes = estimate.usage ?? 0;
      quotaBytes = estimate.quota ?? 0;

      if (quotaBytes > 0) {
        usagePercent = Math.min(100, Math.round((usageBytes / quotaBytes) * 100));
        // Heuristik mod Incognito/Private: kuota sangat terhad (< 120 MB) atau ruang tinggal < 15 MB
        const remainingBytes = quotaBytes - usageBytes;
        if (quotaBytes < 120 * 1024 * 1024) {
          isLikelyPrivate = true;
        }
        if (usagePercent >= 80 || remainingBytes < 15 * 1024 * 1024) {
          isNearFull = true;
        }
      }
    }

    if (activeStorageMode === 'localstorage') {
      isLikelyPrivate = true;
      // Anggaran penggunaan localStorage (~5MB had biasa)
      let lsSize = 0;
      for (const k of [LS_PROFILE_KEY, LS_SETTINGS_KEY, LS_EVIDENCES_KEY]) {
        const val = window.localStorage.getItem(k);
        if (val) lsSize += val.length * 2;
      }
      usageBytes = lsSize;
      quotaBytes = 5 * 1024 * 1024;
      usagePercent = Math.min(100, Math.round((usageBytes / quotaBytes) * 100));
      if (usagePercent >= 75) {
        isNearFull = true;
      }
    }
  } catch {
    isLikelyPrivate = true;
  }

  const formatMb = (bytes: number) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  const estimatedText =
    quotaBytes > 0
      ? `${formatMb(usageBytes)} digunakan daripada ${formatMb(quotaBytes)} (${usagePercent}%)`
      : 'Anggaran ruang storan tidak tersedia pada pelayar ini';

  return {
    storageMode: activeStorageMode,
    isLikelyPrivate,
    usageBytes,
    quotaBytes,
    usagePercent,
    isNearFull,
    estimatedText,
  };
}

export function validateBackupPayload(rawText: string): BackupPayload {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Fail sandaran tidak sah atau format JSON telah rosak.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Struktur fail sandaran tidak dikenali.');
  }

  const data = parsed as Partial<BackupPayload>;
  if (data.app !== 'MyGuruCemerlang') {
    throw new Error('Fail ini bukan fail sandaran rasmi MyGuruCemerlang.');
  }

  if (!Array.isArray(data.evidences)) {
    throw new Error('Rekod bukti tidak dijumpai dalam fail sandaran.');
  }

  const sanitizedProfile: ApplicantProfile = {
    ...EMPTY_PROFILE,
    ...(data.profile || {}),
  };

  const sanitizedSettings: AppSettings = {
    ...DEFAULT_SETTINGS,
    ...(data.settings || {}),
  };

  const sanitizedEvidences: EvidenceItem[] = data.evidences.map((item, idx) => ({
    id: String(item.id || `imp-${Date.now()}-${idx}`),
    tajuk: String(item.tajuk || 'Bukti Tanpa Tajuk'),
    kategori: item.kategori || 'pdpc',
    tarikh: String(item.tarikh || new Date().toISOString().slice(0, 10)),
    tahun: Number(item.tahun) || new Date().getFullYear(),
    ringkasan: String(item.ringkasan || ''),
    impak: String(item.impak || ''),
    lampiran: Array.isArray(item.lampiran) ? item.lampiran : [],
    includedInFolio: typeof item.includedInFolio === 'boolean' ? item.includedInFolio : true,
    folioOrder: typeof item.folioOrder === 'number' ? item.folioOrder : idx + 1,
    createdAt: String(item.createdAt || new Date().toISOString()),
    updatedAt: String(item.updatedAt || new Date().toISOString()),
    deletedAt: item.deletedAt ? String(item.deletedAt) : null,
  }));

  return {
    app: 'MyGuruCemerlang',
    schemaVersion: 1,
    exportedAt: String(data.exportedAt || new Date().toISOString()),
    profile: sanitizedProfile,
    settings: sanitizedSettings,
    evidences: sanitizedEvidences,
  };
}
