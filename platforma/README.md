# Oromgoh.uz platformasi

Bu yerda Oromgoh.uz dam olish maskanlari tarmog'ining ko'p tilli veb-platformasi joylashgan. U uch qismdan iborat: jamoat sayti, boshqaruv paneli (CMS) va Telegram bot. Platforma «BEZONE Gaming Arena» texnik topshirig'i (TZ) asosida yozilgan va oromgohlarga moslangan:

| TZ dagi atama | Oromgohda |
|---|---|
| Filial (kompyuter klubi) | Filial (dam olish maskani: Chorvoq, Chimyon, Zomin…) |
| Zona (PC, PlayStation, Cinema, Simulyator, Lounge) | Joy turi: Standart, Oilaviy, Lyuks, Villa/kottej, Topchan, Boshqa |
| Kompyuterlar soni | Xonalar / joylar soni |
| Jihozlar (CPU, GPU, RAM, monitor…) | Maydoni, sig'imi, karavotlar, manzara, hammom, iqlim, TV, internet, oshxona, ayvon |
| Narx paketlari: 1, 3, 5, 7 soat, kunduzgi, tungi | 1, 3, 5, 7 kecha, kunduzgi tashrif, dam olish kunlari (2 kecha) |
| Aksiya turlari: turnir, chegirma, tungi paket, yangilik | Tadbir, chegirma, paket, yangilik |

TZ ning har bir bandi qayerda bajarilgani [docs/tz-muvofiqlik.md](docs/tz-muvofiqlik.md) faylida ko'rsatilgan.

## Texnologiyalar (TZ 4.3.4)

- **Sayt va API:** Next.js 14 (App Router, Server Components), React 18, TypeScript 5 (qat'iy rejim).
- **Ma'lumotlar bazasi:** PostgreSQL 16 va Prisma 5.
- **Ko'p tillilik:** next-intl 3.
- **Kirish:** jose (JWT) va bcryptjs.
- **Telegram bot:** grammY.
- **Ko'rinish:** Tailwind CSS 3 va Framer Motion.
- **Rasmlarni siqish:** browser-image-compression.
- **Xarita:** Leaflet va OpenStreetMap.
- **Shriftlar:** Inter va JetBrains Mono (OFL).
- **Joylashtirish:** Docker Compose, Node.js 20, Caddy (avtomatik HTTPS).

Barcha kutubxonalar MIT, Apache 2.0, BSD yoki OFL litsenziyali (TZ 4.1.9).

## Tezkor sinov (bazasiz, namuna ma'lumotlar bilan)

`DATABASE_URL` berilmasa platforma namuna ma'lumotlar bilan ishlaydi (TZ 4.1.1.1). Bu rejimda o'zgarishlar `data/sample-db.json` faylida saqlanadi.

```bash
npm ci
npm run dev                 # http://localhost:3000  →  /uz
```

Boshqaruv paneliga `/admin` manzilidan kiriladi. Namuna hisoblarning paroli `Oromgoh2026!` (uni `SAMPLE_ADMIN_PASSWORD` orqali o'zgartirish mumkin). Birinchi kirishda parolni almashtirish so'raladi.

| Hisob | Rol |
|---|---|
| admin@oromgoh.uz | Bosh administrator |
| chorvoq@oromgoh.uz | Filial administratori (Chorvoq) |
| chimyon@oromgoh.uz | Filial administratori (Chimyon) |

## Serverga joylashtirish (TZ 4.1.8)

Talablar: Linux server (kamida 2 yadro, 2 GB xotira, 20 GB disk), Docker va Docker Compose, domen nomi.

1. Domenning A-yozuvini server IP manziliga yo'naltiring.
2. Sozlamalar faylini tayyorlang:
   ```bash
   cp .env.example .env
   openssl rand -base64 48    # AUTH_SECRET uchun
   openssl rand -hex 24       # POSTGRES_PASSWORD va TELEGRAM_WEBHOOK_SECRET uchun
   nano .env                  # DOMAIN, PUBLIC_URL, AUTH_SECRET, POSTGRES_PASSWORD va bot tokenini kiriting
   ```
3. Platformani ishga tushiring:
   ```bash
   docker compose up -d --build
   docker compose logs migrate    # boshlang'ich administratorlar va vaqtinchalik parol shu yerda
   ```
4. Telegram webhookni o'rnating (bot tokeni BotFather'dan olinadi):
   ```bash
   docker compose run --rm migrate npx tsx bot/set-webhook.ts
   ```
5. `https://DOMAIN/admin` ga kiring va parolni darhol almashtiring.

Ishga tushgandan keyin quyidagilar o'z-o'zidan ishlaydi:
- Tashqariga faqat 80 va 443 portlar ochiq. PostgreSQL faqat ichki tarmoqda.
- HTTPS sertifikatini Caddy o'zi oladi va yangilaydi.
- Konteyner xato bilan to'xtasa, qayta ishga tushadi (`restart: unless-stopped`).
- Rasmlar, sozlamalar va jurnallar `storage` volume'ida saqlanadi, server qayta ishga tushganda yo'qolmaydi.

### Yangilash

```bash
git pull
docker compose up -d --build   # migrate xizmati yangi migratsiyalarni ma'lumot yo'qotmasdan qo'llaydi
```

### Zaxira nusxa va tiklash (TZ 4.1.5, 4.1.6.2)

`backup` xizmati har 24 soatda `backups/` papkasiga ikki fayl yozadi: `db-YYYYMMDD-HHMM.dump` (PostgreSQL) va `uploads-….tar.gz` (rasmlar). Nusxalar 14 kun saqlanadi (`BACKUP_KEEP_DAYS`). `backups/` papkasini boshqa serverga yoki bulutga ham nusxalab turing.

Tiklash buyrug'i:
```bash
./deploy/restore.sh backups/db-20261215-0300.dump backups/uploads-20261215-0300.tar.gz
```
Tiklash odatda bir necha daqiqada tugaydi, bu TZ dagi 4 soatlik talabdan ancha qisqa.

### Telegram bot rejimlari

- **Ishlab chiqarish:** webhook (`/api/telegram/webhook`). So'rovning `X-Telegram-Bot-Api-Secret-Token` sarlavhasi tekshiriladi.
- **Ishlab chiqish:** polling — `npm run bot:polling` yoki `docker compose --profile polling up -d bot`.

## Buyruqlar

| Buyruq | Vazifasi |
|---|---|
| `npm run dev` | ishlab chiqish serveri |
| `npm run build && npm start` | ishlab chiqarish yig'ilmasi |
| `npm run typecheck` | TypeScript qat'iy tekshiruvi |
| `npm run lint` | ESLint |
| `npm test` | birlik sinovlari va bot sinovi |
| `BASE_URL=… npm run test:e2e` | funksional, rollar va xavfsizlik sinovlari |
| `npm run db:migrate` / `npm run db:seed` | migratsiya / boshlang'ich ma'lumotlar |
| `npm run bot:polling` | botni polling rejimida ishga tushirish |

## Hujjatlar (TZ 4.3.7, 6.3)

- [TZ ga muvofiqlik jadvali](docs/tz-muvofiqlik.md)
- [Administrator yo'riqnomasi](docs/administrator-yoriqnomasi.md)
- [Ma'lumotlar bazasi sxemasi](docs/malumotlar-bazasi.md)
- [Sinov dasturi va bayonnomasi](docs/sinov-bayonnomasi.md)
