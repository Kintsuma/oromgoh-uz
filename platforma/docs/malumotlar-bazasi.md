# Ma'lumotlar bazasi sxemasi (TZ 4.3.2)

Ma'lumotlar PostgreSQL 16 bazasida saqlanadi, u bilan Prisma 5 ORM orqali ishlanadi. Sxema [`prisma/schema.prisma`](../prisma/schema.prisma) faylida, migratsiyalar [`prisma/migrations/`](../prisma/migrations) papkasida.

Uch tilli maydonlar `JSONB` ustunida `{"uz": "...", "ru": "...", "en": "..."}` ko'rinishida saqlanadi. O'zbekcha qiymat asosiy: tarjima bo'sh bo'lsa, o'zbekcha matn ko'rsatiladi.

## Jadvallar

### User — administratorlar
| Maydon | Turi | Izoh |
|---|---|---|
| id | text, PK | cuid |
| email | text, **noyob** | kichik harflarda |
| passwordHash | text | bcrypt xeshi (ochiq parol saqlanmaydi) |
| name | text | |
| role | enum Role | `SUPER_ADMIN`, `BRANCH_ADMIN` |
| branchId | text → Branch.id | `ON DELETE SET NULL` |
| mustChangePassword | boolean | birinchi kirishda parolni almashtirish |
| createdAt, updatedAt | timestamp | |

### Branch — filiallar
| Maydon | Turi | Izoh |
|---|---|---|
| id | text, PK | |
| slug | text, **noyob** | sahifa manzili |
| name | text | |
| address, landmark, description | jsonb | uch tilda |
| phone, telegram, bookingBot | text | |
| yandexMapUrl, googleMapUrl | text | |
| lat, lng | double | koordinatalar |
| workHours | text | standart `24/7` |
| image | text | asosiy rasm |
| gallery | text[] | galereya |
| isActive | boolean | faol bo'lmagani saytda ko'rinmaydi |
| sortOrder | int | tartib |

### Zone — xonalar va joylar
| Maydon | Turi | Izoh |
|---|---|---|
| id | text, PK | |
| branchId | text → Branch.id | `ON DELETE CASCADE` — filial bilan birga o'chadi |
| slug, name | text | filial ichida **noyob** (`branchId+slug`, `branchId+name`) |
| type | enum ZoneType | `STANDARD, FAMILY, LUXE, VILLA, TOPCHAN, CUSTOM` |
| description | jsonb | uch tilda |
| unitCount | int | xonalar / joylar soni |
| price1, price3, price5, price7, priceDay, priceWeekend | int, null | butun so'm |
| specs | jsonb | `{ area, capacity, beds, view, bathroom, climate, tv, internet, kitchen, terrace }`, har biri uch tilda |
| extraSpecs | jsonb | `[{ label: {uz,ru,en}, value: {uz,ru,en} }]` |
| image, gallery | text, text[] | |
| sortOrder | int | |

### Promotion — aksiyalar
| Maydon | Turi | Izoh |
|---|---|---|
| id | text, PK | |
| slug | text, **noyob** | |
| type | enum PromotionType | `EVENT, DISCOUNT, PACKAGE, NEWS` |
| title, badge, body, linkText | jsonb | uch tilda |
| image, linkUrl | text | |
| startsAt, endsAt | timestamp | muddati o'tgani ko'rsatilmaydi |
| isFeatured, isActive | boolean | |
| branchId | text → Branch.id | `ON DELETE SET NULL` — filial o'chsa aksiya qoladi |

### SystemSetting — sayt sozlamalari
| Maydon | Turi | Izoh |
|---|---|---|
| key | text, PK | `site` |
| value | jsonb | `siteName, logoUrl, faviconUrl, footer, phone, telegram, instagram, bookingBot, showMap` |

## Indekslar
- `Branch(slug)` noyob, `Branch(isActive, sortOrder)`
- `Zone(branchId)`, `Zone(branchId, slug)` noyob, `Zone(branchId, name)` noyob
- `Promotion(slug)` noyob, `Promotion(isActive, endsAt)`, `Promotion(branchId)`
- `User(email)` noyob, `User(branchId)`

## Migratsiyalar

`prisma migrate deploy` buyrug'i faqat hali qo'llanmagan migratsiyalarni bajaradi. Docker'da buni `migrate` xizmati har bir yangilashda o'zi bajaradi. Sxemani o'zgartirish tartibi:

1. `schema.prisma` faylini tahrirlang.
2. Ishlab chiqish muhitida `npx prisma migrate dev --name ozgarish_nomi` buyrug'ini ishga tushiring — u yangi SQL migratsiya yaratadi.
3. Ustun o'chiriladigan yoki nomi o'zgaradigan bo'lsa, ma'lumotni yangi ustunga ko'chiruvchi SQL qo'shing.
