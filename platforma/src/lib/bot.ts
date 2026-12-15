// Telegram bot (grammY) — TZ 4.2.3. Uch tilda, filiallar ro'yxati, joylashuv bo'yicha eng yaqin filial, bronga yo'naltirish.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { Bot, InlineKeyboard, Keyboard, type Context } from 'grammy';
import uz from '../../messages/bot/uz.json';
import ru from '../../messages/bot/ru.json';
import en from '../../messages/bot/en.json';
import { getRepo } from './data';
import { log } from './log';
import type { Branch, Locale } from './types';
import { formatDistance, formatPhone, formatSum, haversineKm, telegramUrl, tr } from './util';

type Key = keyof typeof uz;
const DICT: Record<Locale, Record<string, string>> = { uz, ru, en };
const T = (l: Locale, k: Key, v?: Record<string, string>) => {
  let s = DICT[l][k] || uz[k];
  if (v) for (const [a, b] of Object.entries(v)) s = s.replace(`{${a}}`, b);
  return s;
};

// Tanlangan til: xotirada + DATA_DIR/bot-langs.json (qayta ishga tushganda ham saqlanadi)
const LANG_FILE = path.join(process.env.DATA_DIR || path.join(process.cwd(), 'data'), 'bot-langs.json');
let langs: Record<string, Locale> | null = null;
async function loadLangs() { if (!langs) { try { langs = JSON.parse(await fs.readFile(LANG_FILE, 'utf8')); } catch { langs = {}; } } return langs!; }
async function getLang(ctx: Context): Promise<Locale | null> { const id = ctx.chat?.id; return id ? ((await loadLangs())[String(id)] ?? null) : null; }
async function setLang(chat: number, l: Locale) {
  const m = await loadLangs(); m[String(chat)] = l;
  await fs.mkdir(path.dirname(LANG_FILE), { recursive: true }).catch(() => undefined);
  await fs.writeFile(LANG_FILE, JSON.stringify(m)).catch(e => log.warn('bot.lang_save_failed', { err: String(e) }));
}
const langOf = async (ctx: Context): Promise<Locale> => (await getLang(ctx)) ?? (ctx.from?.language_code === 'ru' ? 'ru' : ctx.from?.language_code === 'en' ? 'en' : 'uz');

const siteUrl = () => (process.env.PUBLIC_URL || '').replace(/\/$/, '');
const langKb = () => new InlineKeyboard().text("🇺🇿 O'zbekcha", 'lang:uz').text('🇷🇺 Русский', 'lang:ru').text('🇬🇧 English', 'lang:en');
const menu = (l: Locale) => new Keyboard().text(T(l, 'menuBranches')).text(T(l, 'menuBook')).row().requestLocation(T(l, 'menuNearest')).text(T(l, 'menuLang')).resized();
const MENU_TEXT = (k: Key): string[] => Object.values(DICT).map(d => d[k] ?? uz[k]);

function branchCard(b: Branch, l: Locale) {
  const lines = [`<b>${esc(b.name)}</b>`, '', `📍 ${T(l, 'address')}: ${esc(tr(b.address, l))}`];
  const lm = tr(b.landmark, l); if (lm) lines.push(`🧭 ${T(l, 'landmark')}: ${esc(lm)}`);
  lines.push(`📞 ${T(l, 'phone')}: ${esc(formatPhone(b.phone))}`, `🕒 ${T(l, 'hours')}: ${esc(b.workHours || '24/7')}`);
  const tg = telegramUrl(b.telegram); if (tg) lines.push(`✈️ ${T(l, 'telegram')}: ${tg}`);
  const kb = new InlineKeyboard().text(T(l, 'btnZones'), `zn:${b.id}`).text(T(l, 'btnBook'), `bk:${b.id}`).row();
  if (b.yandexMapUrl) kb.url(T(l, 'btnYandex'), b.yandexMapUrl);
  if (b.googleMapUrl) kb.url(T(l, 'btnGoogle'), b.googleMapUrl);
  if (b.yandexMapUrl || b.googleMapUrl) kb.row();
  if (siteUrl()) kb.url(T(l, 'btnSite'), `${siteUrl()}/${l}/branches/${b.slug}`).row();
  kb.text(T(l, 'btnBack'), 'list');
  return { text: lines.join('\n'), kb };
}
const esc = (s: string) => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);

async function sendList(ctx: Context, l: Locale, title?: string, items?: { b: Branch; label: string }[]) {
  const list = items ?? (await (await getRepo()).listBranches({ activeOnly: true })).map(b => ({ b, label: b.name }));
  if (!list.length) return ctx.reply(T(l, 'noBranches'), { reply_markup: menu(l) });
  const kb = new InlineKeyboard(); list.forEach(({ b, label }, i) => { if (i) kb.row(); kb.text(label, `br:${b.id}`); });
  return ctx.reply(title ?? T(l, 'chooseBranch'), { reply_markup: kb });
}

