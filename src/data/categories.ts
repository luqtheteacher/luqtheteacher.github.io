import { CategoryMeta, EvidenceCategory } from '../types/gc';

export const GC_CATEGORIES: CategoryMeta[] = [
  {
    id: 'pdpc',
    kod: 'Bahagian A',
    label: 'PdPC Cemerlang',
    shortLabel: 'PdPC',
    description: 'Rancangan Pengajaran Harian, pencerapan klinikal, amalan pedagogi terbeza, dan pentaksiran bilik darjah.',
  },
  {
    id: 'inovasi',
    kod: 'Bahagian B',
    label: 'Inovasi & BBM',
    shortLabel: 'Inovasi',
    description: 'Penghasilan bahan bantu mengajar kreatif, kajian tindakan, modul intervensi, dan inovasi PdP.',
  },
  {
    id: 'pencapaian',
    kod: 'Bahagian C',
    label: 'Pencapaian Murid',
    shortLabel: 'Pencapaian',
    description: 'Peningkatan akademik, peperiksaan awam, pertandingan kokurikulum, dan kemenjadian murid bimbingan.',
  },
  {
    id: 'bimbingan',
    kod: 'Bahagian D',
    label: 'Bimbingan & Rakan Sejawat',
    shortLabel: 'Bimbingan',
    description: 'Komuniti Pembelajaran Profesional (PLC), pementoran guru baharu, perkongsian amalan terbaik, dan jurulatih utama.',
  },
  {
    id: 'sumbangan',
    kod: 'Bahagian E',
    label: 'Sumbangan Sekolah/Komuniti/Peringkat Lebih Tinggi',
    shortLabel: 'Sumbangan',
    description: 'Sumbangan kepimpinan panitia, penglibatan PIBG/komuniti, pembentangan kertas kerja PPD, JPN, KPM atau antarabangsa.',
  },
];

export const CATEGORY_MAP: Record<EvidenceCategory, CategoryMeta> = GC_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<EvidenceCategory, CategoryMeta>
);

export const GRED_OPTIONS = [
  'DG41 / DG9',
  'DG44 / DG10',
  'DG48 / DG12',
  'DG52 / DG13',
  'DG54 / DG14',
  'Gred Khas C (JUSA C)',
];
