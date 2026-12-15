'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';

/** Galereya va kattalashtirib ko'rish (lightbox) — TZ 4.1.7 */
export function Gallery({ images, label }: { images: string[]; label: string }) {
  const [i, setI] = useState<number | null>(null);
  const n = images.length;
  useEffect(() => {
    if (i === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setI(null);
      if (e.key === 'ArrowRight') setI(x => (x === null ? x : (x + 1) % n));
      if (e.key === 'ArrowLeft') setI(x => (x === null ? x : (x - 1 + n) % n));
    };
    document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k);
  }, [i, n]);
  if (!n) return null;
  return (
    <>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {images.map((src, k) => (
          <li key={src + k}><button type="button" onClick={() => setI(k)} className="block aspect-[4/3] w-full overflow-hidden rounded-md border border-line hover:border-accent" aria-label={`${label} ${k + 1}/${n}`}>
            <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
          </button></li>
        ))}
      </ul>
      <AnimatePresence>
        {i !== null && (
          <motion.div role="dialog" aria-modal="true" aria-label={label} className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={() => setI(null)}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.img key={i} src={images[i]} alt="" className="max-h-[85vh] max-w-full rounded-md" initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} onClick={e => e.stopPropagation()} />
            {n > 1 && <>
              <button type="button" className="btn absolute left-3 top-1/2 bg-bg/80" aria-label="←" onClick={e => { e.stopPropagation(); setI((i - 1 + n) % n); }}>←</button>
              <button type="button" className="btn absolute right-3 top-1/2 bg-bg/80" aria-label="→" onClick={e => { e.stopPropagation(); setI((i + 1) % n); }}>→</button>
            </>}
            <button type="button" className="btn absolute right-3 top-3 bg-bg/80" aria-label="✕" onClick={() => setI(null)}>✕</button>
            <span className="absolute bottom-4 font-mono text-xs text-muted">{i + 1} / {n}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
