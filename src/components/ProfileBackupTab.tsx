import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Database,
  Download,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { GRED_OPTIONS } from '../data/categories';
import { validateBackupPayload } from '../services/storage';
import {
  ApplicantProfile,
  AppSettings,
  BackupPayload,
  EvidenceItem,
  StorageHealthInfo,
} from '../types/gc';
import { ConfirmDialog } from './ConfirmDialog';

interface ProfileBackupTabProps {
  profile: ApplicantProfile;
  settings: AppSettings;
  evidences: EvidenceItem[];
  storageHealth: StorageHealthInfo;
  onSaveProfile: (next: ApplicantProfile) => Promise<void>;
  onSaveSettings: (next: AppSettings) => Promise<void>;
  onExportBackup: () => void;
  onImportBackup: (payload: BackupPayload) => Promise<void>;
  onLoadSampleData: () => Promise<void>;
  onClearAllData: () => Promise<void>;
  onRefreshStorageHealth: () => Promise<void>;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

export const ProfileBackupTab: React.FC<ProfileBackupTabProps> = ({
  profile,
  settings,
  evidences,
  storageHealth,
  onSaveProfile,
  onSaveSettings,
  onExportBackup,
  onImportBackup,
  onLoadSampleData,
  onClearAllData,
  onRefreshStorageHealth,
  onNotify,
}) => {
  const [formProfile, setFormProfile] = useState<ApplicantProfile>(profile);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [pendingBackup, setPendingBackup] = useState<BackupPayload | null>(null);
  const [confirmLoadSample, setConfirmLoadSample] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  useEffect(() => {
    setFormProfile(profile);
  }, [profile]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      await onSaveProfile(formProfile);
      onNotify('success', 'Profil pemohon Guru Cemerlang berjaya disimpan.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal menyimpan profil.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleFileImportSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const validated = validateBackupPayload(text);
      setPendingBackup(validated);
    } catch (err) {
      onNotify(
        'error',
        err instanceof Error ? err.message : 'Fail sandaran gagal dibaca atau tidak sah.'
      );
    }
  };

  const handleConfirmImport = async () => {
    if (!pendingBackup) return;
    const payload = pendingBackup;
    setPendingBackup(null);
    try {
      await onImportBackup(payload);
      onNotify(
        'success',
        `Fail sandaran berjaya diimport (${payload.evidences.length} rekod bukti dipulihkan).`
      );
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal mengimport fail sandaran.');
    }
  };

  const activeCount = evidences.filter((e) => !e.deletedAt).length;
  const trashCount = evidences.filter((e) => Boolean(e.deletedAt)).length;

  return (
    <div className="space-y-5 overflow-x-hidden">
      {/* Seksyen 1: Borang Profil Pemohon GC */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl p-5">
        <div className="mb-4">
          <p className="text-xs font-semibold text-[#B45309]">Maklumat Rasmi Permohonan</p>
          <h2 className="text-lg font-bold text-[#0F172A]">Profil Pemohon Guru Cemerlang</h2>
        </div>

        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="prof-nama" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                Nama Penuh (Seperti Kad Pengenalan)
              </label>
              <input
                id="prof-nama"
                type="text"
                value={formProfile.namaPenuh}
                onChange={(e) => setFormProfile({ ...formProfile, namaPenuh: e.target.value })}
                placeholder="Contoh: Cikgu Nurul Huda binti Ahmad"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] text-base focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="prof-opsyen" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                Opsyen / Subjek
              </label>
              <input
                id="prof-opsyen"
                type="text"
                value={formProfile.opsyenSubjek}
                onChange={(e) => setFormProfile({ ...formProfile, opsyenSubjek: e.target.value })}
                placeholder="Contoh: Sains & STEM"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] text-base focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="prof-tempoh" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                Tempoh Berkhidmat
              </label>
              <input
                id="prof-tempoh"
                type="text"
                value={formProfile.tempohBerkhidmat}
                onChange={(e) => setFormProfile({ ...formProfile, tempohBerkhidmat: e.target.value })}
                placeholder="Contoh: 10 Tahun 6 Bulan"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] text-base focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="prof-gred-semasa" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                Gred Semasa
              </label>
              <select
                id="prof-gred-semasa"
                value={formProfile.gredSemasa}
                onChange={(e) => setFormProfile({ ...formProfile, gredSemasa: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] text-base focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:bg-white"
              >
                {GRED_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prof-gred-dipohon" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                Gred Dipohon
              </label>
              <select
                id="prof-gred-dipohon"
                value={formProfile.gredDipohon}
                onChange={(e) => setFormProfile({ ...formProfile, gredDipohon: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] text-base focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:bg-white"
              >
                {GRED_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prof-sekolah" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                Nama Sekolah
              </label>
              <input
                id="prof-sekolah"
                type="text"
                value={formProfile.namaSekolah}
                onChange={(e) => setFormProfile({ ...formProfile, namaSekolah: e.target.value })}
                placeholder="Contoh: SMK Seri Bestari"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] text-base focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="prof-daerah" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                Daerah / Negeri
              </label>
              <input
                id="prof-daerah"
                type="text"
                value={formProfile.daerahNegeri}
                onChange={(e) => setFormProfile({ ...formProfile, daerahNegeri: e.target.value })}
                placeholder="Contoh: Kinta Utara, Perak"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] text-base focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="prof-tahun" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                Tahun Sasaran Permohonan
              </label>
              <input
                id="prof-tahun"
                type="number"
                min={2020}
                max={2040}
                value={formProfile.tahunSasaran}
                onChange={(e) => setFormProfile({ ...formProfile, tahunSasaran: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:bg-white"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isSavingProfile}
              className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-xl bg-[#1E3A8A] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#1E40AF] disabled:opacity-60 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{isSavingProfile ? 'Menyimpan...' : 'Simpan Profil Pemohon'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Seksyen 2: Tetapan Sasaran & Pengoptimuman Gambar */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4">
        <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">
          Tetapan Paparan &amp; Sasaran Kelengkapan
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
          <div>
            <label htmlFor="set-min-ev" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
              Sasaran Minimum Bukti Setiap Kategori
            </label>
            <select
              id="set-min-ev"
              value={settings.minEvidensPerKategori}
              onChange={(e) =>
                onSaveSettings({
                  ...settings,
                  minEvidensPerKategori: Number(e.target.value) || 3,
                })
              }
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
            >
              {[1, 2, 3, 4, 5, 6, 8, 10].map((num) => (
                <option key={num} value={num}>
                  {num} bukti setiap bahagian
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-start gap-3 p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] cursor-pointer min-h-[44px]">
            <input
              type="checkbox"
              checked={settings.mampatGambar}
              onChange={(e) =>
                onSaveSettings({ ...settings, mampatGambar: e.target.checked })
              }
              className="w-5 h-5 mt-0.5 accent-[#1E3A8A] rounded shrink-0"
            />
            <div>
              <span className="block text-sm font-semibold text-[#0F172A]">
                Mampatkan Gambar Secara Automatik
              </span>
              <span className="block text-xs text-slate-500 mt-0.5">
                Menjaga saiz storan luar talian supaya kekal pantas tanpa menjejaskan kejelasan cetakan.
              </span>
            </div>
          </label>
        </div>
      </section>

      {/* Seksyen 3: Sandaran Fail & Kesihatan Storan Tempatan */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">
              Sandaran Fail (.mgc / .json) &amp; Storan Tempatan
            </h2>
            <p className="text-xs text-slate-600">
              Enjin Storan Aktif:{' '}
              <strong className="text-[#1E3A8A]">
                {storageHealth.storageMode === 'indexeddb'
                  ? 'IndexedDB (MyGuruCemerlangDB)'
                  : 'Sandaran LocalStorage'}
              </strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onRefreshStorageHealth}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] inline-flex items-center justify-center gap-1.5 hover:bg-slate-50 transition-colors self-start sm:self-auto"
          >
            <RefreshCw className="w-4 h-4 text-[#1E3A8A]" />
            <span>Semak Ruang Storan</span>
          </button>
        </div>

        <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 text-[#0F172A]">
              <Database className="w-4 h-4 text-[#1E3A8A]" />
              Penggunaan Storan Peranti
            </span>
            <span className="tabular-nums text-slate-700">{storageHealth.estimatedText}</span>
          </div>
          {storageHealth.quotaBytes > 0 && (
            <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${Math.max(2, storageHealth.usagePercent)}%`,
                  backgroundColor: storageHealth.isNearFull ? '#C2410C' : '#047857',
                }}
              />
            </div>
          )}
          {storageHealth.isNearFull && (
            <p className="text-xs font-semibold text-[#C2410C] flex items-center gap-1.5 pt-1">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Amaran: Ruang storan pelayar hampir penuh. Sila muat turun fail sandaran dan kosongkan Tong Sampah.
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onExportBackup}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1E3A8A] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#1E40AF] transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Eksport Fail Sandaran (.mgc)</span>
          </button>

          <label className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#1E3A8A] bg-white text-[#1E3A8A] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer hover:bg-blue-50 transition-colors">
            <Upload className="w-4 h-4" />
            <span>Import Fail Sandaran (.mgc / .json)</span>
            <input
              type="file"
              accept=".mgc,.json,application/json"
              onChange={handleFileImportSelect}
              className="sr-only"
            />
          </label>
        </div>
      </section>

      {/* Seksyen 4: Data Contoh & Kosongkan Data */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
        <h2 className="text-base font-bold text-[#0F172A]">Ujian Aplikasi &amp; Pengurusan Data</h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          Anda boleh memuatkan data contoh permohonan Guru Cemerlang untuk menguji penyusun folio serta eksport Word/PDF, atau mengosongkan semua data untuk memulakan rekod baharu.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              if (activeCount > 0 || trashCount > 0 || profile.namaPenuh.trim()) {
                setConfirmLoadSample(true);
              } else {
                onLoadSampleData();
              }
            }}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#D97706] bg-amber-50 text-[#B45309] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-amber-100 transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span>Muat Data Contoh</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmClearAll(true)}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-orange-300 bg-white text-[#C2410C] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-orange-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Kosongkan Semua Data</span>
          </button>
        </div>
      </section>

      {/* Dialog Pengesahan Import Sandaran (Menimpa Data Semasa) */}
      <ConfirmDialog
        open={Boolean(pendingBackup)}
        title="Sahkan Import Fail Sandaran"
        description={
          pendingBackup
            ? `Amaran: Mengimport fail sandaran ini akan MENIMPA semua profil dan ${activeCount + trashCount} rekod bukti sedia ada pada peranti ini.\n\nButiran Fail Sandaran:\n• Pemohon: ${pendingBackup.profile.namaPenuh || 'Tiada nama'}\n• Jumlah Rekod Bukti: ${pendingBackup.evidences.length} item\n• Tarikh Dieksport: ${pendingBackup.exportedAt.slice(0, 10)}\n\nTeruskan menimpa data semasa?`
            : ''
        }
        confirmLabel="Ya, Timpa & Import"
        tone="warning"
        onConfirm={handleConfirmImport}
        onCancel={() => setPendingBackup(null)}
      />

      {/* Dialog Pengesahan Muat Data Contoh */}
      <ConfirmDialog
        open={confirmLoadSample}
        title="Muatkan Data Contoh?"
        description="Tindakan ini akan menggantikan profil dan rekod semasa anda dengan set data contoh Guru Cemerlang. Pastikan anda telah mengeksport fail sandaran jika ingin menyimpan data semasa."
        confirmLabel="Ya, Muat Data Contoh"
        tone="warning"
        onConfirm={async () => {
          setConfirmLoadSample(false);
          await onLoadSampleData();
        }}
        onCancel={() => setConfirmLoadSample(false)}
      />

      {/* Dialog Pengesahan Kosongkan Semua Data */}
      <ConfirmDialog
        open={confirmClearAll}
        title="Kosongkan Semua Data?"
        description="Semua profil pemohon, rekod bukti aktif, dan Tong Sampah dalam storan tempatan peranti ini akan dipadamkan secara kekal. Tindakan ini tidak boleh dipulihkan melainkan anda mempunyai fail sandaran."
        confirmLabel="Padam Semua Data"
        tone="danger"
        onConfirm={async () => {
          setConfirmClearAll(false);
          await onClearAllData();
        }}
        onCancel={() => setConfirmClearAll(false)}
      />
    </div>
  );
};
