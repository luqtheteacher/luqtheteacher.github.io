import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Download,
  FileText,
  FolderPlus,
  HardDriveDownload,
  School,
  UserCheck,
} from 'lucide-react';
import { GC_CATEGORIES } from '../data/categories';
import { ApplicantProfile, AppSettings, AppTab, EvidenceItem } from '../types/gc';

interface DashboardTabProps {
  profile: ApplicantProfile;
  settings: AppSettings;
  evidences: EvidenceItem[];
  onAddEvidence: () => void;
  onNavigateTab: (tab: AppTab) => void;
  onQuickBackup: () => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  profile,
  settings,
  evidences,
  onAddEvidence,
  onNavigateTab,
  onQuickBackup,
}) => {
  const activeEvidences = evidences.filter((e) => !e.deletedAt);
  const minTarget = Math.max(1, settings.minEvidensPerKategori || 3);

  const categoryProgress = GC_CATEGORIES.map((cat) => {
    const count = activeEvidences.filter((e) => e.kategori === cat.id).length;
    const ratio = Math.min(1, count / minTarget);
    const percent = Math.round(ratio * 100);
    const isComplete = count >= minTarget;
    return { cat, count, percent, isComplete };
  });

  const overallPercent = Math.round(
    categoryProgress.reduce((acc, item) => acc + item.percent, 0) / GC_CATEGORIES.length
  );
  const totalTarget = minTarget * GC_CATEGORIES.length;
  const completedCategories = categoryProgress.filter((c) => c.isComplete).length;
  const folioReadyCount = activeEvidences.filter((e) => e.includedInFolio).length;

  const isProfileIncomplete = !profile.namaPenuh.trim() || !profile.namaSekolah.trim();

  // SVG Ring calculation
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (overallPercent / 100) * circumference;

  return (
    <div className="space-y-5 overflow-x-hidden">
      {/* Baris Utama Desktop 2 Kolum / Telefon 1 Kolum */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Kad Profil Ringkas Pemohon GC */}
        <section
          aria-labelledby="profil-ringkas-heading"
          className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#B45309] mb-1">
                  Profil Pemohon Guru Cemerlang
                </p>
                <h2
                  id="profil-ringkas-heading"
                  className="text-lg sm:text-xl font-bold text-[#0F172A] break-words"
                >
                  {profile.namaPenuh.trim() || 'Nama Pemohon Belum Diisi'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('profil')}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E2E8F0] text-[#1E3A8A] text-sm font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                {isProfileIncomplete ? 'Lengkapkan Profil' : 'Sunting Profil'}
              </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <dt className="text-xs text-slate-500 mb-0.5">Opsyen / Subjek</dt>
                <dd className="font-semibold text-[#0F172A] break-words">
                  {profile.opsyenSubjek.trim() || 'Belum ditetapkan'}
                </dd>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <dt className="text-xs text-slate-500 mb-0.5">Laluan Gred</dt>
                <dd className="font-semibold text-[#0F172A] tabular-nums">
                  {profile.gredSemasa || '-'} <span className="text-[#D97706]">→</span> {profile.gredDipohon || '-'}
                </dd>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <dt className="text-xs text-slate-500 mb-0.5 flex items-center gap-1.5">
                  <School className="w-3.5 h-3.5 text-[#1E3A8A]" />
                  <span>Nama Sekolah</span>
                </dt>
                <dd className="font-semibold text-[#0F172A] break-words">
                  {profile.namaSekolah.trim() || 'Belum ditetapkan'}
                </dd>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <dt className="text-xs text-slate-500 mb-0.5 flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-[#1E3A8A]" />
                  <span>Tempoh Berkhidmat &amp; Sasaran</span>
                </dt>
                <dd className="font-semibold text-[#0F172A] tabular-nums">
                  {profile.tempohBerkhidmat.trim() || '-'} · Tahun {profile.tahunSasaran || '-'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Butang Tindakan Pantas (>= 44px) */}
          <div className="mt-5 pt-4 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={onAddEvidence}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#1E3A8A] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#1E40AF] active:scale-[0.99] transition-all whitespace-nowrap"
            >
              <FolderPlus className="w-4 h-4 shrink-0" />
              <span>+ Tambah Bukti</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('folio')}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#1E3A8A] bg-white text-[#1E3A8A] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#1E3A8A]/5 transition-colors whitespace-nowrap"
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>Pratonton &amp; Eksport</span>
            </button>
            <button
              type="button"
              onClick={onQuickBackup}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-slate-100 transition-colors whitespace-nowrap"
            >
              <HardDriveDownload className="w-4 h-4 text-[#B45309] shrink-0" />
              <span>Sandaran Fail</span>
            </button>
          </div>
        </section>

        {/* Kad Penunjuk Peratus Kelengkapan Keseluruhan */}
        <section
          aria-labelledby="kelengkapan-heading"
          className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <p className="text-xs font-semibold text-[#B45309] mb-1">
                  Penunjuk Kecemerlangan Folio
                </p>
                <h2 id="kelengkapan-heading" className="text-lg font-bold text-[#0F172A]">
                  Kelengkapan Bukti
                </h2>
              </div>
              <Award className="w-6 h-6 text-[#D97706] shrink-0" />
            </div>

            <div className="flex items-center gap-5 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] mb-4">
              <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 92 92" aria-hidden="true">
                  <circle
                    cx="46"
                    cy="46"
                    r={radius}
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="8"
                  />
                  <circle
                    cx="46"
                    cy="46"
                    r={radius}
                    fill="none"
                    stroke="#D97706"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <span className="absolute text-xl font-bold text-[#0F172A] tabular-nums">
                  {overallPercent}%
                </span>
              </div>

              <div className="min-w-0 space-y-1.5">
                <p className="text-sm font-bold text-[#0F172A] tabular-nums">
                  {activeEvidences.length} daripada {totalTarget} bukti sasaran
                </p>
                <p className="text-xs text-slate-600 leading-relaxed tabular-nums">
                  {completedCategories} daripada {GC_CATEGORIES.length} bahagian mencapai sasaran minimum ({minTarget} bukti/kategori).
                </p>
                <p className="text-xs font-semibold text-[#1E3A8A] tabular-nums">
                  {folioReadyCount} bukti sedia dalam penyusun folio
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('peti')}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm font-semibold text-[#0F172A] inline-flex items-center justify-between hover:bg-slate-100 transition-colors"
          >
            <span>Lihat Semua Rekod di Peti Bukti</span>
            <ArrowRight className="w-4 h-4 text-[#1E3A8A]" />
          </button>
        </section>
      </div>

      {/* Pecahan Kelengkapan Mengikut 5 Kategori GC */}
      <section
        aria-labelledby="kategori-kemajuan-heading"
        className="bg-white border border-[#E2E8F0] rounded-2xl p-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h2 id="kategori-kemajuan-heading" className="text-base sm:text-lg font-bold text-[#0F172A]">
              Kemajuan Mengikut Bahagian Dokumentasi GC
            </h2>
            <p className="text-xs text-slate-500">
              Sasaran semasa: sekurang-kurangnya {minTarget} bukti setiap bahagian (boleh diubah dalam Tetapan).
            </p>
          </div>
          <span className="text-xs font-semibold text-[#B45309] tabular-nums">
            {overallPercent}% Keseluruhan
          </span>
        </div>

        <div className="space-y-4">
          {categoryProgress.map(({ cat, count, percent, isComplete }) => (
            <div key={cat.id} className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-xs font-bold text-[#1E3A8A] mr-2">{cat.kod}</span>
                  <span className="text-sm font-semibold text-[#0F172A] break-words">
                    {cat.label}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0 text-xs font-semibold tabular-nums">
                  <span className="text-slate-600">
                    {count}/{minTarget} ({percent}%)
                  </span>
                  {isComplete ? (
                    <span className="inline-flex items-center gap-1 text-[#047857]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Lengkap
                    </span>
                  ) : (
                    <span className="text-[#B45309]">Belum Lengkap</span>
                  )}
                </div>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${percent}%`,
                    backgroundColor: isComplete ? '#047857' : '#D97706',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Peringatan Mesra Offline */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-sm font-semibold text-[#0F172A]">
            Simpanan Luar Talian &amp; Eksport Dokumen
          </p>
          <p className="text-xs text-slate-600">
            Semua rekod dan lampiran gambar disimpan secara tempatan dalam peranti ini. Buat sandaran fail secara berkala sebelum menukar peranti.
          </p>
        </div>
        <button
          type="button"
          onClick={onQuickBackup}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-[#1E3A8A] inline-flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Muat Turun Sandaran</span>
        </button>
      </div>
    </div>
  );
};
