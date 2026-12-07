import { ApplicantProfile, AppSettings, EvidenceAttachment, EvidenceItem } from '../types/gc';

function createSampleSvgDataUrl(title: string, subtitle: string, accentHex: string): string {
  const safeTitle = title.replace(/[<>&"']/g, '');
  const safeSub = subtitle.replace(/[<>&"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520">
    <rect width="800" height="520" fill="#F8FAFC"/>
    <rect x="28" y="28" width="744" height="464" rx="16" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="2"/>
    <rect x="28" y="28" width="744" height="84" rx="16" fill="#1E3A8A"/>
    <rect x="28" y="88" width="744" height="24" fill="#1E3A8A"/>
    <text x="56" y="78" fill="#FFFFFF" font-family="sans-serif" font-size="22" font-weight="700">LAMPIRAN BUKTI — MYGURUCEMERLANG</text>
    <rect x="56" y="146" width="160" height="10" rx="5" fill="${accentHex}"/>
    <text x="56" y="198" fill="#0F172A" font-family="sans-serif" font-size="26" font-weight="700">${safeTitle}</text>
    <text x="56" y="236" fill="#475569" font-family="sans-serif" font-size="18">${safeSub}</text>
    <rect x="56" y="276" width="688" height="164" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-dasharray="6 6" stroke-width="2"/>
    <text x="80" y="330" fill="#1E3A8A" font-family="sans-serif" font-size="17" font-weight="600">Rekod Dokumentasi Contoh (Sedia Diganti Gambar Sebenar)</text>
    <text x="80" y="366" fill="#64748B" font-family="sans-serif" font-size="15">Muat naik foto pencerapan, sijil, atau inovasi anda melalui borang sunting bukti.</text>
    <text x="80" y="402" fill="#047857" font-family="sans-serif" font-size="15" font-weight="600">Status Bingkai: Nisbah aspek asal dipelihara (object-contain)</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function makeSampleAttachment(id: string, name: string, title: string, subtitle: string, accentHex: string): EvidenceAttachment {
  const dataUrl = createSampleSvgDataUrl(title, subtitle, accentHex);
  return {
    id,
    name,
    dataUrl,
    mimeType: 'image/svg+xml',
    width: 800,
    height: 520,
    sizeBytes: dataUrl.length,
  };
}

export const EMPTY_PROFILE: ApplicantProfile = {
  namaPenuh: '',
  opsyenSubjek: '',
  gredSemasa: 'DG44 / DG10',
  gredDipohon: 'DG48 / DG12',
  namaSekolah: '',
  daerahNegeri: '',
  tempohBerkhidmat: '',
  tahunSasaran: String(new Date().getFullYear()),
};

export const DEFAULT_SETTINGS: AppSettings = {
  minEvidensPerKategori: 3,
  tajukFolio: 'Folio Dokumentasi Permohonan Guru Cemerlang',
  catatanFolio: 'Disusun mengikut lima domain utama penilaian kecemerlangan guru.',
  mampatGambar: true,
  incognitoBannerDismissed: false,
};

export const SAMPLE_PROFILE: ApplicantProfile = {
  namaPenuh: 'Cikgu Nurul Huda binti Ahmad',
  opsyenSubjek: 'Sains & STEM (Menengah Atas)',
  gredSemasa: 'DG44 / DG10',
  gredDipohon: 'DG48 / DG12',
  namaSekolah: 'SMK Seri Bestari',
  daerahNegeri: 'Kinta Utara, Perak',
  tempohBerkhidmat: '11 Tahun 4 Bulan',
  tahunSasaran: '2026',
};

export function createSampleEvidences(): EvidenceItem[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'sampel-pdpc-1',
      tajuk: 'Pencerapan PdPC Terbeza Berasaskan Inkuiri Sains Tingkatan 4',
      kategori: 'pdpc',
      tarikh: '2026-03-18',
      tahun: 2026,
      ringkasan: 'Melaksanakan pengajaran terbeza menggunakan stesen eksperimen berpandu bagi topik Kadar Tindak Balas bersama 34 orang murid pelbagai tahap penguasaan.',
      impak: 'Skor pencerapan Standard 4 SKPM@Sekolah mencapai 96.4% dan 91% murid melepasi TP4 dalam pentaksiran bilik darjah.',
      lampiran: [
        makeSampleAttachment(
          'att-pdpc-1',
          'pencerapan-pdpc-t4.svg',
          'Rekod Pencerapan SKPM Standard 4',
          'Skor 96.4% — PdPC Inkuiri Terbeza Tingkatan 4 Sains',
          '#D97706'
        ),
      ],
      includedInFolio: true,
      folioOrder: 1,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    },
    {
      id: 'sampel-pdpc-2',
      tajuk: 'Pelaksanaan Modul Pembelajaran Kendiri Berteraskan KBAT',
      kategori: 'pdpc',
      tarikh: '2025-10-12',
      tahun: 2025,
      ringkasan: 'Mengintegrasikan soalan berstruktur beraras tinggi dan rubrik semakan rakan sebaya dalam sesi amali makmal.',
      impak: 'Purata markah soalan KBAT murid kelas sasaran meningkat sebanyak 18.5% berbanding ujian diagnostik awal tahun.',
      lampiran: [],
      includedInFolio: true,
      folioOrder: 2,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    },
    {
      id: 'sampel-inovasi-1',
      tajuk: 'Kit Inovasi BBM "BioSnap AR" Untuk Tajuk Pembahagian Sel',
      kategori: 'inovasi',
      tarikh: '2026-04-09',
      tahun: 2026,
      ringkasan: 'Membangunkan kad imbas fizikal berserta model 3D boleh lipat yang membantu murid memvisualisasi fasa mitosis dan meiosis tanpa bergantung kepada capaian internet.',
      impak: 'Memenangi Anugerah Emas Pertandingan Inovasi PdP Peringkat Negeri dan diguna pakai oleh 6 buah sekolah daerah.',
      lampiran: [
        makeSampleAttachment(
          'att-inovasi-1',
          'kit-biosnap-ar.svg',
          'Sijil Emas Inovasi PdP Negeri',
          'Kit BBM BioSnap AR — Diguna pakai 6 buah sekolah daerah',
          '#047857'
        ),
      ],
      includedInFolio: true,
      folioOrder: 3,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    },
    {
      id: 'sampel-pencapaian-1',
      tajuk: 'Bimbingan Pasukan Olimpiad Sains & Rekacipta Kebangsaan',
      kategori: 'pencapaian',
      tarikh: '2026-05-22',
      tahun: 2026,
      ringkasan: 'Melatih 4 orang murid tingkatan 4 dan 5 selama 14 minggu secara berjadual untuk projek penapisan air lestari kos rendah.',
      impak: 'Pasukan meraih Pingat Perak Peringkat Kebangsaan serta peningkatan 100% lulus subjek Sains tulen bagi ahli pasukan.',
      lampiran: [
        makeSampleAttachment(
          'att-pencapaian-1',
          'pingat-perak-kebangsaan.svg',
          'Pencapaian Murid Peringkat Kebangsaan',
          'Pingat Perak Pertandingan Rekacipta Sains Lestari 2026',
          '#D97706'
        ),
      ],
      includedInFolio: true,
      folioOrder: 4,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    },
    {
      id: 'sampel-bimbingan-1',
      tajuk: 'Perkongsian Amalan Terbaik PLC Lesson Study Daerah Kinta Utara',
      kategori: 'bimbingan',
      tarikh: '2026-02-26',
      tahun: 2026,
      ringkasan: 'Mengetuai sesi Lesson Study bersama 12 orang guru Sains dari 4 buah sekolah menengah bagi menyelaras strategi penyoalan lisan berkesan.',
      impak: 'Semua 12 guru peserta berjaya membina sekurang-kurangnya 1 RPH inkuiri lengkap yang dibentangkan dalam kolokium daerah.',
      lampiran: [],
      includedInFolio: true,
      folioOrder: 5,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    },
    {
      id: 'sampel-sumbangan-1',
      tajuk: 'Pembentang Kertas Kerja Seminar Amalan Terbaik STEM Peringkat JPN',
      kategori: 'sumbangan',
      tarikh: '2025-11-05',
      tahun: 2025,
      ringkasan: 'Membentangkan dapatan kajian tindakan berkaitan penguasaan kemahiran proses sains dalam kalangan murid luar bandar di hadapan 180 peserta negeri.',
      impak: 'Artikel kajian tindakan diterbitkan dalam prosiding rasmi JPN dan dijadikan bahan rujukan panitia Sains negeri.',
      lampiran: [],
      includedInFolio: true,
      folioOrder: 6,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    },
  ];
}
