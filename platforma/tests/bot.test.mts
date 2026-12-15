// Bot sinovi (TZ 6.1): til tanlash, ro'yxat, joylashuv bo'yicha eng yaqin filial, xato holatlari — Telegram serverisiz
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

process.env.DATA_DIR = mkdtempSync(path.join(tmpdir(), 'ogbot-'));
const { createBot } = await import('../src/lib/bot');

type Sent = { method: string; payload: Record<string, unknown> };
function setup() {
  const bot = createBot('1:TEST');
  bot.botInfo = { id: 1, is_bot: true, first_name: 'Oromgoh', username: 'oromgoh_test_bot', can_join_groups: false, can_read_all_group_messages: false, supports_inline_queries: false, can_connect_to_business: false, has_main_web_app: false };
  const sent: Sent[] = [];
  bot.api.config.use(async (_prev, method, payload) => { sent.push({ method, payload: payload as Record<string, unknown> }); return { ok: true, result: true } as never; });
  let id = 1;
  const chat = { id: 777, type: 'private' as const, first_name: 'Aziz' }, from = { id: 777, is_bot: false, first_name: 'Aziz', language_code: 'uz' };
  const msg = (extra: Record<string, unknown>) => bot.handleUpdate({ update_id: id++, message: { message_id: id, date: 0, chat, from, ...extra } } as never);
  const cb = (data: string) => bot.handleUpdate({ update_id: id++, callback_query: { id: String(id), from, chat_instance: 'x', data, message: { message_id: 1, date: 0, chat, text: '.' } } } as never);
  return { sent, msg, cb, last: () => sent.filter(s => s.method === 'sendMessage').at(-1)!.payload };
}
const text = (p: Record<string, unknown>) => String(p.text);
const buttons = (p: Record<string, unknown>) => JSON.stringify(p.reply_markup ?? {});

test('/start til tanlashni taklif qiladi, keyingi xabarlar tanlangan tilda', async () => {
  const b = setup();
  await b.msg({ text: '/start', entities: [{ type: 'bot_command', offset: 0, length: 6 }] });
  assert.match(buttons(b.last()), /lang:ru/);
  await b.cb('lang:ru');
  assert.match(text(b.last()), /Язык: русский/);
  await b.msg({ text: '/branches', entities: [{ type: 'bot_command', offset: 0, length: 9 }] });
  assert.match(text(b.last()), /Выберите филиал/);
  assert.match(buttons(b.last()), /Oromgoh Chorvoq/);
  assert.doesNotMatch(buttons(b.last()), /Arashan/, "faol bo'lmagan filial ko'rsatilmaydi");
});

test('filial kartasi: manzil, mo‘ljal, telefon, ish vaqti, xarita va bron tugmalari', async () => {
  const b = setup();
  await b.cb('lang:uz');
  await b.cb('br:br_chorvoq');
  const p = b.last();
  for (const s of ['Manzil', "Mo'ljal", 'Telefon', 'Ish vaqti', '+998 71 200 00 01']) assert.ok(text(p).includes(s), s);
  for (const s of ['zn:br_chorvoq', 'bk:br_chorvoq', 'yandex', 'google']) assert.ok(buttons(p).includes(s), s);
  await b.cb('zn:br_chorvoq');
  assert.match(text(b.last()), /Lyuks/);
  await b.cb('bk:br_chorvoq');
  assert.match(text(b.last()), /tez kunda/);
});

test('joylashuv: filiallar masofa bo‘yicha saralanadi (km / m)', async () => {
  const b = setup();
  await b.cb('lang:en');
  await b.msg({ location: { latitude: 41.5525, longitude: 70.0232 } }); // Chimyon yonida
  const p = b.last();
  assert.match(text(p), /nearest/i);
  const kb = (p.reply_markup as { inline_keyboard: { text: string }[][] }).inline_keyboard.filter(r => r.length).map(r => r[0]!.text);
  assert.match(kb[0]!, /^Oromgoh Chimyon — \d+ m$/);
  assert.match(kb[1]!, /^Oromgoh Chorvoq — [\d.]+ km$/);
  assert.match(kb[2]!, /^Oromgoh Zomin/);
});

test("xato bo'lsa bot to'xtamaydi va tushunarli xabar beradi", async () => {
  const b = setup();
  await b.cb('lang:uz');
  b.sent.length = 0;
  // mavjud bo'lmagan filial — ro'yxatga qaytaradi, xato tashlamaydi
  await b.cb('br:yoq');
  assert.match(text(b.last()), /Filialni tanlang/);
  await b.msg({ text: 'salom' });
  assert.match(text(b.last()), /Menyudan tanlang/);
});
