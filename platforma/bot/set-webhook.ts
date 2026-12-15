// Ishlab chiqarish rejimi: webhookni o'rnatish. Ishga tushirish: npx tsx bot/set-webhook.ts
import { Api } from 'grammy';

async function main() {
  const token = process.env.TELEGRAM_BOT_TOKEN, secret = process.env.TELEGRAM_WEBHOOK_SECRET, base = process.env.PUBLIC_URL;
  if (!token || !secret || !base) { console.error('TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET va PUBLIC_URL kerak'); process.exit(1); }
  const api = new Api(token);
  const url = `${base.replace(/\/$/, '')}/api/telegram/webhook`;
  await api.setWebhook(url, { secret_token: secret, allowed_updates: ['message', 'callback_query'], drop_pending_updates: true });
  await api.setMyCommands([{ command: 'start', description: 'Boshlash / Start' }, { command: 'branches', description: 'Filiallar / Филиалы / Branches' }, { command: 'nearest', description: 'Eng yaqin filial / Ближайший / Nearest' }, { command: 'lang', description: 'Til / Язык / Language' }]);
  console.log('Webhook o‘rnatildi:', url, await api.getWebhookInfo());
}
main().catch(e => { console.error(e); process.exit(1); });
