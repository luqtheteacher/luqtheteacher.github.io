import React, { useEffect, useState } from 'react';
import { ImagePlus, Trash2, X } from 'lucide-react';
import { GC_CATEGORIES } from '../data/categories';
import { EvidenceAttachment, EvidenceCategory, EvidenceItem } from '../types/gc';
import { formatBytes, processImageFile } from '../utils/imageUtils';

interface EvidenceFormModalProps {
  open: boolean;
  initialItem: EvidenceItem | null;
  compressImages: boolean;
  onSave: (payload: {
    id?: string;
    tajuk: string;
    kategori: EvidenceCategory;
    tarikh: string;
    tahun: number;
    ringkasan: string;
    impak: string;
    lampiran: EvidenceAttachment[];
    includedInFolio: boolean;
  }) => Promise<void>;
  onClose: () => void;
}

export const EvidenceFormModal: React.FC<EvidenceFormModalProps> = ({
  open,
  initialItem,
  compressImages,
  onSave,
  onClose,
}) => {
  const [tajuk, setTajuk] = useState('');
  const [kategori, setKategori] = useState<EvidenceCategory>('pdpc');
  const [tarikh, setTarikh] = useState('');
  const [tahun, setTahun] = useState<number>(new Date().getFullYear());
  const [ringkasan, setRingkasan] = useState('');
  const [impak, setImpak] = useState('');
  const [lampiran, setLampiran] = useState<EvidenceAttachment[]>([]);
  const [includedInFolio, setIncludedInFolio] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [isProcessingImg, setIsProcessingImg] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initialItem) {
      setTajuk(initialItem.tajuk);
      setKategori(initialItem.kategori);
      setTarikh(initialItem.tarikh);
      setTahun(initialItem.tahun);
      setRingkasan(initialItem.ringkasan);
      setImpak(initialItem.impak);
      setLampiran(initialItem.lampiran || []);
      setIncludedInFolio(initialItem.includedInFolio);
    } else {
      const today = new Date().toISOString().slice(0, 10);
      setTajuk('');
      setKategori('pdpc');
      setTarikh(today);
      setTahun(new Date().getFullYear());
      setRingkasan('');
      setImpak('');
      setLampiran([]);
      setIncludedInFolio(true);
    }
    setErrorMsg('');
    setIsSaving(false);
  }, [open, initialItem]);

  if (!open) return null;

  const handleDateChange = (val: string) => {
    setTarikh(val);
    const parsedYear = Number(val.slice(0, 4));
    if (parsedYear >= 2000 && parsedYear <= 2100) {
      setTahun(parsedYear);
    }
  };

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setErrorMsg('');
    setIsProcessingImg(true);
    try {
      const newAttachments: EvidenceAttachment[] = [];
      for (const file of Array.from(files)) {
        const processed = await processImageFile(file, compressImages);
        newAttachments.push(processed);
      }
      setLampiran((prev) => [...prev, ...newAttachments]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memproses gambar lampiran.');
    } finally {
      setIsProcessingImg(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!tajuk.trim()) {
      setErrorMsg('Sila masukkan tajuk bukti terlebih dahulu.');
      return;
    }
    if (!tarikh) {
      setErrorMsg('Sila pilih tarikh pelaksanaan.');
      return;
    }
    if (!ringkasan.trim()) {
      setErrorMsg('Sila isi ringkasan pelaksanaan bukti.');
      return;
    }

    setIsSaving(true);
    try {
      await onSave({
        id: initialItem?.id,
        tajuk: tajuk.trim(),
        kategori,
        tarikh,
        tahun: Number(tahun) || new Date().getFullYear(),
        ringkasan: ringkasan.trim(),
        impak: impak.trim(),
        lampiran,
        includedInFolio,
      });
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan rekod bukti.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/55 backdrop-blur-xs p-0 sm:p-4 overflow-x-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="evidence-form-title"
    >
      <div className="w-full sm:max-w-xl bg-white border border-[#E2E8F0] rounded-t-3xl sm:rounded-2xl shadow-xl flex flex-col max-h-[92dvh] overflow-x-hidden">
        {/* Header Modal */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#E2E8F0] shrink-0">
          <h2 id="evidence-form-title" className="text-lg font-bold text-[#0F172A]">
            {initialItem ? 'Sunting Rekod Bukti' : 'Tambah Bukti Baharu'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup borang"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-[#0F172A] hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Kandungan Borang */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto overflow-x-hidden px-5 py-4 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-orange-50 border border-orange-200 text-sm text-[#C2410C] font-medium">
              {errorMsg}
            </div>
          )}

          <div>
            <label htmlFor="ev-tajuk" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
              Tajuk Bukti <span className="text-[#C2410C]">*</span>
            </label>
            <input
              id="ev-tajuk"
              type="text"
              value={tajuk}
              onChange={(e) => setTajuk(e.target.value)}
              placeholder="Contoh: Pencerapan PdPC Inkuiri Tingkatan 4"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] text-base focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ev-kategori" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                Kategori GC <span className="text-[#C2410C]">*</span>
              </label>
              <select
                id="ev-kategori"
                value={kategori}
                onChange={(e) => setKategori(e.target.value as EvidenceCategory)}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] text-base focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
              >
                {GC_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.kod} — {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ev-tarikh" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                  Tarikh <span className="text-[#C2410C]">*</span>
                </label>
                <input
                  id="ev-tarikh"
                  type="date"
                  value={tarikh}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] text-base focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                />
              </div>
              <div>
                <label htmlFor="ev-tahun" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                  Tahun
                </label>
                <input
                  id="ev-tahun"
                  type="number"
                  min={2000}
                  max={2100}
                  value={tahun}
                  onChange={(e) => setTahun(Number(e.target.value) || new Date().getFullYear())}
                  className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="ev-ringkasan" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
              Ringkasan Pelaksanaan <span className="text-[#C2410C]">*</span>
            </label>
            <textarea
              id="ev-ringkasan"
              rows={3}
              value={ringkasan}
              onChange={(e) => setRingkasan(e.target.value)}
              placeholder="Nyatakan aktiviti, kaedah pedagogi, atau langkah pelaksanaan utama..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] text-base focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
            />
          </div>

          <div>
            <label htmlFor="ev-impak" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
              Impak / Hasil Keberkesanan
            </label>
            <textarea
              id="ev-impak"
              rows={2}
              value={impak}
              onChange={(e) => setImpak(e.target.value)}
              placeholder="Contoh: Peningkatan skor murid sebanyak 18%, anugerah negeri, atau penglibatan 12 guru..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] text-base focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
            />
          </div>

          {/* Lampiran Gambar */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-sm font-semibold text-[#0F172A]">
                Lampiran Gambar ({lampiran.length})
              </span>
              <label className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#1E3A8A] text-[#1E3A8A] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer hover:bg-[#1E3A8A]/5 transition-colors">
                <ImagePlus className="w-4 h-4 shrink-0" />
                <span>{isProcessingImg ? 'Memproses...' : 'Pilih Gambar'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={isProcessingImg}
                  onChange={handleFilePick}
                  className="sr-only"
                />
              </label>
            </div>

            {lampiran.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {lampiran.map((att) => (
                  <div
                    key={att.id}
                    className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-[#F8FAFC]"
                  >
                    <div className="h-40 w-full bg-[#F8FAFC] flex items-center justify-center p-2 border-b border-[#E2E8F0]">
                      <img
                        src={att.dataUrl}
                        alt={att.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-white">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#0F172A] truncate">{att.name}</p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          {formatBytes(att.sizeBytes)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setLampiran((prev) => prev.filter((a) => a.id !== att.id))}
                        aria-label={`Buang lampiran ${att.name}`}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#C2410C] hover:bg-orange-50 transition-colors shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 bg-[#F8FAFC] border border-dashed border-[#CBD5E1] rounded-xl p-3">
                Tiada gambar dilampirkan. Anda boleh memuat naik foto pencerapan, sijil, atau hasil kerja murid (JPG/PNG/WebP).
              </p>
            )}
          </div>

          <label className="flex items-center gap-3 min-h-[44px] p-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] cursor-pointer">
            <input
              type="checkbox"
              checked={includedInFolio}
              onChange={(e) => setIncludedInFolio(e.target.checked)}
              className="w-5 h-5 accent-[#1E3A8A] rounded shrink-0"
            />
            <span className="text-sm font-medium text-[#0F172A]">
              Sertakan bukti ini secara automatik dalam Penyusun Folio &amp; Eksport
            </span>
          </label>

          {/* Footer sticky dalam borang */}
          <div className="pt-2 pb-safe flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] text-sm font-semibold hover:bg-slate-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving || isProcessingImg}
              className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1E3A8A] text-white text-sm font-semibold hover:bg-[#1E40AF] disabled:opacity-60 transition-colors"
            >
              {isSaving ? 'Menyimpan...' : initialItem ? 'Simpan Perubahan' : 'Simpan Bukti'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
