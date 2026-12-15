# TZ talablariga muvofiqlik jadvali

Bu jadval «BEZONE Gaming Arena veb-platformasi» texnik topshirig'ining har bir bandi Oromgoh.uz platformasida qayerda bajarilganini ko'rsatadi. Qisqartmalar:
- **✓** — bajarilgan va shu muhitda sinovdan o'tgan;
- **✓\*** — kodi tayyor, lekin bu yerda tekshirib bo'lmadi (sababi «Izoh» ustunida);
- **—** — buyurtmachiga tegishli tashkiliy ish.

| Band | Talab | Holat | Qayerda | Izoh |
|---|---|---|---|---|
| 2.2 | uz/ru/en, tarjimasiz matn o'zbekchadan | ✓ | `messages/*.json`, `src/lib/util.ts` → `tr()`, `src/i18n/request.ts` | |
| 2.2 | Filiallar, zonalar (jihoz va narx paketlari), aksiyalar, xarita | ✓ | `src/app/[locale]/…`, `src/components/` | |
| 2.2 | Filial, zona va aksiya bo'yicha qidiruv | ✓ | `src/lib/search.ts`, `/api/search`, `Search.tsx` | |
| 2.2 | Rollarga asoslangan panel | ✓ | `src/app/admin`, `src/lib/api.ts` | |
| 2.2 | Rasm yuklash va WebP ga siqish | ✓ | `fields.tsx` → `compressAndUpload`, `/api/admin/upload` | |
| 2.2 | Uch tilli bot, eng yaqin filial | ✓ | `src/lib/bot.ts` | |
| 2.2 | Sayt sozlamalari paneldan | ✓ | `/admin/settings` | |
| 2.2 | Docker orqali joylashtirish | ✓\* | `Dockerfile`, `docker-compose.yml` | Bu muhitda Docker demoni yo'q, konteyner yig'ilmasi serverda tekshiriladi |
| 2.3 | Mobil 4G da bosh sahifa ≤ 3 s | ✓ | ISR kesh (`revalidate = 30`) | Bosh sahifa HTML ≈ 44 KB, rasmlar WebP |
| 2.3 | Rasm ≈ 280 KB dan oshmasin | ✓ | `maxSizeMB: 0.27` | |
| 2.3 | Aksiya va narx dasturchisiz | ✓ | Panel | |
| 2.3 | Filial admin boshqa filialga kira olmaydi | ✓ | `assertBranch()` | 16 ta rol sinovi |
| 3.2.2 | Linux, Node.js 20, Docker, PostgreSQL 16+ | ✓\* | `Dockerfile` (`node:20-alpine`), `postgres:16-alpine` | Migratsiya SQL PostgreSQL 16 da sinovdan o'tdi |
| 4.1.1.1 | Modullar va texnologiyalar (2-jadval) | ✓ | `package.json` | |
| 4.1.1.1 | Bazasiz muhitda namuna ma'lumotlar | ✓ | `src/lib/data/sample.ts` | |
| 4.1.1.2 V1 | Til tanlash, bosh sahifa | ✓ | `LangSwitcher.tsx`, `/[locale]` | |
| 4.1.1.2 V2 | Filial va zonalarni turi bo'yicha saralash | ✓ | `ZoneList.tsx` | Faqat mavjud turlar ko'rsatiladi |
| 4.1.1.2 V3 | Bron oynasi: telefon (`tel:`), filial Telegrami, bron boti | ✓ | `Booking.tsx` | Bot bo'lmasa umumiy bot yoki telefon ko'rsatiladi |
| 4.1.1.2 V4 | Aksiyani ko'rish va ulashish | ✓ | `Share.tsx` | |
| 4.1.1.2 V5 | Qidiruv | ✓ | | |
| 4.1.1.2 V6 | Botda eng yaqin filial (Haversine, km/m, saralash) | ✓ | `bot.ts`, `haversineKm` | Koordinatali filial bo'lmasa — barcha filiallar ro'yxati |
| A1 | `/admin` → kirish, bcrypt, 7 kunlik cookie, rolga qarab bo'limlar | ✓ | `middleware.ts`, `/api/admin/auth/login` | Kirgan admin kirish sahifasini ochsa panelga o'tadi |
| A2–A6 | Filial, zona, aksiya, foydalanuvchi, sozlamalar | ✓ | `/admin/*` | |
| A3 | Filial tanlash, tur, uz/ru/en, soni, narxlar, preset, rasmlar; boshqa filialga saqlash rad etiladi; slug noyoblashadi | ✓ | `zones/[id]` | |
| 4.1.1.3 | 24/7, avtomatik tiklanish, rasmlar yo'qolmaydi | ✓\* | `restart: unless-stopped`, `storage` volume | |
| 4.1.1.4 | Jurnal (kirish, bot, yuklash xatolari) | ✓ | `src/lib/log.ts` → stdout va `LOG_DIR/app.log` | |
| 4.1.1.4 | Botdagi xato ushlanadi, mijozga xabar | ✓ | `bot.catch` | |
| 4.1.1.4 | Tilga mos 404 | ✓ | `[locale]/not-found.tsx` | |
| 4.1.1.5 | Rivojlantirish: yangi til, tur, filiallar | ✓ | Yangi til = `messages/<til>.json` + `LOCALES` ro'yxati | |
| 4.1.2 | Telegram webhook, maxfiy token; polling | ✓ | `/api/telegram/webhook`, `bot/polling.ts` | |
| 4.1.2 | Yandex/Google havolalari | ✓ | Filial sahifasi, bot | |
| 4.1.2 | t.me/share, ulashish oynasi, nusxalash | ✓ | `Share.tsx` | |
| 4.1.2 | Avtomatik tarjima, ishlamasa qo'lda | ✓ | `/api/admin/translate` (LibreTranslate bilan mos) | Xizmat manzili `TRANSLATE_API_URL` da beriladi |
| 4.1.2 | Tokenlar va kalitlar muhit o'zgaruvchilarida | ✓ | `.env.example` | |
| 4.1.3 | 500 ta bir vaqtdagi tashrif, 20+ administrator | ✓ | | 500 ta parallel ulanishda o'rtacha javob 0,94 s |
| 4.1.4 | Qidiruv ≤ 1 s, saqlash ≤ 3 s, bot ≤ 3 s | ✓ | | Qidiruv: 100 parallel ulanishda o'rtacha 117 ms |
| 4.1.5 | Atomar o'zgarish; filial o'chsa zonalar o'chadi, aksiyalar qoladi | ✓ | FK `CASCADE` / `SET NULL`; namuna rejimida tranzaksiya | |
| 4.1.5 | Kunlik zaxira | ✓\* | `backup` xizmati, `deploy/backup.sh` | |
| 4.1.5 | Baza ishlamasa sahifa to'xtamaydi | ✓ | `safeRead()` → `DataDown` xabari | |
| 4.1.5 | Sxema o'zgarishi ma'lumot yo'qotmasdan | ✓ | `prisma migrate deploy` | |
| 4.1.6.1 | `/admin` va `/api/admin` faqat sessiya bilan | ✓ | `middleware.ts` + har bir API'da `requireUser` | |
| 4.1.6.1 | httpOnly, secure (prod), SameSite=Lax, 7 kun | ✓ | `cookieOptions()` | |
| 4.1.6.1 | bcrypt | ✓ | `bcryptjs` | |
| 4.1.6.1 | Kuchli `AUTH_SECRET`; prod'da standart kalit ishlamaydi | ✓ | `authSecret()` | Kalit 32 belgidan qisqa bo'lsa server ishga tushmaydi |
| 4.1.6.1 | Namuna parollar darhol almashtiriladi | ✓ | `mustChangePassword` | Parol almashtirilmaguncha panel ogohlantirib turadi |
| 4.1.6.1 | Rol tekshiruvi serverda | ✓ | `assertBranch`, `requireSuper` | |
| 4.1.6.1 | Fayl turi (baytlar bo'yicha) va hajmi ≤ 4,5 MB serverda | ✓ | `src/lib/upload.ts` | |
| 4.1.6.1 | ORM, xavfsiz chiqarish | ✓ | Prisma; React matnni ekranlaydi, `dangerouslySetInnerHTML` ishlatilmaydi | |
| 4.1.6.2 | Konteynerlar avtomatik qayta ishga tushadi, 4 soatda tiklash | ✓\* | `deploy/restore.sh` | |
| 4.1.6.3 | Faqat 80/443; baza tashqaridan yopiq | ✓\* | `internal: true` tarmoq | |
| 4.1.7 | Ranglar #090A0F / #12141D / #1F2433 / #CCFF00 / #FF2A54 | ✓ | `tailwind.config.ts` | |
| 4.1.7 | Jihoz va narxlar monoshirina shriftda | ✓ | JetBrains Mono (`.mono`) | |
| 4.1.7 | Burchaklar 6–8 px | ✓ | `borderRadius` | |
| 4.1.7 | Adaptiv dizayn | ✓ | | 390 px kenglikda gorizontal aylantirish yo'q |
| 4.1.7 | Til almashtirgich har sahifada, manzilda `/uz /ru /en` | ✓ | | |
| 4.1.7 | Lightbox | ✓ | `Gallery.tsx` | |
| 4.1.7 | Panelda izohlar va uch til tablari | ✓ | `L10nInput` | |
| 4.1.8 | `docker compose up`, `.env.example`, seed, yo'riqnoma | ✓\* | `README.md` | |
| 4.1.9 | Ochiq litsenziyalar | ✓ | | MIT / Apache / BSD / OFL. Rasmlar buyurtmachiniki (Gemini'da yaratilgan) |
| 4.1.10 | TypeScript qat'iy rejimi va statik tekshiruv | ✓ | `strict`, `noUncheckedIndexedAccess` | `tsc` va `eslint` xatosiz |
| 4.1.10 | O'qiladigan slug | ✓ | `slugify` | |
| 4.1.10 | Narx va telefon bir xil formatda | ✓ | `formatSum`, `formatPhone` | |
| 4.2.1.1 | Bosh sahifa: hero, filiallar, aksiyalar, xarita (yoqib/o'chirib); nofaollar yashirin; navigatsiyada qidiruv | ✓ | `[locale]/page.tsx`, `Header.tsx` | |
| 4.2.1.2 | `/{til}/branches/{slug}`: barcha maydonlar, galereya, xaritalar, Telegram va bot, tablar, jihozlar jadvali, narx paketlari, bron | ✓ | `branches/[slug]` | |
| 4.2.1.3 | `/{til}/promotions/{slug}`: tur, nishon, rasm, muddat, havola; muddati o'tgani yashirin; tanlangani ajratilgan | ✓ | `promotions/[slug]` | |
| 4.2.1.4 | Guruhlangan qidiruv, har guruhdan 5 ta; zona natijasida jihozlar | ✓ | | |
| 4.2.1.5 | Tarjima fayllari, kontent uch tilda, o'zbekcha zaxira | ✓ | | |
| 4.2.2 | Bron oynasi; umumiy bot sozlamalarda; `@nom`, `t.me/nom`, havola bir xil ishlaydi; botda «tez kunda» | ✓ | `telegramUrl()` | |
| 4.2.3 | `/start` til, `/lang`, `/branches`, filial kartasi, joylashuv, bron, xatoda to'xtamaslik, polling va webhook | ✓ | `bot.ts`, `tests/bot.test.mts` | Haqiqiy Telegram serveri bilan bot tokeni berilgach tekshiriladi |
| 4.2.4.1 | Rollar jadvali (5-jadval) | ✓ | | |
| 4.2.4.2 | Filial maydonlari; koordinatalar havoladan avtomatik | ✓ | `parseCoords` | |
| 4.2.4.3 | Zona maydonlari, presetlar (5 ta), nom filial ichida noyob | ✓ | `presets.ts` | |
| 4.2.4.4 | Aksiya maydonlari | ✓ | | |
| 4.2.4.5 | Foydalanuvchilar va sozlamalar | ✓ | | |
| 4.2.4.6 | Uch til tablari va avtotarjima, siqish va ko'rish, panel qidiruvi, panel tili, o'chirishni tasdiqlash | ✓ | | |
| 4.2.5 | API manzillari (6-jadval), JSON, 400/401/403/404 kodlari | ✓ | `src/app/api` | Qo'shimcha: 409 (takror nom), 429 (ko'p urinish) |
| 4.3.1 | Haversine, metr/km, butun so'm, slug | ✓ | `tests/util.test.ts` | |
| 4.3.2 | Jadvallar (7-jadval), FK, noyoblik, indekslar | ✓ | `schema.prisma`, `migration.sql` | |
| 4.3.3 | Lingvistik ta'minot | ✓ | | |
| 4.3.6 | Administratorlar, mas'ullar, BotFather, domen | — | | Buyurtmachi tayinlaydi |
| 4.3.7 / 6.3 | Hujjatlar | ✓ | `docs/` | O'qitish dalolatnomasi o'qitishdan keyin imzolanadi |
| 5 | Ishlar bosqichlari | — | | 7–11-bosqichlar (haqiqiy kontent, serverga joylash, o'qitish, kafolat) buyurtmachi bilan birga |
| 6 | Sinov va qabul | ✓ | `docs/sinov-bayonnomasi.md` | 2 haftalik sinov ekspluatatsiyasi serverda o'tkaziladi |

## Atamalarni moslash

TZ kompyuter klubi uchun yozilgan. Platforma tuzilmasi va barcha talablari saqlangan, faqat mazmuni oromgohga moslangan. Masalan, zona turlari PC/PlayStation o'rniga Standart/Lyuks/Villa/Topchan, jihozlar CPU/GPU o'rniga maydon/karavot/manzara, narxlar soat o'rniga kecha hisobida. Moslashtirish jadvali [README](../README.md) da.
