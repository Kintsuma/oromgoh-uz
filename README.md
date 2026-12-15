# Oromgoh.uz

Chorvoq bo'yidagi shartli dam olish oromgohi uchun o'quv loyihasi. Unda ikkita sayt bor:

- **Mehmonlar sayti.** Bu ochilganda birinchi chiqadigan sahifa. Mehmon ro'yxatdan o'tadi va keyin login hamda parol bilan kiradi. Saytda quyidagilar bor:
  - elektron hamyon: balans, qancha kunga yetishi, amal qilish muddati;
  - bron qilish va narxni hisoblash;
  - taomnoma va xonaga ovqat buyurtma qilish;
  - aksiyalar;
  - doimiy mijozlar uchun chegirmalar;
  - qulayliklar;
  - savol-javoblar va qabulxonaga xabar yuborish.
- **Xodimlar paneli** (yashirin kirish). Unda uchta daraja bor: Menejer, Xodim va Tozalovchi. Panelda:
  - qabulxona va 1000 ta xona xaritasi (yashil, sariq va qizil holatlar);
  - xodimlarni tasdiqlash;
  - mijozlar hamyoni, bron, buyurtma va xabarlar;
  - xizmatlar va narxlarni sozlash;
  - 2010–2026 yillar statistikasi, 194 davlatdan mehmonlar, aylanadigan yer shari (davlatni bossangiz, yaqinlashib hududlarga bo'linadi) va O'zbekiston viloyatlari xaritasi, logistik regressiya, SVM, qaror daraxti, K-means va bashorat.

> Xarita chegaralari: Natural Earth (jamoat mulki), world-atlas. Yer shari d3 va topojson kutubxonalari bilan chiziladi (cdnjs'dan yuklanadi; internet bo'lmasa tekis xarita ko'rsatiladi).

> Ma'lumotlar sintetik. Ular Airbnb ochiq datasetini kengaytirish orqali yaratilgan va haqiqiy shaxslarga tegishli emas.


## Veb-platforma (TZ bo'yicha): `platforma/`

[`platforma/`](platforma/) papkasida TZ talablariga mos to'liq tizim joylashgan: Next.js 14, PostgreSQL/Prisma, Docker va Telegram bot (grammY). Uning tarkibi:
- uch tilli jamoat sayti (`/uz`, `/ru`, `/en`);
- rollarga asoslangan boshqaruv paneli (`/admin`);
- REST API;
- Telegram bot (joylashuv bo'yicha eng yaqin filial).

Ishga tushirish: [platforma/README.md](platforma/README.md). TZ bandlari bo'yicha muvofiqlik: [platforma/docs/tz-muvofiqlik.md](platforma/docs/tz-muvofiqlik.md).

## Ishga tushirish

**Jonli sayt:** https://kintsuma.github.io/oromgoh-uz/

`index.html` yagona fayl. Uni ikki xil joyda ochish mumkin:
- **claude.ai'da** (Artifact sifatida): ma'lumotlar umumiy bazada saqlanadi, mehmonlar va xodimlar bir-birining o'zgarishlarini ko'radi.
- **Oddiy brauzerda yoki GitHub Pages'da** sayt "namuna rejim"da ishlaydi: barcha funksiyalar ishlaydi, lekin ma'lumotlar faqat shu brauzerda saqlanadi. Saytda "Hammasini tozalash" tugmasi bor.

Xodimlar paneliga kirishning ikki yo'li bor:
- sahifa manzili oxiriga `#xodim` qo'shish;
- mehmonlar saytidagi "Oromgoh.uz" logotipini 2 soniya ichida 5 marta bosish.

## Ulashish huquqlari (claude.ai)

| Kim | Huquq | Nimani ko'radi |
|---|---|---|
| Menejer | sahifa egasi | hammasini |
| Xodim / Tozalovchi | Editor | menejer tasdiqlagandan keyin o'z darajasidagi panelni |
| Mehmon | Contributor | faqat mehmonlar saytini va o'z ma'lumotlarini |

Ma'lumotlar bazasi qoidalari sahifa e'lon qilinganda beriladi. To'liq ro'yxat `docs/` papkasidagi jadvalda.

## Tuzilish

```
index.html          tayyor sayt (build.py natijasi)
build.py            src/ dagi qismlardan index.html yig'adi
src/template.html   HTML va CSS shablon
src/*.js            i18n (uz/ru/en), statistika (app), ish jarayoni (ops), mehmonlar sayti (guest)
src/data/           statistika kubi, model koeffitsientlari, klasterlar, xaritalar
scripts/            datasetni kengaytirish (kengaytir.py, dunyo.py), boyitish, modellar (Python), xaritalar (build_maps.js, build_world.js)
data/               oromgoh_dataset.zip — kengaytirilgan dataset
docs/               rollar va kirish huquqlari jadvali
img/                sayt rasmlari (Google Gemini'da yaratilgan): oromgoh, xonalar, basseyn, SPA, taomlar, sayr, qabulxona
```

O'zgartirishdan keyin saytni qayta yig'ish:

```bash
python build.py
```

## Raqobatchilardan olingan imkoniyatlar (2026-dekabr)

| Imkoniyat | Qayerdan olingan g'oya |
|---|---|
| Ochiq bosh sahifa: sana va mehmonlar bo'yicha qidiruv, hisobsiz narx ko'rish | Booking.com, Expedia, Hyatt (Beldersoy) |
| Xona kartalari: m², sig'im, karavot, manzara; Villa turi | Hyatt Beldersoy, Charos DeLuxe, Crocus Park |
| Mavsumiy va dam olish kunlari narxi, kechalar bo'yicha hisob | Amirsoy ("Choose dates to view prices"), Rixos |
| Takliflar: erta bron −10%, 4–6 kecha −10%, 7+ kecha −15%, 5 yoshgacha bolalar bepul | Rixos, Charos DeLuxe, Hyatt |
| Bepul bekor qilish va joyida to'lov | Booking.com Genius, Rixos |
| Qo'shimcha xizmatlar (transfer, nonushta, SPA, chang'i, kech chiqish) | Mews PMS, Amirsoy |
| Onlayn check-in, darajaga qarab kech chiqish | Mews guest portal, Marriott Bonvoy |
| To'y, banket, konferensiya, topchan so'rovlari | Charos DeLuxe, Hyatt Beldersoy, OLX Charvak |
| Sovg'a sertifikati (kod → hamyon) | O'zbekiston bozori (Texnomart va b.) |
| Faqat dam olganlar sharhi, menejer moderatsiyasi | Amirsoy "Resort Feedback", Booking.com |
| Valyuta: UZS/USD/EUR/RUB | Trip.com, Booking.com |
| Yaqin joylar, iqlim, qish/yoz mavsumlari | Amirsoy, Dustlik (tutu.ru) |
| Xodimlar: 14 kunlik bandlik, ADR, RevPAR | Mews PMS |
