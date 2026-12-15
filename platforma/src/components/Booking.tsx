'use client';
import { useTranslations } from 'next-intl';
import { useCallback, useState } from 'react';
import { formatPhone, telHref, telegramHandle, telegramUrl } from '@/lib/util';
import { Modal } from './Modal';

/** V3: bron oynasi — filial telefoni, filial Telegrami va bron boti (TZ 4.2.2) */
export function BookingButton({ phone, telegram, bot, label, zone, accent = false, small = false }: { phone: string; telegram?: string | null; bot?: string | null; label?: string; zone?: string; accent?: boolean; small?: boolean }) {
  const t = useTranslations('booking');
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const tg = telegramUrl(telegram), bt = telegramUrl(bot);
  const opt = 'flex items-center justify-between gap-3 rounded-md border border-line px-4 py-3 hover:border-accent hover:text-accent';
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`btn ${accent ? 'btn-accent' : ''} ${small ? 'px-3 py-1.5 text-xs' : ''}`}>{label ?? t('title')}</button>
      <Modal open={open} onClose={close} label={t('title')}>
        <h2 className="text-xl font-bold">{t('title')}</h2>
        {zone && <p className="mt-1 text-sm"><span className="text-muted">{t('zone')}:</span> <b>{zone}</b></p>}
        <p className="mt-2 text-sm text-muted">{t('lead')}</p>
        <div className="mt-5 grid gap-2">
          <a href={telHref(phone)} className={opt}><span>{t('call')}</span><span className="mono">{formatPhone(phone)}</span></a>
          {tg && <a href={tg} target="_blank" rel="noopener" className={opt}><span>{t('branchTelegram')}</span><span className="mono">{telegramHandle(telegram)}</span></a>}
          {bt && <a href={bt} target="_blank" rel="noopener" className={`${opt} border-accent/50`}><span>{t('bot')}</span><span className="mono">{telegramHandle(bot)}</span></a>}
        </div>
        <div className="mt-5 text-right"><button type="button" className="btn" onClick={close}>{t('close')}</button></div>
      </Modal>
    </>
  );
}
