import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { handle, json, requireUser } from '@/lib/api';
import { log } from '@/lib/log';
export const dynamic = 'force-dynamic';

// O'zbekchadan avtomatik tarjima. LibreTranslate bilan mos API: TRANSLATE_API_URL (+ TRANSLATE_API_KEY).
// Xizmat sozlanmagan yoki ishlamasa 503 qaytadi — administrator tarjimani qo'lda kiritadi (TZ 4.1.2).
const body = z.object({ text: z.string().max(5000), targets: z.array(z.enum(['ru', 'en'])).min(1).max(2) });

export const POST = handle(async (req: NextRequest) => {
  await requireUser(req);
  const { text, targets } = body.parse(await req.json());
  const api = process.env.TRANSLATE_API_URL;
  if (!api) return json({ error: 'unavailable', message: "Avtomatik tarjima xizmati sozlanmagan — tarjimani qo'lda kiriting" }, 503);
  if (!text.trim()) return json({ ru: '', en: '' });
  try {
    const out: Record<string, string> = {};
    for (const target of targets) {
      const r = await fetch(api.replace(/\/$/, '') + '/translate', {
        method: 'POST', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(8000),
        body: JSON.stringify({ q: text, source: 'uz', target, format: 'text', api_key: process.env.TRANSLATE_API_KEY || undefined })
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      out[target] = String(((await r.json()) as { translatedText?: string }).translatedText ?? '');
    }
    return json(out);
  } catch (e) {
    log.warn('translate.failed', { err: String(e) });
    return json({ error: 'unavailable', message: "Tarjima xizmati javob bermadi — tarjimani qo'lda kiriting" }, 503);
  }
});
