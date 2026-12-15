import type { NextRequest } from 'next/server';
import { badRequest, handle, json, requireUser } from '@/lib/api';
import { log } from '@/lib/log';
import { MAX_UPLOAD, saveUpload, sniff } from '@/lib/upload';
export const dynamic = 'force-dynamic';

export const POST = handle(async (req: NextRequest) => {
  const u = await requireUser(req);
  const len = Number(req.headers.get('content-length') || 0);
  if (len > MAX_UPLOAD + 64 * 1024) throw badRequest('Fayl hajmi 4,5 MB dan oshmasligi kerak');
  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  if (!file || typeof file === 'string') throw badRequest('Fayl yuborilmadi');
  if (file.size > MAX_UPLOAD) throw badRequest('Fayl hajmi 4,5 MB dan oshmasligi kerak');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const ext = sniff(bytes);
  if (!ext) { log.warn('upload.rejected_type', { user: u.id, type: file.type }); throw badRequest('Faqat JPEG, PNG yoki WebP rasm yuklash mumkin'); }
  const url = await saveUpload(bytes, ext);
  log.info('upload.saved', { user: u.id, url, size: file.size });
  return json({ url, size: file.size }, 201);
});
