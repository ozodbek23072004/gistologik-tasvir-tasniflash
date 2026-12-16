import { formatBytes } from "@/lib/format";

/** Ruxsat etilgan formatlar. SVG ataylab yo'q — ichida skript bo'lishi mumkin. */
export const ACCEPT = "image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp";
export const MAX_FILE_BYTES = 20 * 1024 * 1024; // 20 MB
export const MAX_FILES = 12;

const ALLOWED_EXT = new Set(["png", "jpg", "jpeg", "webp"]);
const ALLOWED_MIME = new Set(["image/png", "image/jpeg", "image/webp"]);

export interface PickedImage {
  id: string;
  file: File;
  url: string;
  width: number;
  height: number;
}

interface ImageInfo {
  width: number;
  height: number;
}

function hasBytes(bytes: Uint8Array, signature: number[], offset = 0): boolean {
  if (bytes.length < offset + signature.length) return false;
  return signature.every((value, index) => bytes[offset + index] === value);
}

function ascii(bytes: Uint8Array, offset: number, length: number): string {
  return String.fromCharCode(...bytes.subarray(offset, offset + length));
}

/** Fayl tarkibining "imzosi" (magic bytes) — kengaytma emas, haqiqiy turi. */
function sniffMime(head: Uint8Array): string | null {
  if (hasBytes(head, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (hasBytes(head, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (ascii(head, 0, 4) === "RIFF" && ascii(head, 8, 4) === "WEBP") return "image/webp";
  return null;
}

/** Bajariladigan / arxiv / skript fayllari — rasm niqobida kelishi mumkin. */
function looksDangerous(head: Uint8Array): boolean {
  return (
    hasBytes(head, [0x4d, 0x5a]) || // MZ — .exe, .dll
    hasBytes(head, [0x7f, 0x45, 0x4c, 0x46]) || // ELF — Linux binary
    hasBytes(head, [0x50, 0x4b, 0x03, 0x04]) || // ZIP, DOCX, APK, JAR
    hasBytes(head, [0x25, 0x50, 0x44, 0x46]) || // %PDF
    hasBytes(head, [0xd0, 0xcf, 0x11, 0xe0]) || // OLE — .doc, .xls
    hasBytes(head, [0x23, 0x21]) || // #! skript
    hasBytes(head, [0x3c, 0x21]) || // <! HTML
    hasBytes(head, [0x3c, 0x73]) // <s SVG
  );
}

/** Faylni haqiqatan ochib ko'rish — shikastlangan yoki soxta rasmni shu yerda ushlaymiz. */
async function decodeSize(file: File): Promise<ImageInfo | null> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      const size = { width: bitmap.width, height: bitmap.height };
      bitmap.close();
      return size.width > 0 && size.height > 0 ? size : null;
    } catch {
      return null;
    }
  }

  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img.naturalWidth > 0 ? { width: img.naturalWidth, height: img.naturalHeight } : null);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

/** Rasmni to'liq tekshiradi: kengaytma → hajm → tarkib → dekodlash. */
export async function inspectImage(file: File): Promise<ImageInfo | { error: string }> {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!ALLOWED_EXT.has(ext)) {
    return { error: "Fayl turi ruxsat etilmagan — faqat PNG, JPG yoki WEBP." };
  }
  if (file.size === 0) return { error: "Fayl bo'sh." };
  if (file.size > MAX_FILE_BYTES) {
    return { error: `Hajm juda katta (${formatBytes(file.size)}). Chegara — 20 MB.` };
  }

  const head = new Uint8Array(await file.slice(0, 32).arrayBuffer());
  if (looksDangerous(head)) {
    return { error: "Bu fayl rasm emas — xavfli fayl turi bloklandi." };
  }

  const mime = sniffMime(head);
  if (!mime) return { error: "Fayl tarkibi rasmga mos emas (soxta kengaytma)." };
  if (file.type && !ALLOWED_MIME.has(file.type)) {
    return { error: "Faylning e'lon qilingan turi rasmga mos emas." };
  }

  const size = await decodeSize(file);
  if (!size) return { error: "Rasmni ochib bo'lmadi — fayl shikastlangan." };

  return size;
}
