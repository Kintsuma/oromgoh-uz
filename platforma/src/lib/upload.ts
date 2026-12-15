// Rasm yuklash: tur (JPEG, PNG, WebP) va hajm (4,5 MB gacha) serverda tekshiriladi (TZ 4.1.6.1)
import crypto from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const MAX_UPLOAD = 4.5 * 1024 * 1024;
export const uploadDir = () => process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');

/** Fayl turini sarlavhaga emas, baytlarga qarab aniqlaydi */
export function sniff(b: Uint8Array): 'webp' | 'jpg' | 'png' | null {
  if (b.length > 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'webp';
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'png';
  return null;
}

export async function saveUpload(bytes: Uint8Array, ext: string): Promise<string> {
  const d = new Date(), sub = `${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
  const dir = path.join(uploadDir(), sub);
  await mkdir(dir, { recursive: true });
  const name = `${crypto.randomBytes(10).toString('hex')}.${ext}`;
  await writeFile(path.join(dir, name), bytes);
  return `/uploads/${sub}/${name}`;
}
