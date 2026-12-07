import React from 'react';
import { FileDown, FileText, Printer, X } from 'lucide-react';
import { GC_CATEGORIES } from '../data/categories';
import { ApplicantProfile, AppSettings, EvidenceItem } from '../types/gc';

interface FolioPrintPreviewModalProps {
  open: boolean;
  profile: ApplicantProfile;
  settings: AppSettings;
  selectedEvidences: EvidenceItem[];
  isExportingDocx: boolean;
  isExportingPdf: boolean;
  onClose: () => void;
  onExportDocx: () => void;
  onExportPdf: () => void;
}

export const FolioPrintPreviewModal: React.FC<FolioPrintPreviewModalProps> = ({
  open,
  profile,
  settings,
  selectedEvidences,
  isExportingDocx,
  isExportingPdf,
  onClose,
  onExportDocx,
  onExportPdf,
}) => {
  if (!open) return null;

  const ordered = [...selectedEvidences].sort((a, b) => a.folioOrder - b.folioOrder);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex flex-col overflow-x-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="folio-preview-title"
    >
      {/* Bar Kawalan Pratonton (Disembunyikan semasa cetakan) */}
      <div className="no-print bg-white border-b border-[#E2E8F0] px-4 py-3 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] text-sm font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-slate-100 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
            <span>Tutup</span>
          </button>
          <h2 id="folio-preview-title" className="text-sm sm:text-base font-bold text-[#0F172A] truncate">
            Pratonton Dokumen Folio
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 transition-colors"
          >
            <Printer className="w-4 h-4 text-[#1E3A8A]" />
            <span className="hidden sm:inline">Cetak</span>
          </button>
          <button
            type="button"
            onClick={onExportDocx}
            disabled={isExportingDocx}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#1E3A8A] bg-white text-[#1E3A8A] text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-blue-50 disabled:opacity-60 transition-colors"
          >
            <FileText className="w-4 h-4" />
            <span>{isExportingDocx ? 'Menjana...' : 'Word (.docx)'}</span>
          </button>
          <button
            type="button"
            onClick={onExportPdf}
            disabled={isExportingPdf}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#1E3A8A] text-white text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-[#1E40AF] disabled:opacity-60 transition-colors"
          >
            <FileDown className="w-4 h-4" />
            <span>{isExportingPdf ? 'Menjana...' : 'Muat Turun PDF'}</span>
          </button>
        </div>
      </div>

      {/* Kertas Pratonton A4 */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-6">
        <div className="print-only-container max-w-3xl mx-auto bg-white border border-[#E2E8F0] rounded-2xl shadow-sm p-5 sm:p-10 space-y-8">
          {/* Kepala Dokumen */}
          <header className="border-b-2 border-[#1E3A8A] pb-5 text-center space-y-2">
            <p className="text-xs font-bold tracking-wider uppercase text-[#B45309]">
              Dokumentasi Permohonan Guru Cemerlang
            </p>
            <h1 className="text-xl sm:text-2xl font-bold text-[#1E3A8A] break-words">
              {settings.tajukFolio || 'Folio Dokumentasi Permohonan Guru Cemerlang'}
            </h1>
            <p className="text-sm text-slate-600 tabular-nums">
              Tahun Sasaran {profile.tahunSasaran || new Date().getFullYear()} · {ordered.length} Bukti Terpilih
            </p>
          </header>

          {/* Maklumat Pemohon */}
          <section className="space-y-3 print-break-inside-avoid">
            <h3 className="text-base font-bold text-[#1E3A8A]">1. Maklumat Pemohon</h3>
            <div className="border border-[#E2E8F0] rounded-xl overflow-hidden text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2">
                {[
                  ['Nama Penuh', profile.namaPenuh || '-'],
                  ['Opsyen / Subjek', profile.opsyenSubjek || '-'],
                  ['Gred Semasa', profile.gredSemasa || '-'],
                  ['Gred Dipohon', profile.gredDipohon || '-'],
                  ['Nama Sekolah', profile.namaSekolah || '-'],
                  ['Daerah / Negeri', profile.daerahNegeri || '-'],
                  ['Tempoh Berkhidmat', profile.tempohBerkhidmat || '-'],
                  ['Tahun Sasaran', profile.tahunSasaran || '-'],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    className="p-3 border-b border-[#E2E8F0] sm:odd:border-r bg-white"
                  >
                    <p className="text-xs text-slate-500">{label}</p>
                    <p className="font-semibold text-[#0F172A] break-words">{val}</p>
                  </div>
                ))}
              </div>
            </div>
            {settings.catatanFolio && (
              <p className="text-xs sm:text-sm text-slate-600 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3">
                <strong className="text-[#0F172A]">Catatan Folio: </strong>
                {settings.catatanFolio}
              </p>
            )}
          </section>

          {/* Perincian Mengikut Bahagian */}
          <section className="space-y-6">
            <h3 className="text-base font-bold text-[#1E3A8A]">
              2. Susunan Bukti &amp; Lampiran Mengikut Kategori
            </h3>

            {GC_CATEGORIES.map((cat) => {
              const catItems = ordered.filter((e) => e.kategori === cat.id);
              if (catItems.length === 0) return null;

              return (
                <div key={cat.id} className="space-y-4">
                  <div className="px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-2">
                    <h4 className="text-sm sm:text-base font-bold text-[#B45309]">
                      {cat.kod}: {cat.label}
                    </h4>
                    <span className="text-xs font-bold text-[#B45309] tabular-nums shrink-0">
                      {catItems.length} item
                    </span>
                  </div>

                  <div className="space-y-5">
                    {catItems.map((item, idx) => (
                      <article
                        key={item.id}
                        className="border border-[#E2E8F0] rounded-xl p-4 space-y-3 print-break-inside-avoid"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                            <span className="font-bold text-[#1E3A8A] tabular-nums">
                              Item #{idx + 1}
                            </span>
                            <span className="tabular-nums">
                              Tarikh: {item.tarikh} · Tahun {item.tahun}
                            </span>
                          </div>
                          <h5 className="text-base font-bold text-[#0F172A] break-words">
                            {item.tajuk}
                          </h5>
                        </div>

                        <div className="text-sm text-slate-700 space-y-2">
                          <p className="leading-relaxed whitespace-pre-line">
                            <strong className="text-[#0F172A]">Ringkasan Pelaksanaan: </strong>
                            {item.ringkasan || '-'}
                          </p>
                          <p className="leading-relaxed text-[#047857] whitespace-pre-line">
                            <strong>Impak / Hasil: </strong>
                            {item.impak || '-'}
                          </p>
                        </div>

                        {item.lampiran.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                            {item.lampiran.map((att) => (
                              <figure
                                key={att.id}
                                className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-[#F8FAFC]"
                              >
                                <div className="h-48 w-full flex items-center justify-center p-2 bg-[#F8FAFC]">
                                  <img
                                    src={att.dataUrl}
                                    alt={att.name}
                                    className="max-h-full max-w-full object-contain"
                                  />
                                </div>
                                <figcaption className="px-2.5 py-1.5 bg-white border-t border-[#E2E8F0] text-[11px] text-slate-500 truncate text-center">
                                  {att.name}
                                </figcaption>
                              </figure>
                            ))}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              );
            })}
          </section>
        </div>
      </div>
    </div>
  );
};
