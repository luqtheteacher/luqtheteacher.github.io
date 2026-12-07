import React from 'react';
import { Calendar, Edit3, Trash2, X } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { EvidenceItem } from '../types/gc';
import { formatBytes } from '../utils/imageUtils';

interface EvidenceDetailModalProps {
  item: EvidenceItem | null;
  onClose: () => void;
  onEdit: (item: EvidenceItem) => void;
  onRequestDelete: (item: EvidenceItem) => void;
}

export const EvidenceDetailModal: React.FC<EvidenceDetailModalProps> = ({
  item,
  onClose,
  onEdit,
  onRequestDelete,
}) => {
  if (!item) return null;

  const cat = CATEGORY_MAP[item.kategori];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/55 backdrop-blur-xs p-0 sm:p-4 overflow-x-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="evidence-detail-title"
    >
      <div className="w-full sm:max-w-xl bg-white border border-[#E2E8F0] rounded-t-3xl sm:rounded-2xl shadow-xl flex flex-col max-h-[90dvh] overflow-x-hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[#E2E8F0] shrink-0">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#B45309] truncate">
              {cat.kod} · {cat.label}
            </p>
            <h2 id="evidence-detail-title" className="text-base sm:text-lg font-bold text-[#0F172A] truncate">
              {item.tajuk}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup paparan bukti"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-[#0F172A] hover:bg-slate-100 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden px-5 py-4 space-y-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Calendar className="w-3.5 h-3.5 text-[#1E3A8A]" />
              {item.tarikh} ({item.tahun})
            </span>
            <span aria-hidden="true">·</span>
            <span className={item.includedInFolio ? 'text-[#047857] font-semibold' : 'text-slate-500'}>
              {item.includedInFolio ? 'Disertakan dalam Folio' : 'Belum dimasukkan ke Folio'}
            </span>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Ringkasan Pelaksanaan
            </h3>
            <p className="text-sm text-[#0F172A] leading-relaxed whitespace-pre-line">
              {item.ringkasan || '-'}
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Impak &amp; Hasil Keberkesanan
            </h3>
            <p className="text-sm text-[#047857] font-medium leading-relaxed whitespace-pre-line">
              {item.impak || 'Tiada catatan impak direkodkan.'}
            </p>
          </div>

          {item.lampiran.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Lampiran Bergambar ({item.lampiran.length})
              </h3>
              <div className="space-y-3">
                {item.lampiran.map((att) => (
                  <figure
                    key={att.id}
                    className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-[#F8FAFC]"
                  >
                    <div className="w-full max-h-72 min-h-[160px] flex items-center justify-center p-2 bg-[#F8FAFC]">
                      <img
                        src={att.dataUrl}
                        alt={att.name}
                        className="max-h-64 max-w-full object-contain"
                      />
                    </div>
                    <figcaption className="px-3 py-2 bg-white border-t border-[#E2E8F0] flex items-center justify-between gap-2 text-xs text-slate-600">
                      <span className="truncate">{att.name}</span>
                      <span className="tabular-nums shrink-0">{formatBytes(att.sizeBytes)}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-[#E2E8F0] bg-white flex flex-wrap items-center justify-between gap-2.5 pb-safe shrink-0">
          {!item.deletedAt ? (
            <>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestDelete(item);
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-orange-200 text-[#C2410C] text-sm font-semibold inline-flex items-center gap-2 hover:bg-orange-50 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Alih ke Tong Sampah</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(item);
                }}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#1E3A8A] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#1E40AF] transition-colors"
              >
                <Edit3 className="w-4 h-4" />
                <span>Sunting Bukti</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#1E3A8A] text-white text-sm font-semibold hover:bg-[#1E40AF] transition-colors"
            >
              Tutup
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
