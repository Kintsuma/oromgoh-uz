'use client';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

/** Aksiyani ulashish: Telegram (t.me/share), qurilma ulashish oynasi, havolani nusxalash (TZ 4.2.1.3) */
export function Share({ title }: { title: string }) {
  const t = useTranslations('promo');
  const [url, setUrl] = useState(''), [copied, setCopied] = useState(false), [canShare, setCanShare] = useState(false);
  useEffect(() => { setUrl(window.location.href); setCanShare(typeof navigator.share === 'function'); }, []);
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); }
    catch { const i = document.createElement('input'); i.value = url; document.body.appendChild(i); i.select(); document.execCommand('copy'); i.remove(); }
    setCopied(true); setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div className="flex flex-wrap gap-2" aria-label={t('share')}>
      <a className="btn" target="_blank" rel="noopener" href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`}>{t('shareTelegram')}</a>
      {canShare && <button type="button" className="btn" onClick={() => navigator.share({ title, url }).catch(() => undefined)}>{t('shareDevice')}</button>}
      <button type="button" className="btn" onClick={copy} aria-live="polite">{copied ? `✓ ${t('copied')}` : t('copy')}</button>
    </div>
  );
}
