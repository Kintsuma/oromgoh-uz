# Sinov dasturi va bayonnomasi (TZ 6.1)

**Sana:** 2026-yil 15-dekabr
**Muhit:**
- Linux, 2 yadro;
- Node.js 22, Next.js 14.2.18 standalone server;
- namuna ma'lumotlar rejimi;
- PostgreSQL 16.

**Buyruqlar:**
- `npm run typecheck`, `npm run lint`, `npm test`;
- `BASE_URL=http://localhost:3100 npm run test:e2e`;
- Playwright va Chrome bilan ekranni tekshirish.

## Natijalar

| Sinov turi | Nima tekshirildi | Natija |
|---|---|---|
| Statik tekshiruv | TypeScript qat'iy rejimi va ESLint | ✅ xatosiz |
| Birlik sinovlari | Haversine, masofa (m/km), so'm formati, slug va uni noyoblashtirish, Telegram havolalari, xaritadan koordinatalar, o'zbekchaga qaytish, aksiya muddati | ✅ 8/8 |
| Bot sinovi | `/start` va til tanlash, keyingi xabarlar tanlangan tilda, filiallar ro'yxati (nofaol filial yo'q), filial kartasi (manzil, mo'ljal, telefon, ish vaqti, xarita va bron tugmalari), zonalar, «tez kunda» bron, joylashuv bo'yicha saralash (`Oromgoh Chimyon — 58 m`, `Oromgoh Chorvoq — 8.1 km`), mavjud bo'lmagan filial va noma'lum xabar — bot to'xtamaydi | ✅ 4/4 |
| Xavfsizlik sinovi | Sessiyasiz `/admin` → kirish sahifasi; sessiyasiz API → 401; soxta token → 401; noto'g'ri parol → 401; cookie xususiyatlari (HttpOnly, SameSite=Lax, 7 kun); noto'g'ri fayl turi → 400; 4,5 MB dan katta fayl → 400; sessiyasiz yuklash → 401; webhook tokensiz va noto'g'ri token bilan → 401 | ✅ 11/11 |
| Rollar sinovi | Filial admini boshqa filialni ko'rish, o'zgartirish va o'chirishga, filial qo'shishga, boshqa filial zonalarini ko'rish, qo'shish, ko'chirish va o'chirishga, boshqa filialga yoki umumiy aksiya qo'shishga, foydalanuvchilar va sozlamalarga urindi — barchasi 403. O'z zonasini tahrirlash — 200 | ✅ 16/16 |
| Funksional sinov | Takroriy zona nomi → 409; noto'g'ri ma'lumot → 400 va maydonlar ro'yxati; yangi filial (slug noyoblashdi, koordinatalar havoladan olindi); aksiya slugi noyoblashdi; filial o'chirilganda zonalari o'chdi, aksiyalari qoldi; qidiruv guruhlangan, muddati o'tgan aksiya va nofaol filial chiqmaydi; zona natijasida jihozlar | ✅ 12/12 |
| Til sinovi | `/uz`, `/ru`, `/en` sahifalari va 404 sahifasi; faqat o'zbekcha matnli aksiya `/en` sahifasida bo'sh emas | ✅ 10/10 |
| Moslik sinovi | Chrome: 1366 px va 390 px (telefon). Telefonda gorizontal aylantirish yo'q; menyu, qidiruv, bron oynasi va lightbox ishlaydi | ✅ Chrome. Safari, Firefox va Edge qabul paytida tekshiriladi |
| Tezlik sinovi | autocannon, 500 ta parallel ulanish, 15 s: bosh sahifa o'rtacha 0,94 s (97,5% — 1,4 s), filial sahifasi o'rtacha 1,16 s, qidiruv (100 ulanish) o'rtacha 117 ms. Bitta so'rov: 20–40 ms | ✅ TZ 4.1.4 ko'rsatkichlari ichida |
| Ma'lumotlar bazasi | `migration.sql` PostgreSQL 16 da qo'llandi: 5 jadval; `Zone(branchId,name)` takrorini rad etdi; filial o'chirilganda `CASCADE` zonalarni o'chirdi, aksiyaning `branchId` qiymati NULL bo'ldi | ✅ |
| Tiklash sinovi | `pg_dump` / `pg_restore` va konteynerni qayta ishga tushirish | ⏳ Serverda, Docker bilan o'tkaziladi |

**Jami:** avtomatik sinovlar 63/63 o'tdi.

## Bu muhitda tekshirib bo'lmaganlar

Quyidagilar serverga joylashtirilgandan keyin, qabul paytida tekshiriladi:

1. **Docker konteynerlari.** `docker compose up` buyrug'i, Caddy HTTPS va kunlik zaxira. Bu muhitda Docker demoni yo'q.
2. **Prisma orqali PostgreSQL bilan ishlash.** Prisma dvigatelini yuklab olish bu tarmoqda bloklangan. Shuning uchun sxema tekshirildi va SQL migratsiya PostgreSQL 16 da alohida sinaldi. Ilova esa namuna ma'lumotlar rejimida sinaldi. Ikkala rejim ham bir xil interfeysdan foydalanadi (`src/lib/data/repo.ts`). Docker yig'ilmasi Prisma dvigatelini o'zi yuklab oladi.
3. **Haqiqiy Telegram.** Bot tokeni va webhook. Bot mantig'i Telegram serverisiz to'liq sinaldi.
4. **Avtomatik tarjima.** LibreTranslate bilan mos xizmat manzili berilgach ishlaydi. Manzil berilmasa, panel «qo'lda kiriting» deb xabar beradi.
5. **Xarita plitkalari.** OpenStreetMap plitkalari bu muhitda yuklanmadi (tarmoq cheklovi). Belgilar va oynachalar esa ishladi.

## Qabul tartibi (TZ 6.2) — tavsiya

1. Serverga joylashtiring (README → «Serverga joylashtirish»).
2. `npm run test:e2e` sinovini server manziliga qarshi ishga tushiring. Bu sinov ma'lumot qo'shib o'chiradi, shuning uchun uni haqiqiy ma'lumot kiritilishidan oldin ishga tushiring.
3. Komissiya [TZ muvofiqlik jadvali](tz-muvofiqlik.md) bo'yicha qo'lda tekshiradi.
4. Platforma 2 hafta sinov tariqasida ishlatiladi. Shundan keyin qabul dalolatnomasi imzolanadi.
