// Sayt bo'yicha qidiruv (TZ 4.2.1.4): tanlangan tilda, guruhlab, har guruhdan cheklangan miqdorda
import type { Repo } from './data/repo';
import type { Locale } from './types';
import { formatSum, promoVisible, tr } from './util';

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[ʻʼ'`‘’]/g, '').replace(/ё/g, 'е');

export async function searchSite(repo: Repo, q: string, locale: Locale, limit = 5, sumUnit = "so'm", zoneTypeLabel: (t: string) => string = t => t) {
  const needle = norm(q.trim());
  const words = needle.split(/\s+/).filter(Boolean);
  const hit = (...parts: (string | undefined | null)[]) => { const h = norm(parts.filter(Boolean).join(' ')); return words.every(w => h.includes(w)); };
  const [branches, zones, promos] = await Promise.all([repo.listBranches({ activeOnly: true }), repo.listZones(), repo.listPromotions()]);
  const active = new Map(branches.map(b => [b.id, b]));
  return {
    branches: branches.filter(b => hit(b.name, b.slug, tr(b.address, locale), tr(b.landmark, locale), tr(b.description, locale)))
      .slice(0, limit).map(b => ({ id: b.id, title: b.name, subtitle: tr(b.address, locale), href: `/branches/${b.slug}` })),
    zones: zones.filter(z => active.has(z.branchId) && hit(z.name, zoneTypeLabel(z.type), tr(z.description, locale), active.get(z.branchId)?.name, ...Object.values(z.specs).map(v => tr(v, locale))))
      .slice(0, limit).map(z => {
        const b = active.get(z.branchId)!;
        const price = z.price1 ?? z.priceDay;
        return { id: z.id, title: `${z.name} — ${b.name}`, subtitle: [tr(z.specs.area, locale), tr(z.specs.capacity, locale), tr(z.specs.view, locale), price ? formatSum(price, sumUnit) : ''].filter(Boolean).join(' · '), href: `/branches/${b.slug}#${z.slug}` };
      }),
    promotions: promos.filter(p => promoVisible(p) && (!p.branchId || active.has(p.branchId)) && hit(tr(p.title, locale), tr(p.badge, locale), tr(p.body, locale)))
      .slice(0, limit).map(p => ({ id: p.id, title: tr(p.title, locale), subtitle: tr(p.badge, locale), href: `/promotions/${p.slug}` }))
  };
}
