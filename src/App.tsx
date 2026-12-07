import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  FileSpreadsheet,
  FolderPlus,
  LayoutDashboard,
  Sparkles,
  UserCog,
  X,
} from 'lucide-react';
import { ConfirmDialog } from './components/ConfirmDialog';
import { DashboardTab } from './components/DashboardTab';
import { EvidenceDetailModal } from './components/EvidenceDetailModal';
import { EvidenceFormModal } from './components/EvidenceFormModal';
import { EvidenceVaultTab } from './components/EvidenceVaultTab';
import { FolioBuilderTab } from './components/FolioBuilderTab';
import { ProfileBackupTab } from './components/ProfileBackupTab';
import {
  createSampleEvidences,
  DEFAULT_SETTINGS,
  EMPTY_PROFILE,
  SAMPLE_PROFILE,
} from './data/sampleData';
import {
  checkStorageHealth,
  deleteEvidencePermanently,
  loadAllData,
  replaceEntireWorkspace,
  saveAllEvidences,
  saveEvidence,
  saveProfile,
  saveSettings,
} from './services/storage';
import {
  ApplicantProfile,
  AppSettings,
  AppTab,
  BackupPayload,
  EvidenceAttachment,
  EvidenceCategory,
  EvidenceItem,
  StorageHealthInfo,
} from './types/gc';

