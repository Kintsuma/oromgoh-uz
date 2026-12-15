// Ishlab chiqish rejimi: polling (webhook o'chiriladi). Ishga tushirish: npm run bot:polling
import { createBot } from '../src/lib/bot';
import { log } from '../src/lib/log';

async function main() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) { console.error('TELEGRAM_BOT_TOKEN berilmagan'); process.exit(1); }
  const bot = createBot(token);
  await bot.api.deleteWebhook();
  await bot.api.setMyCommands([{ command: 'start', description: 'Boshlash / Start' }, { command: 'branches', description: 'Filiallar / Филиалы / Branches' }, { command: 'nearest', description: 'Eng yaqin filial / Ближайший / Nearest' }, { command: 'lang', description: 'Til / Язык / Language' }]);
  log.info('bot.polling_started');
  bot.start({ onStart: me => console.log(`@${me.username} polling rejimida ishlayapti`) });
}
main().catch(e => { console.error(e); process.exit(1); });
