// Matematik ta'minot sinovlari (TZ 4.3.1): npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatDistance, formatSum, haversineKm, parseCoords, promoVisible, slugify, telegramUrl, tr, uniqueSlug } from '../src/lib/util';

test('Haversine: Toshkent → Samarqand ≈ 266 km', () => {
  const km = haversineKm(41.2995, 69.2401, 39.6542, 66.9597);
  assert.ok(km > 260 && km < 272, String(km));
});
test('masofa: 1 km dan kam — metrda', () => {
  assert.equal(formatDistance(0.42, { km: 'km', m: 'm' }), '420 m');
  assert.equal(formatDistance(3.25, { km: 'km', m: 'm' }), '3.3 km');
  assert.equal(formatDistance(48.6, { km: 'km', m: 'm' }), '49 km');
});
test("narx: butun so'm, mingliklar bo'sh joy bilan", () => {
  assert.equal(formatSum(1290000), "1 290 000 so'm");
  assert.equal(formatSum(450000.4, ''), '450 000');
  assert.equal(formatSum(null), '—');
});
test('slug: lotin va tire, takrorlansa noyob', () => {
  assert.equal(slugify("Oromgoh Chorvoq — Lyuks"), 'oromgoh-chorvoq-lyuks');
  assert.equal(slugify("Bog'iston O‘rta"), 'bogiston-orta');
  assert.equal(slugify('Чимган Шале'), 'chimgan-shale');
  assert.equal(uniqueSlug('Lyuks', ['lyuks', 'lyuks-2']), 'lyuks-3');
});
test('Telegram manzili turli ko‘rinishda', () => {
  for (const v of ['@oromgoh_bot', 'oromgoh_bot', 't.me/oromgoh_bot', 'https://t.me/oromgoh_bot', 'telegram.me/oromgoh_bot']) assert.equal(telegramUrl(v), 'https://t.me/oromgoh_bot', v);
  assert.equal(telegramUrl(''), null);
  assert.equal(telegramUrl('javascript:alert(1)'), null);
});
test('koordinatalar havoladan va matndan ajratiladi', () => {
  assert.deepEqual(parseCoords('41.6247, 70.0306'), { lat: 41.6247, lng: 70.0306 });
  assert.deepEqual(parseCoords('https://www.google.com/maps/@41.552,70.023,14z'), { lat: 41.552, lng: 70.023 });
  assert.deepEqual(parseCoords('https://www.google.com/maps?q=39.693,68.396'), { lat: 39.693, lng: 68.396 });
  assert.deepEqual(parseCoords('https://www.google.com/maps/place/X/data=!3d41.62!4d70.03'), { lat: 41.62, lng: 70.03 });
  assert.deepEqual(parseCoords('https://yandex.uz/maps/?ll=70.0306,41.6247&z=14'), { lat: 41.6247, lng: 70.0306 });
  assert.equal(parseCoords('manzil yo‘q'), null);
});
test("tarjima bo'lmasa o'zbekchaga qaytadi", () => {
  assert.equal(tr({ uz: 'Salom', ru: '', en: '  ' }, 'ru'), 'Salom');
  assert.equal(tr({ uz: 'Salom', ru: 'Привет' }, 'ru'), 'Привет');
});
test("muddati o'tgan aksiya ko'rinmaydi", () => {
  assert.equal(promoVisible({ isActive: true, endsAt: new Date(Date.now() - 1000).toISOString() }), false);
  assert.equal(promoVisible({ isActive: true, endsAt: null }), true);
  assert.equal(promoVisible({ isActive: false, endsAt: null }), false);
});