const NAV_ITEMS: { id: AppTab; label: string; shortLabel: string; Icon: React.FC<{ className?: string }> }[] = [
  { id: 'ringkasan', label: 'Ringkasan', shortLabel: 'Ringkasan', Icon: LayoutDashboard },
  { id: 'peti', label: 'Peti Bukti', shortLabel: 'Peti Bukti', Icon: Archive },
  { id: 'folio', label: 'Folio & Eksport', shortLabel: 'Folio', Icon: FileSpreadsheet },
  { id: 'profil', label: 'Profil & Sandaran', shortLabel: 'Profil', Icon: UserCog },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('ringkasan');
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState<ApplicantProfile>(EMPTY_PROFILE);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [evidences, setEvidences] = useState<EvidenceItem[]>([]);
  const [storageHealth, setStorageHealth] = useState<StorageHealthInfo>({
    storageMode: 'indexeddb',
    isLikelyPrivate: false,
    usageBytes: 0,
    quotaBytes: 0,
    usagePercent: 0,
    isNearFull: false,
    estimatedText: 'Menyemak ruang storan...',
  });

  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<EvidenceItem | null>(null);
  const [viewingItem, setViewingItem] = useState<EvidenceItem | null>(null);

  const [pendingSoftDelete, setPendingSoftDelete] = useState<EvidenceItem | null>(null);
  const [pendingPermDelete, setPendingPermDelete] = useState<EvidenceItem | null>(null);
  const [confirmEmptyTrash, setConfirmEmptyTrash] = useState(false);

  const showNotice = useCallback((type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
  }, []);

  const refreshHealth = useCallback(async () => {
    const info = await checkStorageHealth();
    setStorageHealth(info);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await loadAllData();
        if (!mounted) return;
        setProfile(data.profile);
        setSettings(data.settings);
        setEvidences(data.evidences);
        await refreshHealth();
      } catch (err) {
        if (!mounted) return;
        showNotice(
          'error',
          err instanceof Error
            ? err.message
            : 'Gagal memuatkan data tempatan. Aplikasi beroperasi dengan keadaan kosong.'
        );
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [refreshHealth, showNotice]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 5500);
    return () => clearTimeout(timer);
  }, [notice]);

  const handleSaveProfile = async (next: ApplicantProfile) => {
    await saveProfile(next);
    setProfile(next);
    await refreshHealth();
  };

  const handleSaveSettings = async (next: AppSettings) => {
    try {
      await saveSettings(next);
      setSettings(next);
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Gagal mengemas kini tetapan.');
    }
  };

  const handleSaveEvidence = async (payload: {
    id?: string;
    tajuk: string;
    kategori: EvidenceCategory;
    tarikh: string;
    tahun: number;
    ringkasan: string;
    impak: string;
    lampiran: EvidenceAttachment[];
    includedInFolio: boolean;
  }) => {
    const now = new Date().toISOString();
    const existing = payload.id ? evidences.find((e) => e.id === payload.id) : undefined;

    const maxOrder = evidences.reduce((max, e) => Math.max(max, e.folioOrder || 0), 0);
    const nextItem: EvidenceItem = existing
      ? {
          ...existing,
          tajuk: payload.tajuk,
          kategori: payload.kategori,
          tarikh: payload.tarikh,
          tahun: payload.tahun,
          ringkasan: payload.ringkasan,
          impak: payload.impak,
          lampiran: payload.lampiran,
          includedInFolio: payload.includedInFolio,
          updatedAt: now,
        }
      : {
          id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          tajuk: payload.tajuk,
          kategori: payload.kategori,
          tarikh: payload.tarikh,
          tahun: payload.tahun,
          ringkasan: payload.ringkasan,
          impak: payload.impak,
          lampiran: payload.lampiran,
          includedInFolio: payload.includedInFolio,
          folioOrder: maxOrder + 1,
          createdAt: now,
          updatedAt: now,
          deletedAt: null,
        };

    await saveEvidence(nextItem);
    setEvidences((prev) => {
      const idx = prev.findIndex((e) => e.id === nextItem.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = nextItem;
        return copy;
      }
      return [...prev, nextItem];
    });
    await refreshHealth();
    showNotice('success', existing ? 'Rekod bukti berjaya dikemas kini.' : 'Bukti baharu berjaya disimpan.');
  };

  const handleConfirmSoftDelete = async () => {
    if (!pendingSoftDelete) return;
    const target = pendingSoftDelete;
    setPendingSoftDelete(null);

    try {
      const updated: EvidenceItem = {
        ...target,
        deletedAt: new Date().toISOString(),
        includedInFolio: false,
      };
      await saveEvidence(updated);
      setEvidences((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
      await refreshHealth();
      showNotice('success', `"${target.tajuk}" telah dialihkan ke Tong Sampah.`);
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Gagal mengalihkan item ke Tong Sampah.');
    }
  };

  const handleRestoreEvidence = async (item: EvidenceItem) => {
    try {
      const restored: EvidenceItem = {
        ...item,
        deletedAt: null,
        updatedAt: new Date().toISOString(),
      };
      await saveEvidence(restored);
      setEvidences((prev) => prev.map((e) => (e.id === restored.id ? restored : e)));
      await refreshHealth();
      showNotice('success', `"${item.tajuk}" berjaya dipulihkan ke Peti Bukti.`);
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Gagal memulihkan bukti.');
    }
  };

  const handleConfirmPermanentDelete = async () => {
    if (!pendingPermDelete) return;
    const target = pendingPermDelete;
    setPendingPermDelete(null);

    try {
      await deleteEvidencePermanently(target.id);
      setEvidences((prev) => prev.filter((e) => e.id !== target.id));
      await refreshHealth();
      showNotice('success', `"${target.tajuk}" telah dipadam secara kekal.`);
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Gagal memadam rekod secara kekal.');
    }
  };

  const handleEmptyTrash = async () => {
    setConfirmEmptyTrash(false);
    try {
      const remaining = evidences.filter((e) => !e.deletedAt);
      await saveAllEvidences(remaining);
      setEvidences(remaining);
      await refreshHealth();
      showNotice('success', 'Tong Sampah berjaya dikosongkan sepenuhnya.');
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Gagal mengosongkan Tong Sampah.');
    }
  };

  const handleToggleIncludeInFolio = async (id: string) => {
    const target = evidences.find((e) => e.id === id);
    if (!target) return;

    try {
      const updated = { ...target, includedInFolio: !target.includedInFolio };
      await saveEvidence(updated);
      setEvidences((prev) => prev.map((e) => (e.id === id ? updated : e)));
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Gagal mengemas kini pilihan folio.');
    }
  };

  const handleMoveItemInCategory = async (id: string, direction: 'up' | 'down') => {
    const active = evidences
      .filter((e) => !e.deletedAt)
      .sort((a, b) => a.folioOrder - b.folioOrder);
    const target = active.find((e) => e.id === id);
    if (!target) return;

    const sameCategory = active.filter((e) => e.kategori === target.kategori);
    const indexInCat = sameCategory.findIndex((e) => e.id === id);
    const swapIndex = direction === 'up' ? indexInCat - 1 : indexInCat + 1;
    if (swapIndex < 0 || swapIndex >= sameCategory.length) return;

    const neighbor = sameCategory[swapIndex];
    const orderA = target.folioOrder;
    const orderB = neighbor.folioOrder;

    const nextList = evidences.map((e) => {
      if (e.id === target.id) return { ...e, folioOrder: orderB };
      if (e.id === neighbor.id) return { ...e, folioOrder: orderA };
      return e;
    });

    try {
      await saveAllEvidences(nextList);
      setEvidences(nextList);
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Gagal mengubah susunan folio.');
    }
  };

  const handleExportBackup = () => {
    try {
      const payload: BackupPayload = {
        app: 'MyGuruCemerlang',
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        profile,
        settings,
        evidences,
      };
      const json = JSON.stringify(payload, null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const dateTag = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.download = `Sandaran_MyGuruCemerlang_${dateTag}.mgc`;
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }, 1500);
      showNotice('success', 'Fail sandaran (.mgc) berjaya dieksport.');
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Gagal mengeksport fail sandaran.');
    }
  };

  const handleImportBackup = async (payload: BackupPayload) => {
    await replaceEntireWorkspace(payload.profile, payload.settings, payload.evidences);
    setProfile(payload.profile);
    setSettings(payload.settings);
    setEvidences(payload.evidences);
    await refreshHealth();
  };

  const handleLoadSampleData = async () => {
    try {
      const sampleEvidences = createSampleEvidences();
      await replaceEntireWorkspace(SAMPLE_PROFILE, DEFAULT_SETTINGS, sampleEvidences);
      setProfile(SAMPLE_PROFILE);
      setSettings(DEFAULT_SETTINGS);
      setEvidences(sampleEvidences);
      await refreshHealth();
      showNotice('success', 'Data contoh Guru Cemerlang berjaya dimuatkan.');
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Gagal memuatkan data contoh.');
    }
  };

  const handleClearAllData = async () => {
    try {
      await replaceEntireWorkspace(EMPTY_PROFILE, DEFAULT_SETTINGS, []);
      setProfile(EMPTY_PROFILE);
      setSettings(DEFAULT_SETTINGS);
      setEvidences([]);
      await refreshHealth();
      showNotice('success', 'Semua data tempatan telah dikosongkan.');
    } catch (err) {
      showNotice('error', err instanceof Error ? err.message : 'Gagal mengosongkan data.');
    }
  };

  const showFirstTimeSampleBanner =
    !isLoading && evidences.length === 0 && !profile.namaPenuh.trim();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col overflow-x-hidden">
      {/* Header Utama (Desktop: Kontrak 3-Zon, Telefon: Padat 52px) */}
      <header className="no-print sticky top-0 z-30 bg-[#1E3A8A] text-white border-b border-[#1E3A8A]">
        <div className="max-w-6xl mx-auto px-4 h-[52px] md:h-16 flex items-center justify-between gap-4 md:gap-8">
          {/* Zon 1: Nama Aplikasi */}
          <button
            type="button"
            onClick={() => setActiveTab('ringkasan')}
            className="text-base md:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 min-h-[44px] flex items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            MyGuruCemerlang
          </button>

          {/* Zon 2: Pautan Navigasi Desktop */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Navigasi Utama">
            {NAV_ITEMS.map(({ id, label }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`min-h-[44px] px-1 text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    isActive
                      ? 'border-[#D97706] text-white'
                      : 'border-transparent text-blue-100 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Zon 3: 1 Butang Tindakan Utama */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setIsFormOpen(true);
              }}
              className="min-h-[44px] px-3.5 md:px-4 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs md:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <FolderPlus className="w-4 h-4 shrink-0" />
              <span>+ Tambah Bukti</span>
            </button>
          </div>
        </div>
      </header>

      {/* Kandungan Utama */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-3.5 sm:px-6 pt-4 pb-24 md:pb-10 space-y-4 overflow-x-hidden">
        {/* Amaran Mod Incognito / Private */}
        {storageHealth.isLikelyPrivate && !settings.incognitoBannerDismissed && (
          <div
            role="alert"
            className="bg-amber-50 border border-amber-300 rounded-2xl p-3.5 sm:p-4 flex items-start justify-between gap-3"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <AlertTriangle className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-[#0F172A] space-y-0.5">
                <p className="font-bold text-[#B45309]">
                  Mod Pelayaran Peribadi / Storan Terhad Dikesan
                </p>
                <p className="text-slate-700 leading-relaxed">
                  Data yang disimpan dalam mod Incognito atau Private bersifat sementara dan boleh terpadam apabila tetingkap ditutup. Sila eksport fail sandaran (.mgc) sebelum menutup pelayar.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                handleSaveSettings({ ...settings, incognitoBannerDismissed: true })
              }
              aria-label="Tutup amaran mod peribadi"
              className="min-w-[44px] min-h-[44px] px-3 rounded-xl text-xs font-semibold text-[#B45309] hover:bg-amber-100 shrink-0"
            >
              Faham
            </button>
          </div>
        )}

        {/* Amaran Storan Hampir Penuh */}
        {storageHealth.isNearFull && (
          <div
            role="alert"
            className="bg-orange-50 border border-orange-300 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-[#C2410C] shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-[#0F172A]">
                <p className="font-bold text-[#C2410C]">Ruang Storan Pelayar Hampir Penuh</p>
                <p className="text-slate-700">
                  {storageHealth.estimatedText}. Sila muat turun fail sandaran dan padam kekal rekod di Tong Sampah.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleExportBackup}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C2410C] text-white text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Eksport Sandaran
            </button>
          </div>
        )}

        {/* Notis Maklum Balas Tindakan */}
        {notice && (
          <div
            role="status"
            className={`rounded-2xl p-3.5 border flex items-center justify-between gap-3 ${
              notice.type === 'error'
                ? 'bg-orange-50 border-orange-300 text-[#C2410C]'
                : 'bg-emerald-50 border-emerald-300 text-[#047857]'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0 text-sm font-semibold">
              {notice.type === 'error' ? (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span className="break-words">{notice.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Tutup mesej"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-black/5 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Kad Pengenalan Ringkas Kali Pertama (Muat Data Contoh) */}
        {showFirstTimeSampleBanner && (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-sm font-bold text-[#1E3A8A]">
                Selamat Datang ke MyGuruCemerlang
              </p>
              <p className="text-xs sm:text-sm text-slate-600">
                Ruang kerja anda masih kosong. Anda boleh terus menambah bukti sendiri atau memuatkan data contoh untuk menguji folio dan eksport Word/PDF.
              </p>
            </div>
            <button
              type="button"
              onClick={handleLoadSampleData}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#D97706] bg-amber-50 text-[#B45309] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-amber-100 transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>Muat Data Contoh</span>
            </button>
          </div>
        )}

        {/* Paparan Tab Aktif */}
        {isLoading ? (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-10 text-center text-sm text-slate-600">
            Memuatkan data tempatan MyGuruCemerlang...
          </div>
        ) : activeTab === 'ringkasan' ? (
          <DashboardTab
            profile={profile}
            settings={settings}
            evidences={evidences}
            onAddEvidence={() => {
              setEditingItem(null);
              setIsFormOpen(true);
            }}
            onNavigateTab={setActiveTab}
            onQuickBackup={handleExportBackup}
          />
        ) : activeTab === 'peti' ? (
          <EvidenceVaultTab
            evidences={evidences}
            onAddEvidence={() => {
              setEditingItem(null);
              setIsFormOpen(true);
            }}
            onViewEvidence={(item) => setViewingItem(item)}
            onEditEvidence={(item) => {
              setEditingItem(item);
              setIsFormOpen(true);
            }}
            onRequestSoftDelete={(item) => setPendingSoftDelete(item)}
            onRestoreEvidence={handleRestoreEvidence}
            onRequestPermanentDelete={(item) => setPendingPermDelete(item)}
            onRequestEmptyTrash={() => setConfirmEmptyTrash(true)}
          />
        ) : activeTab === 'folio' ? (
          <FolioBuilderTab
            profile={profile}
            settings={settings}
            evidences={evidences}
            onUpdateSettings={handleSaveSettings}
            onToggleInclude={handleToggleIncludeInFolio}
            onMoveItemInCategory={handleMoveItemInCategory}
            onNotify={showNotice}
          />
        ) : (
          <ProfileBackupTab
            profile={profile}
            settings={settings}
            evidences={evidences}
            storageHealth={storageHealth}
            onSaveProfile={handleSaveProfile}
            onSaveSettings={handleSaveSettings}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onLoadSampleData={handleLoadSampleData}
            onClearAllData={handleClearAllData}
            onRefreshStorageHealth={refreshHealth}
            onNotify={showNotice}
          />
        )}
      </main>

      {/* Bar Navigasi Bawah Melekat Untuk Skrin Telefon (4 Tab Utama) */}
      <nav
        aria-label="Navigasi Bawah Telefon"
        className="no-print md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E2E8F0] pb-safe"
      >
        <div className="grid grid-cols-4 h-[60px]">
          {NAV_ITEMS.map(({ id, shortLabel, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`relative min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 px-1 transition-colors ${
                  isActive ? 'text-[#1E3A8A] font-bold' : 'text-slate-500 font-medium'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-[#1E3A8A]"
                  />
                )}
                <Icon className={`w-5 h-5 ${isActive ? 'text-[#1E3A8A]' : 'text-slate-500'}`} />
                <span className="text-[11px] leading-tight truncate max-w-full">
                  {shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modal Tambah / Sunting Bukti */}
      <EvidenceFormModal
        open={isFormOpen}
        initialItem={editingItem}
        compressImages={settings.mampatGambar}
        onSave={handleSaveEvidence}
        onClose={() => {
          setIsFormOpen(false);
          setEditingItem(null);
        }}
      />

      {/* Modal Paparan Perincian Bukti */}
      <EvidenceDetailModal
        item={viewingItem}
        onClose={() => setViewingItem(null)}
        onEdit={(item) => {
          setEditingItem(item);
          setIsFormOpen(true);
        }}
        onRequestDelete={(item) => setPendingSoftDelete(item)}
      />

      {/* Dialog Pengesahan Alih ke Tong Sampah */}
      <ConfirmDialog
        open={Boolean(pendingSoftDelete)}
        title="Alih ke Tong Sampah?"
        description={
          pendingSoftDelete
            ? `Rekod "${pendingSoftDelete.tajuk}" akan dialihkan ke Tong Sampah dan dikeluarkan daripada Folio buat sementara. Anda masih boleh memulihkannya semula nanti.`
            : ''
        }
        confirmLabel="Ya, Alih ke Tong Sampah"
        tone="warning"
        onConfirm={handleConfirmSoftDelete}
        onCancel={() => setPendingSoftDelete(null)}
      />

      {/* Dialog Pengesahan Padam Kekal */}
      <ConfirmDialog
        open={Boolean(pendingPermDelete)}
        title="Padam Bukti Secara Kekal?"
        description={
          pendingPermDelete
            ? `Amaran: Rekod "${pendingPermDelete.tajuk}" beserta semua gambar lampirannya akan DIPADAM KEKAL daripada storan peranti dan tidak dapat dipulihkan lagi.`
            : ''
        }
        confirmLabel="Padam Kekal"
        tone="danger"
        onConfirm={handleConfirmPermanentDelete}
        onCancel={() => setPendingPermDelete(null)}
      />

      {/* Dialog Pengesahan Kosongkan Tong Sampah */}
      <ConfirmDialog
        open={confirmEmptyTrash}
        title="Kosongkan Semua Item Tong Sampah?"
        description="Semua bukti yang berada dalam Tong Sampah akan dipadam secara kekal daripada storan pelayar dan tidak boleh dipulihkan semula."
        confirmLabel="Kosongkan Tong Sampah"
        tone="danger"
        onConfirm={handleEmptyTrash}
        onCancel={() => setConfirmEmptyTrash(false)}
      />
    </div>
  );
}
