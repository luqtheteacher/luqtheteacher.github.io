export type EvidenceCategory =
  | 'pdpc'
  | 'inovasi'
  | 'pencapaian'
  | 'bimbingan'
  | 'sumbangan';

export interface CategoryMeta {
  id: EvidenceCategory;
  kod: string;
  label: string;
  shortLabel: string;
  description: string;
}

export interface EvidenceAttachment {
  id: string;
  name: string;
  dataUrl: string;
  mimeType: string;
  width: number;
  height: number;
  sizeBytes: number;
}

export interface EvidenceItem {
  id: string;
  tajuk: string;
  kategori: EvidenceCategory;
  tarikh: string;
  tahun: number;
  ringkasan: string;
  impak: string;
  lampiran: EvidenceAttachment[];
  includedInFolio: boolean;
  folioOrder: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface ApplicantProfile {
  namaPenuh: string;
  opsyenSubjek: string;
  gredSemasa: string;
  gredDipohon: string;
  namaSekolah: string;
  daerahNegeri: string;
  tempohBerkhidmat: string;
  tahunSasaran: string;
}

export interface AppSettings {
  minEvidensPerKategori: number;
  tajukFolio: string;
  catatanFolio: string;
  mampatGambar: boolean;
  incognitoBannerDismissed: boolean;
}

export interface BackupPayload {
  app: 'MyGuruCemerlang';
  schemaVersion: 1;
  exportedAt: string;
  profile: ApplicantProfile;
  settings: AppSettings;
  evidences: EvidenceItem[];
}

export interface StorageHealthInfo {
  storageMode: 'indexeddb' | 'localstorage';
  isLikelyPrivate: boolean;
  usageBytes: number;
  quotaBytes: number;
  usagePercent: number;
  isNearFull: boolean;
  estimatedText: string;
}

export type AppTab = 'ringkasan' | 'peti' | 'folio' | 'profil';
