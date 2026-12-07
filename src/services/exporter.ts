import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  ImageRun,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { jsPDF } from 'jspdf';
import { CATEGORY_MAP, GC_CATEGORIES } from '../data/categories';
import { ApplicantProfile, AppSettings, EvidenceAttachment, EvidenceItem } from '../types/gc';

interface RasterizedImage {
  bytes: Uint8Array;
  dataUrl: string;
  format: 'JPEG' | 'PNG';
  width: number;
  height: number;
}

async function rasterizeAttachment(att: EvidenceAttachment): Promise<RasterizedImage | null> {
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Gagal memuatkan lampiran gambar untuk eksport.'));
      el.src = att.dataUrl;
    });

    const w = att.width || img.naturalWidth || 800;
    const h = att.height || img.naturalHeight || 520;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.88);
    const base64 = jpegDataUrl.split(',')[1] || '';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    return {
      bytes,
      dataUrl: jpegDataUrl,
      format: 'JPEG',
      width: w,
      height: h,
    };
  } catch {
    return null;
  }
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 1500);
}

function makeFileSlug(profile: ApplicantProfile): string {
  const base = (profile.namaPenuh || 'Pemohon_GC')
    .trim()
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .replace(/\s+/g, '_');
  const tahun = profile.tahunSasaran || new Date().getFullYear();
  return `Folio_MyGuruCemerlang_${base}_${tahun}`;
}

