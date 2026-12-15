// Panel API uchun umumiy amallar: slug, koordinatalar, huquqlar
import type { Repo } from './data/repo';
import type { Branch, User } from './types';
import { parseCoords, slugify, uniqueSlug } from './util';
import type { z } from 'zod';
import type { branchSchema } from './schemas';

type BranchIn = z.infer<typeof branchSchema>;

export async function prepareBranch(repo: Repo, d: BranchIn, selfId?: string): Promise<Omit<Branch, 'id'>> {
  const all = await repo.listBranches();
  const slug = uniqueSlug(d.slug || slugify(d.name), all.filter(b => b.id !== selfId).map(b => b.slug));
  let lat = d.lat ?? null, lng = d.lng ?? null;
  // Koordinatalar matndan yoki xarita havolasidan avtomatik ajratiladi (TZ 4.2.4.2)
  const c = parseCoords(d.coords) ?? (lat === null ? parseCoords(d.googleMapUrl) ?? parseCoords(d.yandexMapUrl) : null);
  if (c) { lat = c.lat; lng = c.lng; }
  const { coords: _c, ...rest } = d;
  return { ...rest, slug, lat, lng, landmark: d.landmark, description: d.description, telegram: d.telegram ?? null, bookingBot: d.bookingBot ?? null,
    yandexMapUrl: d.yandexMapUrl ?? null, googleMapUrl: d.googleMapUrl ?? null, image: d.image ?? null };
}

export async function zoneSlug(repo: Repo, branchId: string, name: string, wanted: string, selfId?: string) {
  const zs = (await repo.listZones({ branchId })).filter(z => z.id !== selfId);
  return uniqueSlug(wanted || slugify(name), zs.map(z => z.slug));
}
export async function promoSlug(repo: Repo, title: string, wanted: string, selfId?: string) {
  const ps = (await repo.listPromotions()).filter(p => p.id !== selfId);
  return uniqueSlug(wanted || slugify(title), ps.map(p => p.slug));
}
export const isSuper = (u: User) => u.role === 'SUPER_ADMIN';
