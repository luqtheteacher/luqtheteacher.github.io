import React, { useMemo, useState } from 'react';
import {
  Edit3,
  Eye,
  FolderPlus,
  Image as ImageIcon,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { CATEGORY_MAP, GC_CATEGORIES } from '../data/categories';
import { EvidenceCategory, EvidenceItem } from '../types/gc';

interface EvidenceVaultTabProps {
  evidences: EvidenceItem[];
  onAddEvidence: () => void;
  onViewEvidence: (item: EvidenceItem) => void;
  onEditEvidence: (item: EvidenceItem) => void;
  onRequestSoftDelete: (item: EvidenceItem) => void;
  onRestoreEvidence: (item: EvidenceItem) => void;
  onRequestPermanentDelete: (item: EvidenceItem) => void;
  onRequestEmptyTrash: () => void;
}

export const EvidenceVaultTab: React.FC<EvidenceVaultTabProps> = ({
  evidences,
  onAddEvidence,
  onViewEvidence,
  onEditEvidence,
  onRequestSoftDelete,
  onRestoreEvidence,
  onRequestPermanentDelete,
  onRequestEmptyTrash,
}) => {
  const [viewMode, setViewMode] = useState<'aktif' | 'sampah'>('aktif');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<'all' | EvidenceCategory>('all');
  const [filterYear, setFilterYear] = useState<'all' | string>('all');

  const activeItems = useMemo(() => evidences.filter((e) => !e.deletedAt), [evidences]);
  const trashItems = useMemo(() => evidences.filter((e) => Boolean(e.deletedAt)), [evidences]);

  const availableYears = useMemo(() => {
    const years = Array.from(new Set(activeItems.map((e) => String(e.tahun)))).sort((a, b) =>
      b.localeCompare(a)
    );
    return years;
  }, [activeItems]);

  const filteredActive = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeItems.filter((item) => {
      if (filterCategory !== 'all' && item.kategori !== filterCategory) return false;
      if (filterYear !== 'all' && String(item.tahun) !== filterYear) return false;
      if (!q) return true;
      const catLabel = CATEGORY_MAP[item.kategori].label.toLowerCase();
      return (
        item.tajuk.toLowerCase().includes(q) ||
        item.ringkasan.toLowerCase().includes(q) ||
        item.impak.toLowerCase().includes(q) ||
        catLabel.includes(q)
      );
    });
  }, [activeItems, filterCategory, filterYear, searchQuery]);

  return (
    <div className="space-y-4 overflow-x-hidden">
      {/* Bar Kawalan Atas: Penukar Bukti Aktif / Tong Sampah + Tambah Bukti */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          className="inline-flex p-1 rounded-xl bg-slate-200/70 border border-[#E2E8F0] w-full sm:w-auto"
          role="tablist"
          aria-label="Paparan Peti Bukti"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'aktif'}
            onClick={() => setViewMode('aktif')}
            className={`flex-1 sm:flex-none min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold transition-colors tabular-nums whitespace-nowrap ${
              viewMode === 'aktif'
                ? 'bg-[#1E3A8A] text-white shadow-xs'
                : 'text-[#0F172A] hover:bg-white/60'
            }`}
          >
            Bukti Aktif ({activeItems.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'sampah'}
            onClick={() => setViewMode('sampah')}
            className={`flex-1 sm:flex-none min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold transition-colors tabular-nums whitespace-nowrap ${
              viewMode === 'sampah'
                ? 'bg-[#C2410C] text-white shadow-xs'
                : 'text-[#0F172A] hover:bg-white/60'
            }`}
          >
            Tong Sampah ({trashItems.length})
          </button>
        </div>

        {viewMode === 'aktif' ? (
          <button
            type="button"
            onClick={onAddEvidence}
            className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1E3A8A] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#1E40AF] transition-colors whitespace-nowrap"
          >
            <FolderPlus className="w-4 h-4 shrink-0" />
            <span>+ Tambah Bukti</span>
          </button>
        ) : (
          trashItems.length > 0 && (
            <button
              type="button"
              onClick={onRequestEmptyTrash}
              className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl border border-orange-300 bg-orange-50 text-[#C2410C] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-orange-100 transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-4 h-4 shrink-0" />
              <span>Kosongkan Tong Sampah</span>
            </button>
          )
        )}
      </div>

      {viewMode === 'aktif' ? (
        <>
          {/* Bar Carian & Tapisan */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-3.5 sm:p-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari tajuk bukti, ringkasan atau impak..."
                aria-label="Cari bukti"
                className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] text-base focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="filter-kategori" className="block text-xs font-semibold text-slate-600 mb-1">
                  Tapis Kategori
                </label>
                <select
                  id="filter-kategori"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value as 'all' | EvidenceCategory)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] text-base focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                >
                  <option value="all">Semua Kategori ({activeItems.length})</option>
                  {GC_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.kod} — {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="filter-tahun" className="block text-xs font-semibold text-slate-600 mb-1">
                  Tapis Tahun
                </label>
                <select
                  id="filter-tahun"
                  value={filterYear}
                  onChange={(e) => setFilterYear(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                >
                  <option value="all">Semua Tahun</option>
                  {availableYears.map((yr) => (
                    <option key={yr} value={yr}>
                      Tahun {yr}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Senarai Kad Bukti */}
          {filteredActive.length === 0 ? (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 text-center space-y-3">
              <p className="text-base font-bold text-[#0F172A]">
                {activeItems.length === 0
                  ? 'Peti Bukti Masih Kosong'
                  : 'Tiada Rekod Sepadan Dengan Carian'}
              </p>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                {activeItems.length === 0
                  ? 'Mulakan dengan menambah bukti PdPC, inovasi, pencapaian murid, bimbingan, atau sumbangan anda.'
                  : 'Cuba ubah kata kunci carian atau tetapkan semula penapis kategori dan tahun.'}
              </p>
              {activeItems.length === 0 && (
                <button
                  type="button"
                  onClick={onAddEvidence}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1E3A8A] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#1E40AF] transition-colors"
                >
                  <FolderPlus className="w-4 h-4" />
                  <span>Tambah Bukti Pertama</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredActive.map((item) => {
                const cat = CATEGORY_MAP[item.kategori];
                const firstImg = item.lampiran[0];

                return (
                  <article
                    key={item.id}
                    className="bg-white border border-[#E2E8F0] rounded-2xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2.5">
                      {/* Kicker Teks Bersih Tanpa Pill Bertindih */}
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-[#B45309] truncate">
                          {cat.kod} · {cat.shortLabel}
                        </span>
                        <span className="text-slate-500 tabular-nums shrink-0">
                          {item.tarikh}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-[#0F172A] leading-snug break-words">
                        {item.tajuk}
                      </h3>

                      <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                        {item.ringkasan}
                      </p>

                      {item.impak && (
                        <p className="text-xs font-medium text-[#047857] line-clamp-2">
                          Impak: {item.impak}
                        </p>
                      )}

                      {/* Bingkai Gambar Kemas object-contain */}
                      {firstImg && (
                        <div className="h-40 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2 flex items-center justify-center relative">
                          <img
                            src={firstImg.dataUrl}
                            alt={firstImg.name}
                            className="max-h-full max-w-full object-contain"
                          />
                          {item.lampiran.length > 1 && (
                            <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-slate-900/75 text-white text-[11px] font-semibold tabular-nums inline-flex items-center gap-1">
                              <ImageIcon className="w-3 h-3" />
                              +{item.lampiran.length - 1}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Bar Tindakan Sentuhan >= 44px */}
                    <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-500 truncate">
                        {item.lampiran.length > 0
                          ? `${item.lampiran.length} lampiran`
                          : 'Tiada lampiran'}
                      </span>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onViewEvidence(item)}
                          aria-label={`Lihat bukti ${item.tajuk}`}
                          className="min-w-[44px] min-h-[44px] px-3 rounded-xl border border-[#E2E8F0] text-[#0F172A] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-slate-50 transition-colors"
                        >
                          <Eye className="w-4 h-4 text-[#1E3A8A]" />
                          <span>Lihat</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditEvidence(item)}
                          aria-label={`Sunting bukti ${item.tajuk}`}
                          className="min-w-[44px] min-h-[44px] px-3 rounded-xl border border-[#E2E8F0] text-[#1E3A8A] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-blue-50 transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                          <span className="hidden sm:inline">Sunting</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRequestSoftDelete(item)}
                          aria-label={`Alih ${item.tajuk} ke Tong Sampah`}
                          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-orange-200 text-[#C2410C] hover:bg-orange-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      ) : (
        /* Paparan Tong Sampah */
        <div className="space-y-3">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs sm:text-sm text-[#B45309]">
            Item dalam Tong Sampah tidak dimasukkan ke dalam Folio. Anda boleh memulihkan semula bukti atau memadamkannya secara kekal untuk menjimatkan ruang storan.
          </div>

          {trashItems.length === 0 ? (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 text-center">
              <p className="text-base font-bold text-[#0F172A] mb-1">Tong Sampah Kosong</p>
              <p className="text-sm text-slate-600">
                Tiada rekod bukti yang dipadam buat masa ini.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {trashItems.map((item) => {
                const cat = CATEGORY_MAP[item.kategori];
                return (
                  <div
                    key={item.id}
                    className="bg-white border border-[#E2E8F0] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-xs font-semibold text-slate-500">
                        {cat.kod} · {cat.shortLabel} · Dipadam pada{' '}
                        <span className="tabular-nums">
                          {item.deletedAt ? item.deletedAt.slice(0, 10) : '-'}
                        </span>
                      </p>
                      <h3 className="text-base font-bold text-[#0F172A] break-words">
                        {item.tajuk}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-1">{item.ringkasan}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onRestoreEvidence(item)}
                        className="flex-1 sm:flex-none min-h-[44px] px-4 py-2 rounded-xl border border-[#047857] text-[#047857] text-sm font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-emerald-50 transition-colors whitespace-nowrap"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Pulihkan</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestPermanentDelete(item)}
                        className="flex-1 sm:flex-none min-h-[44px] px-4 py-2 rounded-xl bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#9A3412] transition-colors whitespace-nowrap"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Padam Kekal</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