export async function exportFolioDocx(
  profile: ApplicantProfile,
  settings: AppSettings,
  selectedEvidences: EvidenceItem[]
): Promise<void> {
  if (selectedEvidences.length === 0) {
    throw new Error('Tiada bukti dipilih dalam folio. Sila pilih sekurang-kurangnya satu bukti sebelum mengeksport.');
  }

  const ordered = [...selectedEvidences].sort((a, b) => a.folioOrder - b.folioOrder);
  const children: (Paragraph | Table)[] = [];

  // Tajuk Dokumen
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      children: [
        new TextRun({
          text: settings.tajukFolio || 'FOLIO DOKUMENTASI PERMOHONAN GURU CEMERLANG',
          bold: true,
          size: 32,
          color: '1E3A8A',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 320 },
      children: [
        new TextRun({
          text: `Dijana melalui MyGuruCemerlang · Tahun Sasaran ${profile.tahunSasaran || new Date().getFullYear()}`,
          size: 20,
          color: '475569',
        }),
      ],
    })
  );

  // Jadual Maklumat Pemohon
  children.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 120, after: 120 },
      children: [new TextRun({ text: '1. Maklumat Pemohon Guru Cemerlang', bold: true, color: '1E3A8A' })],
    })
  );

  const profileRows: [string, string][] = [
    ['Nama Penuh', profile.namaPenuh || '-'],
    ['Opsyen / Subjek', profile.opsyenSubjek || '-'],
    ['Gred Semasa', profile.gredSemasa || '-'],
    ['Gred Dipohon', profile.gredDipohon || '-'],
    ['Nama Sekolah', profile.namaSekolah || '-'],
    ['Daerah / Negeri', profile.daerahNegeri || '-'],
    ['Tempoh Berkhidmat', profile.tempohBerkhidmat || '-'],
    ['Tahun Sasaran', profile.tahunSasaran || '-'],
  ];

  children.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: profileRows.map(
        ([label, value]) =>
          new TableRow({
            children: [
              new TableCell({
                width: { size: 35, type: WidthType.PERCENTAGE },
                shading: { fill: 'F8FAFC' },
                borders: {
                  top: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
                  bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
                  left: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
                  right: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
                },
                children: [
                  new Paragraph({
                    spacing: { before: 80, after: 80 },
                    children: [new TextRun({ text: label, bold: true, size: 20, color: '0F172A' })],
                  }),
                ],
              }),
              new TableCell({
                width: { size: 65, type: WidthType.PERCENTAGE },
                borders: {
                  top: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
                  bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
                  left: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
                  right: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
                },
                children: [
                  new Paragraph({
                    spacing: { before: 80, after: 80 },
                    children: [new TextRun({ text: value, size: 20, color: '0F172A' })],
                  }),
                ],
              }),
            ],
          })
      ),
    })
  );

  if (settings.catatanFolio) {
    children.push(
      new Paragraph({
        spacing: { before: 180, after: 180 },
        children: [
          new TextRun({ text: 'Catatan Folio: ', bold: true, size: 20, color: '0F172A' }),
          new TextRun({ text: settings.catatanFolio, size: 20, color: '334155' }),
        ],
      })
    );
  }

  // Jadual Ringkasan Senarai Bukti
  children.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 280, after: 120 },
      children: [new TextRun({ text: '2. Ringkasan Senarai Bukti Terkumpul', bold: true, color: '1E3A8A' })],
    })
  );

  const summaryHeader = new TableRow({
    children: ['Bil.', 'Bahagian & Kategori', 'Tajuk Bukti', 'Tarikh / Tahun'].map(
      (head) =>
        new TableCell({
          shading: { fill: '1E3A8A' },
          children: [
            new Paragraph({
              spacing: { before: 80, after: 80 },
              children: [new TextRun({ text: head, bold: true, size: 18, color: 'FFFFFF' })],
            }),
          ],
        })
    ),
  });

  const summaryRows = ordered.map(
    (item, index) =>
      new TableRow({
        children: [
          String(index + 1),
          `${CATEGORY_MAP[item.kategori].kod} — ${CATEGORY_MAP[item.kategori].shortLabel}`,
          item.tajuk,
          `${item.tarikh} (${item.tahun})`,
        ].map(
          (val) =>
            new TableCell({
              borders: {
                top: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
                bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
                left: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
                right: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
              },
              children: [
                new Paragraph({
                  spacing: { before: 60, after: 60 },
                  children: [new TextRun({ text: val, size: 18, color: '0F172A' })],
                }),
              ],
            })
        ),
      })
  );

  children.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [summaryHeader, ...summaryRows],
    })
  );

  // Perincian mengikut Bahagian GC
  children.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 320, after: 120 },
      children: [new TextRun({ text: '3. Perincian Bukti & Lampiran Mengikut Kategori', bold: true, color: '1E3A8A' })],
    })
  );

  for (const cat of GC_CATEGORIES) {
    const catItems = ordered.filter((e) => e.kategori === cat.id);
    if (catItems.length === 0) continue;

    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        spacing: { before: 240, after: 100 },
        children: [
          new TextRun({
            text: `${cat.kod}: ${cat.label} (${catItems.length} item)`,
            bold: true,
            size: 24,
            color: 'B45309',
          }),
        ],
      })
    );

    for (let i = 0; i < catItems.length; i++) {
      const item = catItems[i];
      children.push(
        new Paragraph({
          spacing: { before: 160, after: 60 },
          children: [
            new TextRun({
              text: `${i + 1}. ${item.tajuk}`,
              bold: true,
              size: 22,
              color: '0F172A',
            }),
          ],
        }),
        new Paragraph({
          spacing: { after: 60 },
          children: [
            new TextRun({
              text: `Tarikh Pelaksanaan: ${item.tarikh} · Tahun: ${item.tahun}`,
              size: 18,
              color: '475569',
            }),
          ],
        }),
        new Paragraph({
          spacing: { after: 60 },
          children: [
            new TextRun({ text: 'Ringkasan Pelaksanaan: ', bold: true, size: 20, color: '0F172A' }),
            new TextRun({ text: item.ringkasan || '-', size: 20, color: '1E293B' }),
          ],
        }),
        new Paragraph({
          spacing: { after: 100 },
          children: [
            new TextRun({ text: 'Impak / Hasil: ', bold: true, size: 20, color: '0F172A' }),
            new TextRun({ text: item.impak || '-', size: 20, color: '047857' }),
          ],
        })
      );

      for (const att of item.lampiran) {
        const raster = await rasterizeAttachment(att);
        if (raster) {
          const maxW = 460;
          const maxH = 290;
          const scale = Math.min(maxW / raster.width, maxH / raster.height, 1);
          const drawW = Math.max(80, Math.round(raster.width * scale));
          const drawH = Math.max(60, Math.round(raster.height * scale));

          children.push(
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 80, after: 40 },
              children: [
                new ImageRun({
                  data: raster.bytes,
                  transformation: { width: drawW, height: drawH },
                  type: 'jpg',
                }),
              ],
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { after: 140 },
              children: [
                new TextRun({
                  text: `Lampiran: ${att.name}`,
                  italics: true,
                  size: 16,
                  color: '64748B',
                }),
              ],
            })
          );
        }
      }
    }
  }

  const doc = new Document({
    sections: [
      {
        properties: {},
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  triggerDownload(blob, `${makeFileSlug(profile)}.docx`);
}

export async function exportFolioPdf(
  profile: ApplicantProfile,
  settings: AppSettings,
  selectedEvidences: EvidenceItem[]
): Promise<void> {
  if (selectedEvidences.length === 0) {
    throw new Error('Tiada bukti dipilih dalam folio. Sila pilih sekurang-kurangnya satu bukti sebelum mengeksport PDF.');
  }

  const ordered = [...selectedEvidences].sort((a, b) => a.folioOrder - b.folioOrder);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 16;
  const contentWidth = pageWidth - marginX * 2;
  let cursorY = 18;

  const ensureSpace = (neededMm: number) => {
    if (cursorY + neededMm > pageHeight - 16) {
      doc.addPage();
      cursorY = 18;
    }
  };

  // Header Jalur Biru Indigo
  doc.setFillColor(30, 58, 138);
  doc.rect(0, 0, pageWidth, 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  const titleLines = doc.splitTextToSize(
    settings.tajukFolio || 'Folio Dokumentasi Permohonan Guru Cemerlang',
    contentWidth
  );
  doc.text(titleLines[0] || 'Folio Permohonan Guru Cemerlang', marginX, 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(
    `MyGuruCemerlang · Tahun Sasaran ${profile.tahunSasaran || new Date().getFullYear()}`,
    marginX,
    20
  );

  cursorY = 34;

  // Seksyen 1: Maklumat Pemohon
  doc.setTextColor(30, 58, 138);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('1. Maklumat Pemohon Guru Cemerlang', marginX, cursorY);
  cursorY += 5;

  const profilePairs: [string, string][] = [
    ['Nama Penuh', profile.namaPenuh || '-'],
    ['Opsyen / Subjek', profile.opsyenSubjek || '-'],
    ['Gred Semasa / Dipohon', `${profile.gredSemasa || '-'} -> ${profile.gredDipohon || '-'}`],
    ['Nama Sekolah', profile.namaSekolah || '-'],
    ['Daerah / Negeri', profile.daerahNegeri || '-'],
    ['Tempoh Berkhidmat', profile.tempohBerkhidmat || '-'],
  ];

  doc.setDrawColor(226, 232, 240);
  doc.setFontSize(9.5);
  for (const [label, val] of profilePairs) {
    ensureSpace(8);
    doc.setFillColor(248, 250, 252);
    doc.rect(marginX, cursorY, 52, 7.5, 'FD');
    doc.setFillColor(255, 255, 255);
    doc.rect(marginX + 52, cursorY, contentWidth - 52, 7.5, 'FD');
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.text(label, marginX + 2.5, cursorY + 5);
    doc.setFont('helvetica', 'normal');
    const clippedVal = doc.splitTextToSize(val, contentWidth - 58)[0] || '-';
    doc.text(clippedVal, marginX + 54.5, cursorY + 5);
    cursorY += 7.5;
  }

  cursorY += 6;

  // Seksyen 2: Senarai Semak & Ringkasan Kategori
  ensureSpace(22);
  doc.setTextColor(30, 58, 138);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('2. Ringkasan Kelengkapan Mengikut Bahagian', marginX, cursorY);
  cursorY += 5;

  doc.setFontSize(9);
  for (const cat of GC_CATEGORIES) {
    const count = ordered.filter((item) => item.kategori === cat.id).length;
    ensureSpace(7);
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.text(`${cat.kod}: ${cat.label}`, marginX, cursorY + 4);
    doc.setFont('helvetica', 'normal');
    if (count >= settings.minEvidensPerKategori) {
      doc.setTextColor(4, 120, 87);
      doc.text(`${count} bukti (Lengkap)`, pageWidth - marginX, cursorY + 4, { align: 'right' });
    } else {
      doc.setTextColor(180, 83, 9);
      doc.text(`${count} / ${settings.minEvidensPerKategori} bukti (Perlu Semakan)`, pageWidth - marginX, cursorY + 4, {
        align: 'right',
      });
    }
    doc.setDrawColor(226, 232, 240);
    doc.line(marginX, cursorY + 6, pageWidth - marginX, cursorY + 6);
    cursorY += 7;
  }

  cursorY += 6;

  // Seksyen 3: Perincian Bukti & Lampiran
  ensureSpace(16);
  doc.setTextColor(30, 58, 138);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('3. Perincian Bukti & Lampiran Bergambar', marginX, cursorY);
  cursorY += 7;

  let itemNo = 0;
  for (const cat of GC_CATEGORIES) {
    const catItems = ordered.filter((e) => e.kategori === cat.id);
    if (catItems.length === 0) continue;

    ensureSpace(14);
    doc.setFillColor(254, 243, 199);
    doc.rect(marginX, cursorY, contentWidth, 8, 'F');
    doc.setTextColor(180, 83, 9);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text(`${cat.kod} — ${cat.label} (${catItems.length} item)`, marginX + 3, cursorY + 5.5);
    cursorY += 12;

    for (const item of catItems) {
      itemNo += 1;
      const titleSplit = doc.splitTextToSize(`${itemNo}. ${item.tajuk}`, contentWidth);
      const summarySplit = doc.splitTextToSize(`Ringkasan: ${item.ringkasan || '-'}`, contentWidth);
      const impactSplit = doc.splitTextToSize(`Impak/Hasil: ${item.impak || '-'}`, contentWidth);

      const textBlockHeight =
        titleSplit.length * 5.2 + 5 + summarySplit.length * 4.5 + impactSplit.length * 4.5 + 8;
      ensureSpace(textBlockHeight);

      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.text(titleSplit, marginX, cursorY);
      cursorY += titleSplit.length * 5.2;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`Tarikh: ${item.tarikh} · Tahun: ${item.tahun}`, marginX, cursorY + 1);
      cursorY += 6;

      doc.setFontSize(9.5);
      doc.setTextColor(30, 41, 59);
      doc.text(summarySplit, marginX, cursorY);
      cursorY += summarySplit.length * 4.5 + 2;

      doc.setTextColor(4, 120, 87);
      doc.text(impactSplit, marginX, cursorY);
      cursorY += impactSplit.length * 4.5 + 4;

      // Lampiran gambar dengan nisbah aspek terpelihara (tiada pertindihan)
      for (const att of item.lampiran) {
        const raster = await rasterizeAttachment(att);
        if (!raster) continue;

        const maxImgW = contentWidth - 16;
        const maxImgH = 72;
        const scale = Math.min(maxImgW / raster.width, maxImgH / raster.height);
        const drawW = Math.max(24, raster.width * scale);
        const drawH = Math.max(18, raster.height * scale);

        ensureSpace(drawH + 14);
        const imgX = marginX + (contentWidth - drawW) / 2;
        doc.setDrawColor(226, 232, 240);
        doc.rect(imgX - 1, cursorY - 1, drawW + 2, drawH + 2);
        doc.addImage(raster.dataUrl, raster.format, imgX, cursorY, drawW, drawH);
        cursorY += drawH + 4;

        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text(`Lampiran: ${att.name}`, pageWidth / 2, cursorY, { align: 'center' });
        cursorY += 6;
      }

      doc.setDrawColor(226, 232, 240);
      doc.line(marginX, cursorY, pageWidth - marginX, cursorY);
      cursorY += 6;
    }
  }

  doc.save(`${makeFileSlug(profile)}.pdf`);
}
