'use client';
import { useEffect, useState } from 'react';
import { BookingButton } from './Booking';
import { Gallery } from './Gallery';

export type ZoneView = {
  id: string; slug: string; type: string; typeLabel: string; name: string; description: string; image: string | null; gallery: string[];
  units: string; headline: string; main: string; specs: [string, string][]; prices: [string, string][];
};

/** Zonalarni turi bo'yicha saralash tablari: faqat filialda mavjud turlar (TZ 4.2.1.2, V2) */
export function ZoneList({ zones, types, allLabel, labels, booking }: {
  zones: ZoneView[]; types: [string, string][]; allLabel: string;
  labels: { specs: string; prices: string; book: string; gallery: string };
  booking: { phone: string; telegram: string | null; bot: string | null };
}) {
  const [tab, setTab] = useState('ALL');
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => { const h = decodeURIComponent(location.hash.slice(1)); if (h && zones.some(z => z.slug === h)) setOpen(h); }, [zones]);
  const shown = tab === 'ALL' ? zones : zones.filter(z => z.type === tab);
  return (
    <div className="mt-4">
      <div role="tablist" className="flex flex-wrap gap-2">
        {[['ALL', allLabel] as [string, string], ...types].map(([k, l]) => (
          <button key={k} role="tab" type="button" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`rounded-md border px-3 py-1.5 font-mono text-xs uppercase tracking-wider ${tab === k ? 'border-accent bg-accent text-bg' : 'border-line text-muted hover:text-ink'}`}>
            {l} <span className="opacity-60">{k === 'ALL' ? zones.length : zones.filter(z => z.type === k).length}</span>
          </button>
        ))}
      </div>
      <ul className="mt-5 grid gap-4">
        {shown.map(z => {
          const isOpen = open === z.slug;
          return (
            <li key={z.id} id={z.slug} className="card scroll-mt-24 overflow-hidden">
              <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
                <div className="aspect-[4/3] bg-line sm:aspect-auto">{z.image && <img src={z.image} alt="" loading="lazy" className="h-full w-full object-cover" />}</div>
                <div className="min-w-0 p-4 sm:pl-0">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs uppercase tracking-wider text-accent">{z.typeLabel}</span>
                      <h3 className="text-xl font-bold">{z.name}</h3>
                    </div>
                    <span className="chip">{z.units}</span>
                  </div>
                  <p className="mono mt-2 text-lg font-semibold text-accent">{z.headline}</p>
                  {z.main && <p className="mono mt-1 text-xs text-muted">{z.main}</p>}
                  <p className="mt-2 text-sm text-ink/80">{z.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <BookingButton {...booking} zone={z.name} label={labels.book} accent small />
                    <button type="button" className="btn px-3 py-1.5 text-xs" aria-expanded={isOpen} aria-controls={`${z.slug}-more`} onClick={() => setOpen(isOpen ? null : z.slug)}>
                      {labels.specs} / {labels.prices} {isOpen ? '▴' : '▾'}
                    </button>
                  </div>
                </div>
              </div>
              {isOpen && (
                <div id={`${z.slug}-more`} className="grid gap-6 border-t border-line p-4 md:grid-cols-2">
                  <div className="overflow-x-auto">
                    <h4 className="label">{labels.specs}</h4>
                    <table className="w-full text-sm"><tbody>
                      {z.specs.map(([k, v]) => <tr key={k} className="border-b border-line last:border-0"><th scope="row" className="py-1.5 pr-3 text-left font-normal text-muted">{k}</th><td className="mono py-1.5 text-xs">{v}</td></tr>)}
                    </tbody></table>
                  </div>
                  <div>
                    <h4 className="label">{labels.prices}</h4>
                    <table className="w-full text-sm"><tbody>
                      {z.prices.map(([k, v]) => <tr key={k} className="border-b border-line last:border-0"><th scope="row" className="py-1.5 pr-3 text-left font-normal text-muted">{k}</th><td className="mono py-1.5 text-right font-semibold">{v}</td></tr>)}
                    </tbody></table>
                  </div>
                  {z.gallery.length > 0 && <div className="md:col-span-2"><Gallery images={z.gallery} label={`${z.name} — ${labels.gallery}`} /></div>}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
