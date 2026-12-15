// Tayyor jihoz to'plamlari (TZ 4.2.4.3): panelda bir bosishda to'ldirish uchun
import type { Specs, ZoneType } from './types';

const L = (uz: string, ru: string, en: string) => ({ uz, ru, en });

export const PRESETS: Record<'STANDARD' | 'FAMILY' | 'LUXE' | 'VILLA' | 'TOPCHAN', { type: ZoneType; specs: Specs }> = {
  STANDARD: { type: 'STANDARD', specs: {
    area: L('28 m²', '28 м²', '28 m²'), capacity: L('3 kishigacha', 'до 3 гостей', 'up to 3 guests'),
    beds: L('1 katta yoki 2 alohida', '1 двуспальная или 2 односпальные', '1 double or 2 twin'), view: L("Tog'", 'Горы', 'Mountains'),
    bathroom: L('Dush, fen', 'Душ, фен', 'Shower, hair dryer'), climate: L('Konditsioner, isitish', 'Кондиционер, отопление', 'Air conditioning, heating'),
    tv: L('43″ Smart TV', '43″ Smart TV', '43″ Smart TV'), internet: L('Wi‑Fi 100 Mbit/s', 'Wi‑Fi 100 Мбит/с', 'Wi‑Fi 100 Mbps'),
    kitchen: L('Choynak, mini-muzlatkich', 'Чайник, мини-холодильник', 'Kettle, mini fridge'), terrace: L('Balkon', 'Балкон', 'Balcony') } },
  FAMILY: { type: 'FAMILY', specs: {
    area: L('45 m²', '45 м²', '45 m²'), capacity: L('5 kishigacha', 'до 5 гостей', 'up to 5 guests'),
    beds: L('1 katta + 2 alohida', '1 двуспальная + 2 односпальные', '1 double + 2 twin'), view: L("Bog' va basseyn", 'Сад и бассейн', 'Garden and pool'),
    bathroom: L('Vanna, dush', 'Ванна, душ', 'Bath, shower'), climate: L('Konditsioner, isitish', 'Кондиционер, отопление', 'Air conditioning, heating'),
    tv: L('50″ Smart TV', '50″ Smart TV', '50″ Smart TV'), internet: L('Wi‑Fi 100 Mbit/s', 'Wi‑Fi 100 Мбит/с', 'Wi‑Fi 100 Mbps'),
    kitchen: L('Choynak, muzlatkich', 'Чайник, холодильник', 'Kettle, fridge'), terrace: L('Ayvon', 'Терраса', 'Terrace') } },
  LUXE: { type: 'LUXE', specs: {
    area: L('60 m²', '60 м²', '60 m²'), capacity: L('3 kishigacha', 'до 3 гостей', 'up to 3 guests'),
    beds: L('1 king-size', '1 king-size', '1 king-size'), view: L('Suv ombori', 'Водохранилище', 'Lake view'),
    bathroom: L('Vanna, yomg‘ir dush, xalat', 'Ванна, тропический душ, халат', 'Bath, rain shower, bathrobe'), climate: L('Konditsioner, pol isitish', 'Кондиционер, тёплый пол', 'Air conditioning, floor heating'),
    tv: L('55″ Smart TV', '55″ Smart TV', '55″ Smart TV'), internet: L('Wi‑Fi 300 Mbit/s', 'Wi‑Fi 300 Мбит/с', 'Wi‑Fi 300 Mbps'),
    kitchen: L('Kofe mashinasi, mini-bar', 'Кофемашина, мини-бар', 'Coffee machine, mini bar'), terrace: L('Alohida ayvon', 'Отдельная терраса', 'Private terrace') } },
  VILLA: { type: 'VILLA', specs: {
    area: L('120 m²', '120 м²', '120 m²'), capacity: L('6 kishigacha', 'до 6 гостей', 'up to 6 guests'),
    beds: L('2 yotoqxona: 2 katta + 2 alohida', '2 спальни: 2 двуспальные + 2 односпальные', '2 bedrooms: 2 double + 2 twin'), view: L("Tog' va suv ombori", 'Горы и водохранилище', 'Mountains and lake'),
    bathroom: L('2 hammom, sauna', '2 санузла, сауна', '2 bathrooms, sauna'), climate: L('Konditsioner, kamin', 'Кондиционер, камин', 'Air conditioning, fireplace'),
    tv: L('2 × 55″ Smart TV', '2 × 55″ Smart TV', '2 × 55″ Smart TV'), internet: L('Wi‑Fi 300 Mbit/s', 'Wi‑Fi 300 Мбит/с', 'Wi‑Fi 300 Mbps'),
    kitchen: L("To'liq oshxona, mangal", 'Полная кухня, мангал', 'Full kitchen, barbecue'), terrace: L('Shaxsiy hovli', 'Собственный двор', 'Private yard') } },
  TOPCHAN: { type: 'TOPCHAN', specs: {
    area: L('12 m²', '12 м²', '12 m²'), capacity: L('8 kishigacha', 'до 8 человек', 'up to 8 people'),
    beds: L("Ko'rpacha va yostiqlar", 'Курпачи и подушки', 'Floor cushions'), view: L('Suv bo‘yi', 'У воды', 'Waterside'),
    bathroom: L('Umumiy dush', 'Общий душ', 'Shared shower'), climate: L('Soyabon, ventilyator', 'Навес, вентилятор', 'Canopy, fan'),
    tv: L('—', '—', '—'), internet: L('Wi‑Fi', 'Wi‑Fi', 'Wi‑Fi'),
    kitchen: L('Mangal, choy servizi', 'Мангал, чайный сервиз', 'Barbecue, tea set'), terrace: L('Ochiq havoda', 'На открытом воздухе', 'Open air') } }
};
