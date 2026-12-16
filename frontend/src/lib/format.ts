const OLCHAM_BIRLIKLARI = ["B", "KB", "MB", "GB"] as const;

/** Fayl hajmini odam o'qiydigan ko'rinishga keltiradi: 1536 -> "1.5 KB". */
export function formatBytes(bytes: number): string {
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < OLCHAM_BIRLIKLARI.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${unit === 0 ? value : value.toFixed(1)} ${OLCHAM_BIRLIKLARI[unit]}`;
}
