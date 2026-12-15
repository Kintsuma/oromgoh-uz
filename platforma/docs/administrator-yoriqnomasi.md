# Administrator yo'riqnomasi

## Kirish

1. Brauzerda `https://SAYT/admin` manzilini oching. Sayt pastidagi «Xodimlar uchun» havolasi ham shu yerga olib boradi.
2. Elektron pochta va parolni kiriting.
3. Birinchi kirishda **Profil** sahifasi ochiladi. Boshlang'ich parolni yangisiga almashtiring. Yangi parol kamida 10 belgidan iborat bo'lishi va harf hamda raqamni o'z ichiga olishi kerak.
4. Sessiya 7 kun amal qiladi. Ishni tugatgach, yuqoridagi **Chiqish** tugmasini bosing.

Panel tilini yuqoridagi UZ / RU / EN tugmalari bilan almashtirish mumkin. Yuqoridagi qidiruv oynasi filial, joy, aksiya va foydalanuvchilarni nomi bo'yicha topadi.

## Rollar

| Imkoniyat | Bosh administrator | Filial administratori |
|---|---|---|
| Filial qo'shish va o'chirish | ✓ | — |
| Filial aloqa ma'lumotlarini tahrirlash | barcha filiallar | faqat o'z filiali |
| Xonalar va joylarni boshqarish | barcha filiallar | faqat o'z filiali |
| Aksiyalarni boshqarish | barchasi | faqat o'z filialiga biriktirilganlar |
| Foydalanuvchilar | ✓ | — |
| Sayt sozlamalari | ✓ | — |

Huquqlar serverda tekshiriladi. Filial administratori boshqa filial ma'lumotiga so'rov yuborsa, server uni rad etadi.

## Filiallar

**Filiallar** bo'limida **Qo'shish** tugmasini bosing yoki ro'yxatdagi filialni oching. Shaklda quyidagi maydonlar bor:

- **Nomi** majburiy. **Slug** — sahifa manzili (`/uz/branches/slug`). Slug bo'sh qolsa, nomdan avtomatik yasaladi.
- **Manzil, mo'ljal va tavsif** uch tilda kiritiladi. Har bir maydon yonida UZ / RU / EN tablari bor. Qizil rangli tab o'sha tilda matn hali kiritilmaganini bildiradi. Tarjima kiritilmagan bo'lsa, saytda o'zbekcha matn ko'rsatiladi.
- **«O'zbekchadan avtomatik tarjima»** tugmasi rus va ingliz tablarini to'ldiradi. Tarjima xizmati sozlanmagan yoki ishlamasa, matnni qo'lda kiriting.
- **Telefon** `+998 90 123 45 67` ko'rinishida kiritiladi.
- **Telegram** va **bron boti** `@nom`, `t.me/nom` yoki to'liq havola ko'rinishida yozilishi mumkin. Bron boti bo'sh qolsa, umumiy bron boti ko'rsatiladi.
- **Koordinatalar**: `41.6247, 70.0306` ko'rinishida yozing yoki Google/Yandex xarita havolasini qo'ying. Koordinatalar havoladan avtomatik ajratiladi. Ular saytdagi xaritada va botning «Eng yaqin filial» funksiyasida ishlatiladi.
- **Asosiy rasm va galereya**: JPEG, PNG yoki WebP fayl tanlang. Rasm yuborilishidan oldin brauzerning o'zida WebP formatga siqiladi (≈280 KB). Server 4,5 MB dan katta yoki rasm bo'lmagan faylni qabul qilmaydi.
- **«Saytda ko'rsatilsin»** belgisi olib tashlansa, filial saytda ham, botda ham ko'rinmaydi.
- **Tartib raqami**: kichik raqamli filial ro'yxatda yuqorida turadi.

Filial o'chirilsa, uning barcha xonalari va joylari ham o'chadi. Aksiyalar esa saqlanib qoladi va «barcha filiallar uchun» bo'lib qoladi. O'chirishdan oldin tasdiqlash so'raladi.

## Xonalar va joylar

1. **Filial** va **turni** tanlang: Standart, Oilaviy, Lyuks, Villa, Topchan yoki Boshqa. Filial administratori uchun filial o'zi tanlanadi.
2. **Nomi** — bir filial ichida takrorlanmasligi kerak.
3. **Xonalar / joylar soni** va **narxlar**ni butun so'mda kiriting: 1, 3, 5, 7 kecha, kunduzgi tashrif va dam olish kunlari. Bo'sh qolgan narx paketi saytda ko'rsatilmaydi.
4. **Jihozlar**: «Tayyor to'plam» ro'yxatidan turni tanlab **To'ldirish** tugmasini bosing — barcha maydonlar uch tilda to'ladi. Keyin kerakli joylarini o'zgartiring.
5. **Qo'shimcha xarakteristikalar** bo'limiga istalgancha qator qo'shish mumkin, masalan «Nonushta — narxga kiradi».
6. **Saqlash** tugmasini bosing. Joy saytdagi filial sahifasida darhol ko'rinadi.

## Aksiyalar

- **Turi**: tadbir, chegirma, paket yoki yangilik.
- **Sarlavha, nishon matni va matn** uch tilda kiritiladi. Nishon matni rasm ustida ko'rinadi, masalan `−10%`.
- **Boshlanish va tugash sanalari**: muddati o'tgan aksiya saytdan avtomatik yo'qoladi.
- **Tanlangan** belgisi qo'yilsa, aksiya ro'yxatda birinchi turadi va ajratib ko'rsatiladi.
- **Tashqi havola** va uning matni ixtiyoriy.
- Aksiyani filialga biriktirish mumkin. Filial administratori aksiyani faqat o'z filialiga biriktira oladi.

Saytdagi aksiya sahifasida uni Telegramda ulashish, telefonning ulashish oynasini ochish va havolani nusxalash tugmalari bor.

## Foydalanuvchilar (faqat bosh administrator)

- Yangi administrator qo'shish uchun ism, elektron pochta, rol, filial (filial administratori uchun) va vaqtinchalik parolni kiriting. Yangi foydalanuvchi birinchi kirishda parolini almashtiradi.
- Ro'yxatdan foydalanuvchining rolini, filialini va parolini o'zgartirish yoki uni o'chirish mumkin.
- O'zingizni o'chira olmaysiz. Oxirgi bosh administratorning rolini ham o'zgartirib bo'lmaydi.

## Sozlamalar (faqat bosh administrator)

Bu bo'limda quyidagilar o'zgartiriladi:
- sayt nomi, logotip va favicon;
- footer matni (uch tilda);
- aloqa telefoni, Telegram va Instagram manzillari;
- umumiy bron boti;
- bosh sahifada xaritani ko'rsatish yoki yashirish.

## Ma'lumotlar aniqligi

Narx, ish vaqti va telefon kabi ma'lumotlarning aniqligi uchun buyurtmachi javob beradi (TZ 4.1.11). Biror ma'lumot o'zgarganda uni panelda o'sha kuni yangilang.
