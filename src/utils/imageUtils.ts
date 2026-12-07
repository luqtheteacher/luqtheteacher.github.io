import { EvidenceAttachment } from '../types/gc';

const MAX_RAW_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB had fail input
const MAX_DIMENSION = 1400;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Fail gambar gagal dibaca sebagai teks imej.'));
      }
    };
    reader.onerror = () => reject(new Error('Ralat membaca fail gambar daripada peranti.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Format imej tidak disokong atau fail telah rosak.'));
    img.src = src;
  });
}

export async function processImageFile(
  file: File,
  shouldCompress: boolean = true
): Promise<EvidenceAttachment> {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Hanya fail gambar JPG, PNG, atau WebP sahaja dibenarkan.');
  }

  if (file.size > MAX_RAW_SIZE_BYTES) {
    throw new Error('Saiz gambar melebihi had 15 MB. Sila pilih fail yang lebih kecil.');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(rawDataUrl);

  const origWidth = img.naturalWidth || 800;
  const origHeight = img.naturalHeight || 600;

  if (!shouldCompress && file.size <= 1.2 * 1024 * 1024) {
    return {
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      dataUrl: rawDataUrl,
      mimeType: file.type,
      width: origWidth,
      height: origHeight,
      sizeBytes: file.size,
    };
  }

  let targetWidth = origWidth;
  let targetHeight = origHeight;

  if (origWidth > MAX_DIMENSION || origHeight > MAX_DIMENSION) {
    const scale = Math.min(MAX_DIMENSION / origWidth, MAX_DIMENSION / origHeight);
    targetWidth = Math.round(origWidth * scale);
    targetHeight = Math.round(origHeight * scale);
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Pelayar tidak menyokong pemprosesan gambar kanvas.');
  }

  // Isi latar putih bagi imej PNG lutsinar supaya kemas dalam PDF/Word
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const outputMime = 'image/jpeg';
  const compressedDataUrl = canvas.toDataURL(outputMime, 0.82);

  return {
    id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: file.name.replace(/\.[^.]+$/, '') + '.jpg',
    dataUrl: compressedDataUrl,
    mimeType: outputMime,
    width: targetWidth,
    height: targetHeight,
    sizeBytes: Math.round((compressedDataUrl.length * 3) / 4),
  };
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
