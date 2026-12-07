import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  FileDown,
  FileText,
} from 'lucide-react';
import { GC_CATEGORIES } from '../data/categories';
import { exportFolioDocx, exportFolioPdf } from '../services/exporter';
import { ApplicantProfile, AppSettings, EvidenceItem } from '../types/gc';
import { FolioPrintPreviewModal } from './FolioPrintPreviewModal';

interface FolioBuilderTabProps {
  profile: ApplicantProfile;
  settings: AppSettings;
  evidences: EvidenceItem[];
  onUpdateSettings: (next: AppSettings) => Promise<void>;
  onToggleInclude: (id: string) => Promise<void>;
  onMoveItemInCategory: (id: string, direction: 'up' | 'down') => Promise<void>;
  onNotify: (type: 'success' | 'error', text: string) => void;
}

export const FolioBuilderTab: React.FC<FolioBuilderTabProps> = ({
  profile,
  settings,
  evidences,
  onUpdateSettings,
  onToggleInclude,
  onMoveItemInCategory,
  onNotify,
}) => {
  const [isExportingDocx, setIsExportingDocx] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const activeEvidences = evidences
    .filter((e) => !e.deletedAt)
    .sort((a, b) => a.folioOrder - b.folioOrder);
  const selectedForFolio = activeEvidences.filter((e) => e.includedInFolio);
  const minTarget = Math.max(1, settings.minEvidensPerKategori || 3);

  const checklist = GC_CATEGORIES.map((cat) => {
    const selectedCount = selectedForFolio.filter((e) => e.kategori === cat.id).length;
    const totalAvailable = activeEvidences.filter((e) => e.kategori === cat.id).length;
    const isComplete = selectedCount >= minTarget;
    return { cat, selectedCount, totalAvailable, isComplete };
  });

  const completedSections = checklist.filter((c) => c.isComplete).length;

  const handleExportDocx = async () => {
    if (selectedForFolio.length === 0) {
      onNotify('error', 'Sila tandakan sekurang-kurangnya satu bukti dalam Folio sebelum eksport .docx.');
      return;
    }
    setIsExportingDocx(true);
    try {
      await exportFolioDocx(profile, settings, selectedForFolio);
      onNotify('success', 'Dokumen Word (.docx) berjaya dijana dan dimuat turun.');
    } catch (err) {
      onNotify(
        'error',
        err instanceof Error ? err.message : 'Gagal menjana dokumen Word (.docx).'
      );
    } finally {
      setIsExportingDocx(false);
    }
  };

  const handleExportPdf = async () => {
    if (selectedForFolio.length === 0) {
      onNotify('error', 'Sila tandakan sekurang-kurangnya satu bukti dalam Folio sebelum eksport PDF.');
      return;
    }
    setIsExportingPdf(true);
    try {
      await exportFolioPdf(profile, settings, selectedForFolio);
      onNotify('success', 'Dokumen PDF berjaya dijana dan dimuat turun.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal menjana dokumen PDF.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="space-y-5 overflow-x-hidden">
      {/* Tetapan Tajuk Folio & Butang Eksport Utama */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[#B45309]">Penyusunan &amp; Dokumentasi Rasmi</p>
            <h2 className="text-lg font-bold text-[#0F172A]">Penyusun Folio &amp; Eksport</h2>
          </div>
          <span className="text-xs font-semibold text-[#1E3A8A] tabular-nums">
            {selectedForFolio.length} bukti dipilih · {completedSections}/{GC_CATEGORIES.length} bahagian lengkap
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="folio-title-input" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
              Tajuk Muka Hadapan Folio
            </label>
            <input
              id="folio-title-input"
              type="text"
              value={settings.tajukFolio}
              onChange={(e) => onUpdateSettings({ ...settings, tajukFolio: e.target.value })}
              placeholder="Folio Dokumentasi Permohonan Guru Cemerlang"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] text-base focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:bg-white"
            />
          </div>

          <div>
            <label htmlFor="folio-note-input" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
              Catatan Ringkas Folio
            </label>
            <input
              id="folio-note-input"
              type="text"
              value={settings.catatanFolio}
              onChange={(e) => onUpdateSettings({ ...settings, catatanFolio: e.target.value })}
              placeholder="Nota pembukaan atau rujukan panel penilai..."
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] text-base focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            disabled={selectedForFolio.length === 0}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-slate-100 disabled:opacity-50 transition-colors"
          >
            <Eye className="w-4 h-4 text-[#1E3A8A]" />
            <span>Pratonton Cetak</span>
          </button>
          <button
            type="button"
            onClick={handleExportDocx}
            disabled={isExportingDocx || selectedForFolio.length === 0}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#1E3A8A] bg-white text-[#1E3A8A] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-blue-50 disabled:opacity-50 transition-colors"
          >
            <FileText className="w-4 h-4" />
            <span>{isExportingDocx ? 'Menjana .docx...' : 'Muat Turun Word (.docx)'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={isExportingPdf || selectedForFolio.length === 0}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1E3A8A] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#1E40AF] disabled:opacity-50 transition-colors"
          >
            <FileDown className="w-4 h-4" />
            <span>{isExportingPdf ? 'Menjana PDF...' : 'Muat Turun PDF'}</span>
          </button>
        </div>
      </section>

      {/* Senarai Semak Kelengkapan Mengikut Bahagian */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
        <h3 className="text-base font-bold text-[#0F172A]">
          Senarai Semak Kelengkapan Bahagian
        </h3>
        <div className="divide-y divide-[#E2E8F0]">
          {checklist.map(({ cat, selectedCount, totalAvailable, isComplete }) => (
            <div
              key={cat.id}
              className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#0F172A] break-words">
                  <span className="text-[#1E3A8A] mr-1.5">{cat.kod}:</span>
                  {cat.label}
                </p>
                <p className="text-xs text-slate-500 tabular-nums">
                  {selectedCount} dipilih ke folio (daripada {totalAvailable} bukti aktif)
                </p>
              </div>
              <div className="shrink-0">
                {isComplete ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#047857]">
                    <CheckCircle2 className="w-4 h-4" />
                    Lengkap / Sedia
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B45309] tabular-nums">
                    <AlertCircle className="w-4 h-4" />
                    Kurang {Math.max(0, minTarget - selectedCount)} item lagi
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Penyusun Turutan Mengikut Seksyen */}
      <section className="space-y-4">
        <div>
          <h3 className="text-base font-bold text-[#0F172A]">
            Susun Turutan Bukti Dalam Folio
          </h3>
          <p className="text-xs text-slate-600">
            Tandakan bukti yang ingin disertakan dan gunakan butang anak panah untuk mengubah susunan dalam setiap bahagian.
          </p>
        </div>

        {activeEvidences.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 text-center text-sm text-slate-600">
            Tiada bukti aktif lagi. Sila tambah bukti terlebih dahulu di tab Peti Bukti.
          </div>
        ) : (
          GC_CATEGORIES.map((cat) => {
            const items = activeEvidences.filter((e) => e.kategori === cat.id);
            return (
              <div
                key={cat.id}
                className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden"
              >
                <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-[#0F172A] break-words">
                    <span className="text-[#B45309] mr-1.5">{cat.kod}</span>
                    {cat.label}
                  </h4>
                  <span className="text-xs font-semibold text-slate-600 tabular-nums shrink-0">
                    {items.filter((i) => i.includedInFolio).length}/{items.length} dipilih
                  </span>
                </div>

                {items.length === 0 ? (
                  <p className="p-4 text-xs text-slate-500">
                    Tiada rekod bukti bagi bahagian ini lagi.
                  </p>
                ) : (
                  <div className="divide-y divide-[#E2E8F0]">
                    {items.map((item, idx) => (
                      <div
                        key={item.id}
                        className="p-3.5 sm:px-4 flex items-center justify-between gap-3"
                      >
                        <label className="flex items-start gap-3 min-w-0 flex-1 cursor-pointer min-h-[44px] py-1">
                          <input
                            type="checkbox"
                            checked={item.includedInFolio}
                            onChange={() => onToggleInclude(item.id)}
                            className="w-5 h-5 mt-0.5 accent-[#1E3A8A] rounded shrink-0"
                          />
                          <div className="min-w-0">
                            <p
                              className={`text-sm font-semibold break-words ${
                                item.includedInFolio ? 'text-[#0F172A]' : 'text-slate-400 line-through'
                              }`}
                            >
                              {item.tajuk}
                            </p>
                            <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                              {item.tarikh} · {item.lampiran.length} lampiran gambar
                            </p>
                          </div>
                        </label>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => onMoveItemInCategory(item.id, 'up')}
                            aria-label={`Naikkan ${item.tajuk}`}
                            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[#E2E8F0] text-[#0F172A] hover:bg-slate-50 disabled:opacity-35 transition-colors"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === items.length - 1}
                            onClick={() => onMoveItemInCategory(item.id, 'down')}
                            aria-label={`Turunkan ${item.tajuk}`}
                            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[#E2E8F0] text-[#0F172A] hover:bg-slate-50 disabled:opacity-35 transition-colors"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>

      <FolioPrintPreviewModal
        open={previewOpen}
        profile={profile}
        settings={settings}
        selectedEvidences={selectedForFolio}
        isExportingDocx={isExportingDocx}
        isExportingPdf={isExportingPdf}
        onClose={() => setPreviewOpen(false)}
        onExportDocx={handleExportDocx}
        onExportPdf={handleExportPdf}
      />
    </div>
  );
};
