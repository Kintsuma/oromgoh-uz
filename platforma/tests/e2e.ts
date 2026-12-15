// Funksional, rollar va xavfsizlik sinovlari (TZ 6.1). Ishlayotgan serverga qarshi:
//   BASE_URL=http://localhost:3000 ADMIN_PASSWORD=... npx tsx tests/e2e.ts
// Namuna rejimida (DATABASE_URL yo'q) standart parol: SAMPLE_ADMIN_PASSWORD yoki Oromgoh2026!
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const PW = process.env.ADMIN_PASSWORD || process.env.SAMPLE_ADMIN_PASSWORD || 'Oromgoh2026!';
let pass = 0, fail = 0;
const results: string[] = [];
function check(name: string, ok: boolean, info = '') { (ok ? pass++ : fail++); results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok || !info ? '' : '  — ' + info}`); }

async function req(path: string, o: { method?: string; body?: unknown; cookie?: string; headers?: Record<string, string>; raw?: BodyInit } = {}) {
  const r = await fetch(BASE + path, { method: o.method ?? 'GET', redirect: 'manual', headers: { ...(o.body !== undefined && { 'content-type': 'application/json' }), ...(o.cookie && { cookie: o.cookie }), ...o.headers }, body: o.raw ?? (o.body !== undefined ? JSON.stringify(o.body) : undefined) });
  const text = await r.text(); let json: any = null; try { json = JSON.parse(text); } catch { /* html */ }
  return { status: r.status, json, text, headers: r.headers };
}
async function login(email: string, password = PW) {
  const r = await req('/api/admin/auth/login', { method: 'POST', body: { email, password } });
  const sc = r.headers.get('set-cookie') ?? '';
  return { r, cookie: sc.split(';')[0] ?? '' };
}

async function main() {
  // --- Xavfsizlik: sessiyasiz ---
  let r = await req('/admin');
  check('Sessiyasiz /admin → kirish sahifasiga yo‘naltiriladi', r.status === 307 && (r.headers.get('location') ?? '').includes('/admin/login'), String(r.status));
  r = await req('/api/admin/branches');
  check('Sessiyasiz API → 401', r.status === 401, String(r.status));
  r = await req('/api/admin/branches', { cookie: 'og_session=eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1c19hZG1pbiJ9.bad' });
  check("Noto'g'ri token → 401", r.status === 401, String(r.status));
  r = await req('/api/admin/auth/login', { method: 'POST', body: { email: 'admin@oromgoh.uz', password: 'xato-parol-123' } });
  check("Noto'g'ri parol → 401 va tushunarli xabar", r.status === 401 && typeof r.json?.message === 'string', String(r.status));

  const sa = await login('admin@oromgoh.uz');
  check('Bosh administrator kiradi', sa.r.status === 200 && sa.cookie.startsWith('og_session='), String(sa.r.status));
  const sc = sa.r.headers.get('set-cookie') ?? '';
  check('Cookie: httpOnly, SameSite=Lax, 7 kun', /HttpOnly/i.test(sc) && /SameSite=lax/i.test(sc) && /Max-Age=604800/.test(sc), sc);
  r = await req('/admin/login', { cookie: sa.cookie });
  check('Kirgan administrator /admin/login → panelga', r.status === 307 && (r.headers.get('location') ?? '').endsWith('/admin'), String(r.status));

  // --- Rollar sinovi ---
  const ba = await login('chorvoq@oromgoh.uz');
  check('Filial administratori kiradi', ba.r.status === 200);
  r = await req('/api/admin/branches', { cookie: ba.cookie });
  check("Filial admin faqat o'z filialini ko'radi", r.status === 200 && r.json.items.length === 1 && r.json.items[0].id === 'br_chorvoq', JSON.stringify(r.json?.items?.map((b: any) => b.id)));
  r = await req('/api/admin/branches/br_chimyon', { cookie: ba.cookie });
  check('Boshqa filialni ko‘rish → 403', r.status === 403, String(r.status));
  const chimyon = (await req('/api/admin/branches/br_chimyon', { cookie: sa.cookie })).json.item;
  r = await req('/api/admin/branches/br_chimyon', { method: 'PUT', cookie: ba.cookie, body: { ...chimyon, phone: '+998000000000' } });
  check('Boshqa filialni o‘zgartirish → 403', r.status === 403, String(r.status));
  r = await req('/api/admin/branches/br_chimyon', { method: 'DELETE', cookie: ba.cookie });
  check('Filialni o‘chirish (filial admin) → 403', r.status === 403, String(r.status));
  r = await req('/api/admin/branches', { method: 'POST', cookie: ba.cookie, body: { ...chimyon, slug: 'yangi', name: 'Yangi' } });
  check("Filial qo'shish (filial admin) → 403", r.status === 403, String(r.status));
  r = await req('/api/admin/zones?branchId=br_chimyon', { cookie: ba.cookie });
  check('Boshqa filial zonalari → 403', r.status === 403, String(r.status));
  r = await req('/api/admin/zones/zn_chimyon_shale', { cookie: ba.cookie });
  check('Boshqa filial zonasini ochish → 403', r.status === 403, String(r.status));
  const zone = { branchId: 'br_chimyon', type: 'STANDARD', name: 'Begona', description: { uz: 'x' }, unitCount: 1, specs: {}, extraSpecs: [] };
  r = await req('/api/admin/zones', { method: 'POST', cookie: ba.cookie, body: zone });
  check('Boshqa filialga zona qo‘shish → 403', r.status === 403, String(r.status));
  const own = (await req('/api/admin/zones/zn_chorvoq_standart', { cookie: ba.cookie })).json.item;
  r = await req('/api/admin/zones/zn_chorvoq_standart', { method: 'PUT', cookie: ba.cookie, body: { ...own, branchId: 'br_chimyon' } });
  check("O'z zonasini boshqa filialga ko'chirish → 403", r.status === 403, String(r.status));
  r = await req('/api/admin/zones/zn_chimyon_shale', { method: 'DELETE', cookie: ba.cookie });
  check('Boshqa filial zonasini o‘chirish → 403', r.status === 403, String(r.status));
  r = await req('/api/admin/promotions', { method: 'POST', cookie: ba.cookie, body: { type: 'NEWS', title: { uz: 'Begona' }, badge: { uz: '' }, body: { uz: '' }, branchId: 'br_chimyon' } });
  check('Boshqa filialga aksiya → 403', r.status === 403, String(r.status));
  r = await req('/api/admin/promotions', { method: 'POST', cookie: ba.cookie, body: { type: 'NEWS', title: { uz: 'Umumiy' }, badge: { uz: '' }, body: { uz: '' }, branchId: null } });
  check('Filial admin umumiy aksiya → 403', r.status === 403, String(r.status));
  r = await req('/api/admin/users', { cookie: ba.cookie });
  check('Foydalanuvchilar (filial admin) → 403', r.status === 403, String(r.status));
  r = await req('/api/admin/settings', { method: 'POST', cookie: ba.cookie, body: {} });
  check('Sozlamalar (filial admin) → 403', r.status === 403, String(r.status));
  r = await req('/api/admin/zones/zn_chorvoq_standart', { method: 'PUT', cookie: ba.cookie, body: { ...own, price1: 460000 } });
  check("O'z zonasini tahrirlash → 200", r.status === 200 && r.json.item.price1 === 460000, String(r.status));

  // --- Funksional ---
  r = await req('/api/admin/zones', { method: 'POST', cookie: sa.cookie, body: { ...zone, branchId: 'br_chorvoq', name: 'Lyuks' } });
  check('Bir filialda takroriy zona nomi → 409', r.status === 409, String(r.status));
  r = await req('/api/admin/branches', { method: 'POST', cookie: sa.cookie, body: { name: 'X' } });
  check("Noto'g'ri ma'lumot → 400 va maydonlar ro'yxati", r.status === 400 && Array.isArray(r.json.issues), String(r.status));
  const nb = await req('/api/admin/branches', { method: 'POST', cookie: sa.cookie, body: { name: 'Oromgoh Chorvoq', address: { uz: 'Sinov manzili' }, landmark: { uz: '' }, description: { uz: '' }, phone: '+998901234567', googleMapUrl: 'https://www.google.com/maps/@41.30,69.24,12z' } });
  check('Filial qo‘shildi, slug noyoblashdi, koordinata havoladan olindi', nb.status === 201 && nb.json.item.slug === 'oromgoh-chorvoq' && nb.json.item.lat === 41.3, JSON.stringify(nb.json?.item ?? nb.json));
  const bid = nb.json?.item?.id;
  const nz = await req('/api/admin/zones', { method: 'POST', cookie: sa.cookie, body: { ...zone, branchId: bid, name: 'Sinov joyi' } });
  const np = await req('/api/admin/promotions', { method: 'POST', cookie: sa.cookie, body: { type: 'NEWS', title: { uz: 'Faqat o‘zbekcha sarlavha' }, badge: { uz: 'Yangi' }, body: { uz: 'Faqat o‘zbekcha matn' }, branchId: bid } });
  const np2 = await req('/api/admin/promotions', { method: 'POST', cookie: sa.cookie, body: { type: 'NEWS', title: { uz: 'Faqat o‘zbekcha sarlavha' }, badge: { uz: '' }, body: { uz: '' } } });
  check('Aksiya slug takrorlanganda noyoblashadi', np.status === 201 && np2.status === 201 && np2.json.item.slug !== np.json.item.slug, `${np.json?.item?.slug} / ${np2.json?.item?.slug}`);
  const en = await req(`/en/promotions/${np.json.item.slug}`);
  check("Til: tarjimasiz maydon o'zbekcha ko'rinadi (bo'sh emas)", en.status === 200 && en.text.includes('Faqat o‘zbekcha matn'), String(en.status));
  r = await req(`/api/admin/branches/${bid}`, { method: 'DELETE', cookie: sa.cookie });
  const zAfter = await req(`/api/admin/zones/${nz.json.item.id}`, { cookie: sa.cookie });
  const pAfter = await req(`/api/admin/promotions/${np.json.item.id}`, { cookie: sa.cookie });
  check("Filial o'chirilsa: zonalari o'chadi, aksiyalari qoladi", r.status === 200 && zAfter.status === 404 && pAfter.status === 200 && pAfter.json.item.branchId === null, `${r.status} ${zAfter.status} ${pAfter.status}`);
  await req(`/api/admin/promotions/${np.json.item.id}`, { method: 'DELETE', cookie: sa.cookie });
  await req(`/api/admin/promotions/${np2.json.item.id}`, { method: 'DELETE', cookie: sa.cookie });

  // --- Fayl yuklash ---
  const fd1 = new FormData(); fd1.append('file', new Blob(['<?php echo 1;']), 'x.jpg');
  r = await req('/api/admin/upload', { method: 'POST', cookie: sa.cookie, raw: fd1 });
  check("Noto'g'ri fayl turi → 400", r.status === 400, String(r.status));
  const big = new Uint8Array(4.6 * 1024 * 1024); big.set([0xff, 0xd8, 0xff]);
  const fd2 = new FormData(); fd2.append('file', new Blob([big], { type: 'image/jpeg' }), 'big.jpg');
  r = await req('/api/admin/upload', { method: 'POST', cookie: sa.cookie, raw: fd2 });
  check('4,5 MB dan katta fayl → 400', r.status === 400, String(r.status));
  const webp = Uint8Array.from(Buffer.from('UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoBAAEAAwA0JaQAA3AA/vuUAAA=', 'base64'));
  const fd3 = new FormData(); fd3.append('file', new Blob([webp], { type: 'image/webp' }), 'ok.webp');
  r = await req('/api/admin/upload', { method: 'POST', cookie: sa.cookie, raw: fd3 });
  check('WebP rasm yuklanadi', r.status === 201 && /^\/uploads\/.+\.webp$/.test(r.json.url), JSON.stringify(r.json));
  if (r.status === 201) { const g = await fetch(BASE + r.json.url); check('Yuklangan rasm ochiladi', g.status === 200 && g.headers.get('content-type') === 'image/webp'); }
  const fd4 = new FormData(); fd4.append('file', new Blob([webp]), 'ok.webp');
  r = await req('/api/admin/upload', { method: 'POST', raw: fd4 });
  check('Sessiyasiz yuklash → 401', r.status === 401, String(r.status));

  // --- Telegram webhook ---
  r = await req('/api/telegram/webhook', { method: 'POST', body: { update_id: 1 } });
  check('Webhook tokensiz → 401 yoki 503 (bot o‘chirilgan)', r.status === 401 || r.status === 503, String(r.status));
  r = await req('/api/telegram/webhook', { method: 'POST', body: { update_id: 1 }, headers: { 'x-telegram-bot-api-secret-token': 'notogri' } });
  check("Webhook noto'g'ri token → 401 yoki 503", r.status === 401 || r.status === 503, String(r.status));

  // --- Qidiruv ---
  const t0 = Date.now();
  r = await req('/api/search?q=lyuks&locale=ru');
  check('Qidiruv: guruhlangan natija, 1 soniyagacha', r.status === 200 && r.json.zones.length > 0 && Date.now() - t0 < 1000, `${Date.now() - t0} ms`);
  check('Qidiruv: zona natijasida jihozlar qisqacha', /м²/.test(r.json.zones[0]?.subtitle ?? ''), r.json.zones[0]?.subtitle);
  r = await req('/api/search?q=kuzgi&locale=uz');
  check("Qidiruv: muddati o'tgan aksiya chiqmaydi", r.status === 200 && r.json.promotions.length === 0);
  r = await req('/api/search?q=arashan&locale=uz');
  check("Qidiruv: faol bo'lmagan filial chiqmaydi", r.status === 200 && r.json.branches.length === 0);

  // --- Sahifalar ---
  for (const l of ['uz', 'ru', 'en']) {
    const s = Date.now(); r = await req(`/${l}`);
    check(`/${l} bosh sahifa ochiladi (${Date.now() - s} ms)`, r.status === 200 && r.text.includes(`lang="${l}"`), String(r.status));
    r = await req(`/${l}/branches/chorvoq`); check(`/${l}/branches/chorvoq ochiladi`, r.status === 200);
    r = await req(`/${l}/yoq-sahifa`); check(`/${l} uchun 404 sahifasi`, r.status === 404);
  }
  r = await req('/uz/branches/arashan'); check("Faol bo'lmagan filial sahifasi → 404", r.status === 404);
  r = await req('/uz/promotions/kuzgi-chegirma'); check("Muddati o'tgan aksiya sahifasi → 404", r.status === 404);

  console.log(results.join('\n'));
  console.log(`\nJami: ${pass} PASS, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
