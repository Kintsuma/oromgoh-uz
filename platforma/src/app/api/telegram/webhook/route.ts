import { webhookCallback } from 'grammy';
import { getBot } from '@/lib/bot';
import { log } from '@/lib/log';

export const dynamic = 'force-dynamic';
let handler: ((req: Request) => Promise<Response>) | null = null;

// Telegram webhook: X-Telegram-Bot-Api-Secret-Token sarlavhasi tekshiriladi (TZ 4.1.2, 4.1.6.1)
export async function POST(req: Request) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const bot = getBot();
  if (!bot || !secret) return Response.json({ error: 'bot_disabled' }, { status: 503 });
  if (req.headers.get('x-telegram-bot-api-secret-token') !== secret) {
    log.warn('bot.webhook_bad_secret', { ip: req.headers.get('x-forwarded-for') ?? '' });
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  }
  handler ??= webhookCallback(bot, 'std/http', { secretToken: secret, onTimeout: 'return', timeoutMilliseconds: 9000 });
  try { return await handler(req); }
  catch (e) { log.error('bot.webhook_failed', { err: String(e) }); return Response.json({ ok: true }); }
}
