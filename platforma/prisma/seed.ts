// Boshlang'ich ma'lumotlar skripti (TZ 4.1.8): npm run db:seed
// Mavjud yozuvlarni o'zgartirmaydi (faqat yo'qlarini qo'shadi), shuning uchun qayta ishga tushirish xavfsiz.
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Prisma, PrismaClient } from '@prisma/client';
import { SEED_BRANCHES, SEED_PROMOTIONS, SEED_SETTINGS, SEED_USERS, SEED_ZONES } from '../src/lib/data/seed-data';

const prisma = new PrismaClient();
const j = (v: unknown) => v as Prisma.InputJsonValue;

async function main() {
  await prisma.systemSetting.upsert({ where: { key: 'site' }, create: { key: 'site', value: j(SEED_SETTINGS) }, update: {} });
  for (const b of SEED_BRANCHES) {
    const { id, address, landmark, description, ...rest } = b;
    await prisma.branch.upsert({ where: { slug: b.slug }, update: {}, create: { id, ...rest, address: j(address), landmark: j(landmark), description: j(description) } });
  }
  for (const z of SEED_ZONES) {
    const { id, description, specs, extraSpecs, ...rest } = z;
    await prisma.zone.upsert({ where: { branchId_slug: { branchId: z.branchId, slug: z.slug } }, update: {}, create: { id, ...rest, description: j(description), specs: j(specs), extraSpecs: j(extraSpecs) } });
  }
  for (const p of SEED_PROMOTIONS) {
    const { id, title, badge, body, linkText, startsAt, endsAt, ...rest } = p;
    await prisma.promotion.upsert({ where: { slug: p.slug }, update: {}, create: { id, ...rest, title: j(title), badge: j(badge), body: j(body), linkText: linkText ? j(linkText) : Prisma.DbNull, startsAt: startsAt ? new Date(startsAt) : null, endsAt: endsAt ? new Date(endsAt) : null } });
  }
  if ((await prisma.user.count()) === 0) {
    // Namuna parol: birinchi kirishda almashtirish majburiy (mustChangePassword)
    const pw = process.env.SEED_ADMIN_PASSWORD || crypto.randomBytes(9).toString('base64url') + '7a';
    const hash = await bcrypt.hash(pw, 10);
    for (const u of SEED_USERS) await prisma.user.create({ data: { ...u, passwordHash: hash, mustChangePassword: true } });
    console.log('\nBoshlang‘ich administratorlar yaratildi:');
    for (const u of SEED_USERS) console.log(`  ${u.email}  (${u.role})`);
    console.log(`  Vaqtinchalik parol: ${pw}\n  Birinchi kirishda parolni almashtiring!\n`);
  }
  console.log('Seed tugadi.');
}
main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