export function createBot(token: string) {
  const bot = new Bot(token);

  bot.command('start', ctx => ctx.reply(uz.welcome + '\n\n' + ru.welcome.split('\n')[1] + ' / ' + en.welcome.split('\n')[1], { reply_markup: langKb() }));
  bot.command('lang', ctx => ctx.reply(uz.welcome.split('\n')[1] + ' / ' + ru.welcome.split('\n')[1] + ' / ' + en.welcome.split('\n')[1], { reply_markup: langKb() }));
  bot.callbackQuery(/^lang:(uz|ru|en)$/, async ctx => {
    const l = ctx.match[1] as Locale;
    if (ctx.chat) await setLang(ctx.chat.id, l);
    await ctx.answerCallbackQuery();
    await ctx.reply(T(l, 'langSet'), { reply_markup: menu(l) });
  });

  bot.command('branches', async ctx => { await sendList(ctx, await langOf(ctx)); });
  bot.hears(MENU_TEXT('menuBranches'), async ctx => { await sendList(ctx, await langOf(ctx)); });
  bot.hears(MENU_TEXT('menuLang'), ctx => ctx.reply('🌐', { reply_markup: langKb() }));
  bot.callbackQuery('list', async ctx => { await ctx.answerCallbackQuery(); await sendList(ctx, await langOf(ctx)); });

  bot.callbackQuery(/^br:(.+)$/, async ctx => {
    const l = await langOf(ctx); await ctx.answerCallbackQuery();
    const b = await (await getRepo()).getBranch(ctx.match[1]!);
    if (!b || !b.isActive) return sendList(ctx, l);
    const { text, kb } = branchCard(b, l);
    await ctx.reply(text, { parse_mode: 'HTML', reply_markup: kb, link_preview_options: { is_disabled: true } });
  });

  bot.callbackQuery(/^zn:(.+)$/, async ctx => {
    const l = await langOf(ctx); await ctx.answerCallbackQuery();
    const r = await getRepo(), b = await r.getBranch(ctx.match[1]!);
    if (!b || !b.isActive) return sendList(ctx, l);
    const zones = await r.listZones({ branchId: b.id });
    if (!zones.length) return ctx.reply(T(l, 'noZones'), { reply_markup: new InlineKeyboard().text(T(l, 'btnBook'), `bk:${b.id}`) });
    const sum = T(l, 'sum');
    const lines = zones.map(z => {
      const price = z.price1 !== null ? `${formatSum(z.price1, sum)} / ${T(l, 'perNight')}` : z.priceDay !== null ? `${formatSum(z.priceDay, sum)} · ${T(l, 'dayVisit')}` : '';
      const spec = [tr(z.specs.area, l), tr(z.specs.capacity, l)].filter(Boolean).join(' · ');
      return `• <b>${esc(z.name)}</b> (${z.unitCount} ${T(l, 'units')})${price ? `\n   ${esc(price)}` : ''}${spec ? `\n   ${esc(spec)}` : ''}`;
    });
    await ctx.reply(`${esc(T(l, 'zonesTitle', { name: b.name }))}\n\n${lines.join('\n')}`, { parse_mode: 'HTML', reply_markup: new InlineKeyboard().text(T(l, 'btnBook'), `bk:${b.id}`).text(T(l, 'btnBack'), 'list') });
  });

  // Bron: birinchi bosqichda "tez kunda" va filialga yo'naltirish (TZ 4.2.2)
  const book = async (ctx: Context, branchId?: string) => {
    const l = await langOf(ctx);
    if (!branchId) return sendList(ctx, l, `${T(l, 'bookSoon')}\n\n${T(l, 'chooseBranch')}`);
    const b = await (await getRepo()).getBranch(branchId);
    if (!b) return sendList(ctx, l);
    const kb = new InlineKeyboard();
    const tg = telegramUrl(b.telegram), bt = telegramUrl(b.bookingBot);
    if (tg) kb.url('✈️ ' + (T(l, 'telegram')), tg).row();
    if (bt && !bt.toLowerCase().includes((ctx.me.username || '').toLowerCase())) kb.url('🤖 ' + T(l, 'btnBook'), bt).row();
    kb.text(T(l, 'btnBack'), 'list');
    await ctx.reply(`${T(l, 'bookSoon')}\n\n<b>${esc(b.name)}</b>\n${esc(T(l, 'bookCall', { phone: formatPhone(b.phone) }))}`, { parse_mode: 'HTML', reply_markup: kb });
  };
  bot.hears(MENU_TEXT('menuBook'), ctx => book(ctx));
  bot.command('book', ctx => book(ctx));
  bot.callbackQuery(/^bk:(.+)$/, async ctx => { await ctx.answerCallbackQuery(); await book(ctx, ctx.match[1]); });

  // V6: joylashuv bo'yicha eng yaqin filial (Haversine)
  bot.command('nearest', async ctx => { const l = await langOf(ctx); await ctx.reply(T(l, 'sendLocation'), { reply_markup: new Keyboard().requestLocation(T(l, 'btnSendLocation')).resized().oneTime() }); });
  bot.on('message:location', async ctx => {
    const l = await langOf(ctx);
    const { latitude, longitude } = ctx.message.location;
    const all = await (await getRepo()).listBranches({ activeOnly: true });
    const withC = all.filter(b => b.lat !== null && b.lng !== null);
    if (!withC.length) return sendList(ctx, l, T(l, 'noCoords'));
    const sorted = withC.map(b => ({ b, km: haversineKm(latitude, longitude, b.lat!, b.lng!) })).sort((a, b) => a.km - b.km);
    await ctx.reply('👇', { reply_markup: menu(l) });
    await sendList(ctx, l, T(l, 'nearest'), sorted.map(({ b, km }) => ({ b, label: `${b.name} — ${formatDistance(km, { km: T(l, 'km'), m: T(l, 'm') })}` })));
  });

  bot.on('message', async ctx => {
    const l = await getLang(ctx);
    if (!l) return ctx.reply(uz.welcome, { reply_markup: langKb() });
    return ctx.reply(T(l, 'unknown'), { reply_markup: menu(l) });
  });

  // Xato bo'lsa bot to'xtamaydi: jurnalga yoziladi, mijozga tushunarli xabar
  bot.catch(async err => {
    log.error('bot.error', { err: String(err.error), update: err.ctx.update.update_id });
    try { await err.ctx.reply(T(await langOf(err.ctx), 'error')); } catch { /* */ }
  });
  return bot;
}

let instance: Bot | null = null;
export function getBot(): Bot | null {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;
  instance ??= createBot(token);
  return instance;
}
