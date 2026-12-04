/* ================= Raqobatchilardan olingan g'oyalar: ochiq bosh sahifa, mavsumiy narx, takliflar, qo'shimcha xizmatlar,
   onlayn check-in, tadbirlar, sovg'a sertifikati, sharhlar, valyuta, bandlik taqvimi ================= */

/* ---- valyuta (taxminiy kurs; faqat ko'rsatish uchun, hisob so'mda yuritiladi) ---- */
const CUR_RATE = { UZS: 1, USD: 12600, EUR: 13700, RUB: 150 };
let CUR = 'UZS'; try { const c = localStorage.getItem('oromgoh_cur'); if (CUR_RATE[c]) CUR = c; } catch (e) {}
function money(n) {
  n = +n || 0;
  if (!GMODE || CUR === 'UZS') return `${fmt(n)} ${t('som')}`;
  const v = n / CUR_RATE[CUR], s = { USD: '$', EUR: '€', RUB: '₽' }[CUR];
  return `≈ ${v >= 100 ? fmt(Math.round(v)) : v.toFixed(1)} ${s}`;
}

/* ---- mavsumiy narx (Booking/Expedia: sana tanlansa narx; Rixos: mavsum va dam olish kunlari) ---- */
const DEF_MAVSUM = { yoz: 1.25, qish: 1.15, past: 0.85, dam: 1.1 };
const mavsum = () => { const m = (KAT.sozlama || {}).mavsum || {}; const o = { ...DEF_MAVSUM }; Object.keys(o).forEach(k => { if (+m[k] > 0) o[k] = +m[k]; }); return o; };
function seasonOf(d) { const m = +d.slice(5, 7), day = +d.slice(8, 10); if (m >= 6 && m <= 8) return 'yoz'; if ((m === 12 && day >= 20) || m === 1 || m === 2) return 'qish'; if (m === 11 || m === 3) return 'past'; return 'oddiy'; }
function nightPrice(d, r) {
  const ms = mavsum(), s = seasonOf(d), f = s === 'oddiy' ? 1 : ms[s], wd = new Date(d + 'T12:00:00').getDay();
  return Math.round(soz().narx * r.k * f * (wd === 5 || wd === 6 ? ms.dam : 1) / 1000) * 1000;
}
/* qo'shimcha xizmatlar (Mews: bron va check-in vaqtida xizmat qo'shish) */
const ADDONS = [{ k: 'transfer', narx: 350000, per: 'bir' }, { k: 'nonushta', narx: 60000, per: 'kk' }, { k: 'spa', narx: 300000, per: 'bir' }, { k: 'chang', narx: 250000, per: 'kk', qish: true }, { k: 'kech', narx: 150000, per: 'bir' }];
/* takliflar (Rixos: erta bron, kamida N kecha) */
const OFFERS = [{ k: 'erta', p: 10, test: q => q.lead >= 30 }, { k: 'uzoq7', p: 15, test: q => q.n >= 7 }, { k: 'uzoq4', p: 10, test: q => q.n >= 4 && q.n < 7 }];
function quote(s, tierCh = 0) {
  const types = roomTypes(), r = types[+s.tur || 0] || types[0], n = s.kel && s.ket ? daysBetween(s.kel, s.ket) : 0;
  if (!(n > 0)) return { n: 0, r };
  const a = Math.max(1, +s.katta || 1), c = Math.max(0, +s.bola || 0), kk = Math.max(0, +s.kichik || 0), ppl = a + c * 0.5;
  const nights = []; let base = 0;
  for (let i = 0; i < n; i++) { const d = addDays(s.kel, i), p = nightPrice(d, r); nights.push([d, p, seasonOf(d)]); base += p; }
  const room = Math.round(base * ppl), lead = daysBetween(today(), s.kel);
  const best = OFFERS.filter(o => o.test({ n, lead })).sort((x, y) => y.p - x.p)[0] || null;
  const disc = best ? Math.round(room * best.p / 100) : 0, tierDisc = Math.round((room - disc) * tierCh / 100);
  const add = (s.addons || []).map(k => { const o = ADDONS.find(x => x.k === k); return o ? [k, o.per === 'bir' ? o.narx : o.narx * (a + c) * n] : null; }).filter(Boolean);
  const addSum = add.reduce((x, y) => x + y[1], 0);
  return { r, n, a, c, kk, nights, ppl, room, best, disc, tierDisc, add, addSum, total: room - disc - tierDisc + addSum, from: Math.min(...nights.map(x => x[1])), over: a + c + kk > (r.kishi || 9) };
}
function quoteHtml(q, tierCh) {
  if (!q.n) return `<span>${t('bron_dates')}</span>`;
  const seasons = [...new Set(q.nights.map(x => x[2]))].map(s => t('ms_' + s)).join(', ');
  return `<div class="qt">
    <div class="qt-row"><span>${t('qt_room', { t: esc(q.r.nom), n: q.n, p: fmt(q.ppl) })}<br><small>${t('qt_season', { s: seasons })}</small></span><b>${money(q.room)}</b></div>
    ${q.best ? `<div class="qt-row ok"><span>${t('of_' + q.best.k)} (−${q.best.p}%)</span><b>−${money(q.disc)}</b></div>` : ''}
    ${q.tierDisc ? `<div class="qt-row ok"><span>${t('qt_tier', { c: tierCh })}</span><b>−${money(q.tierDisc)}</b></div>` : ''}
    ${q.add.map(([k, v]) => `<div class="qt-row"><span>+ ${t('ad_' + k)}</span><b>${money(v)}</b></div>`).join('')}
    <div class="qt-row tot"><span>${t('qt_total')}</span><b>${money(q.total)}</b></div>
    ${q.kk ? `<small>${t('qt_kids_free', { n: q.kk })}</small>` : ''}${q.over ? `<small class="warn">${t('qt_over', { n: q.r.kishi })}</small>` : ''}
    <small>${t('qt_policy')}</small></div>`;
}

/* ---- ochiq bosh sahifa (kirishdan oldin): qidiruv, xonalar, takliflar, mavsumlar, tadbirlar, sharhlar, yaqin joylar, iqlim ---- */
let GSRCH = null, GAFTER = null;
const srch = () => GSRCH || (GSRCH = { kel: addDays(today(), 7), ket: addDays(today(), 10), katta: 2, bola: 0, kichik: 0 });
const NEAR = [['near_dam', 5], ['near_amirsoy', 22], ['near_beldersoy', 24], ['near_chimgan', 28], ['near_ugam', 1], ['near_tashkent', 80], ['near_airport', 85]];
const CLIMATE = [3, 5, 11, 18, 23, 29, 32, 31, 26, 19, 11, 5];
function gLanding(authHtml) {
  const s = srch(), types = roomTypes(), rev = KAT.sharhlar || [];
  const avg = rev.length ? (rev.reduce((a, r) => a + (+r.baho || 0), 0) / rev.length).toFixed(1) : null;
  return `<section class="lp-hero"><div class="lp-hero-in"><h1>${t('lp_h1')}</h1><p>${t('lp_sub')}</p>
      <form class="lp-search" id="lp-search" novalidate>
        <label>${t('bron_kel')}<input type="date" id="ls-kel" min="${today()}" value="${esc(s.kel)}"></label>
        <label>${t('bron_ket')}<input type="date" id="ls-ket" min="${addDays(today(), 1)}" value="${esc(s.ket)}"></label>
        <label>${t('bron_katta')}<input type="number" id="ls-katta" min="1" max="10" value="${s.katta}"></label>
        <label>${t('lp_kids')}<input type="number" id="ls-bola" min="0" max="10" value="${s.bola}"></label>
        <label>${t('lp_baby')}<input type="number" id="ls-kichik" min="0" max="5" value="${s.kichik}"></label>
        <button type="submit" class="btn primary">${t('lp_find')}</button>
      </form></div></section>
    <ul class="lp-trust">${['tr_cancel', 'tr_pay', 'tr_kids', 'tr_road'].map(k => `<li>${t(k)}</li>`).join('')}</ul>
    <section class="lp-sec" id="lp-results">${lpResults()}</section>
    <section class="lp-sec"><h2>${t('lp_rooms')}</h2><div class="lp-rooms">${types.map((r, i) => `<article class="lp-room"><img src="${roomImg(r, i)}" alt="" loading="lazy"><div><h3>${esc(r.nom)}</h3>
        <ul class="facts-i"><li>${r.m2} m²</li><li>${t('rm_kishi', { n: r.kishi })}</li><li>${esc(r.karavot)}</li><li>${esc(r.manzara)}</li></ul>
        <p class="price-from">${t('lp_from', { s: money(Math.round(soz().narx * r.k * mavsum().past / 1000) * 1000) })}</p>
        <button type="button" class="btn sm" data-lp-book="${i}">${t('lp_choose')}</button></div></article>`).join('')}</div></section>
    <section class="lp-sec"><h2>${t('lp_offers')}</h2><div class="lp-offers">${OFFERS.map(o => `<div class="lp-offer"><b>−${o.p}%</b><span>${t('of_' + o.k)}</span><small>${t('ofd_' + o.k)}</small></div>`).join('')}
        <div class="lp-offer"><b>0 ${t('som')}</b><span>${t('of_kids')}</span><small>${t('ofd_kids')}</small></div></div></section>
    <section class="lp-sec lp-two"><article class="lp-season"><img src="img/basseyn.webp" alt="" loading="lazy"><div><h3>${t('ss_yoz')}</h3><p>${t('ss_yoz_p')}</p></div></article>
      <article class="lp-season"><img src="img/qish.webp" alt="" loading="lazy"><div><h3>${t('ss_qish')}</h3><p>${t('ss_qish_p')}</p></div></article></section>
    <section class="lp-sec"><h2>${t('lp_events')}</h2><div class="lp-two"><article class="lp-season"><img src="img/banket.webp" alt="" loading="lazy"><div><h3>${t('ev_toy')}</h3><p>${t('ev_toy_p')}</p></div></article>
      <article class="lp-season"><img src="img/konferensiya.webp" alt="" loading="lazy"><div><h3>${t('ev_konf')}</h3><p>${t('ev_konf_p')}</p></div></article></div>
      <p class="hint">${t('ev_how')}</p></section>
    <section class="lp-sec"><h2>${t('lp_reviews')}${avg ? ` <span class="rv-avg">★ ${avg} · ${t('rv_count', { n: rev.length })}</span>` : ''}</h2>
      ${rev.length ? `<div class="rv-list">${rev.slice(-6).reverse().map(r => `<article class="rv"><b>${'★'.repeat(+r.baho || 0)}${'☆'.repeat(5 - (+r.baho || 0))}</b><p>${esc(r.matn)}</p><small>${esc(r.ism)} · ${esc(r.sana)}</small></article>`).join('')}</div>` : `<p class="empty">${t('rv_none')}</p>`}</section>
    <section class="lp-sec lp-two"><div><h2>${t('lp_near')}</h2><ul class="near">${NEAR.map(([k, km]) => `<li><span>${t(k)}</span><b>${km < 2 ? t('near_here') : '≈ ' + km + ' km'}</b></li>`).join('')}</ul></div>
      <div><h2>${t('lp_climate')}</h2><div class="clim">${CLIMATE.map((v, i) => `<div class="clim-c"><i style="height:${Math.max(6, v * 3)}px"></i><b>${v}°</b><small>${(MONTHS_SHORT[LANG] || MONTHS_SHORT.uz)[i]}</small></div>`).join('')}</div><p class="hint">${t('clim_note')}</p></div></section>
    <section class="lp-sec" id="lp-auth"><h2>${t('lp_account')}</h2><p class="hint">${t('lp_account_p')}</p>${authHtml}</section>`;
}
const MONTHS_SHORT = { uz: ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyun', 'Iyul', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'], ru: ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] };
function lpResults() {
  const s = srch(), n = daysBetween(s.kel, s.ket);
  if (!(n > 0)) return `<p class="empty">${t('bron_bad_ket')}</p>`;
  const rows = roomTypes().map((r, i) => ({ i, r, q: quote({ ...s, tur: i }, 0) }));
  return `<h2>${t('lp_results', { a: s.kel, b: s.ket, n })}</h2><div class="lp-res">${rows.map(({ i, r, q }) => `<article class="lp-r ${q.over ? 'over' : ''}"><img src="${roomImg(r, i)}" alt="" loading="lazy">
      <div class="lp-r-main"><h3>${esc(r.nom)}</h3><small>${r.m2} m² · ${t('rm_kishi', { n: r.kishi })} · ${esc(r.manzara)}</small>
      ${q.best ? `<span class="pill gst-qabul">${t('of_' + q.best.k)} −${q.best.p}%</span>` : ''}${q.over ? `<span class="pill gst-rad">${t('qt_over', { n: r.kishi })}</span>` : ''}</div>
      <div class="lp-r-price"><small>${t('lp_total_n', { n })}</small><b>${money(q.total)}</b><small>${t('lp_per', { s: money(Math.round(q.total / n)) })}</small>
      <button type="button" class="btn primary sm" data-lp-book="${i}" ${q.over ? 'disabled' : ''}>${t('lp_book')}</button></div></article>`).join('')}</div>
    <p class="hint">${t('lp_res_note')}</p>`;
}
function wireLanding() {
  const f = $('lp-search'); if (!f) return;
  const read = () => { GSRCH = { kel: $('ls-kel').value, ket: $('ls-ket').value, katta: Math.max(1, +$('ls-katta').value || 1), bola: Math.max(0, +$('ls-bola').value || 0), kichik: Math.max(0, +$('ls-kichik').value || 0) }; };
  f.addEventListener('submit', e => { e.preventDefault(); read(); $('lp-results').innerHTML = lpResults(); wireBook(); $('lp-results').scrollIntoView({ behavior: 'smooth' }); });
  const wireBook = () => document.querySelectorAll('[data-lp-book]').forEach(b => b.onclick = () => {
    read(); GBR = { ...GSRCH, tur: +b.dataset.lpBook }; GAFTER = 'bron';
    const a = $('lp-auth'); a.scrollIntoView({ behavior: 'smooth' }); ggmsg('lp_need_login', { t: roomTypes()[+b.dataset.lpBook].nom }, 'ok');
  });
  wireBook();
}
function gAfterLogin() { GSTAGE = 'in'; const go = GAFTER; GAFTER = null; if (go) goTab(go); else { renderG(); window.scrollTo(0, 0); } }

/* ---- shaxsiy kabinet: yangi bo'limlar ---- */
const EV_TYPES = ['toy', 'banket', 'konf', 'korp', 'topchan'];
function gSection2(w) {
  const p = GPROF || {}, td = today();
  if (GTAB === 'tadbir') {
    const list = arr(p.tadbirlar).slice().reverse();
    return `<div class="lp-two"><figure class="g-banner"><img src="img/banket.webp" alt="" loading="lazy"><figcaption>${t('ev_toy')}</figcaption></figure><figure class="g-banner"><img src="img/konferensiya.webp" alt="" loading="lazy"><figcaption>${t('ev_konf')}</figcaption></figure></div>
      <section class="g-card-l"><h2>${t('ev_new')}</h2><form id="ev-form" class="gform" novalidate>
        <label for="ev-tur">${t('ev_tur')}<select id="ev-tur">${EV_TYPES.map(k => `<option value="${k}">${t('evt_' + k)}</option>`).join('')}</select></label>
        <label for="ev-sana">${t('ev_sana')}<input id="ev-sana" type="date" min="${addDays(td, 1)}" value="${addDays(td, 14)}"></label>
        <label for="ev-n">${t('ev_n')}<input id="ev-n" type="number" min="1" max="1000" value="50"></label>
        <label for="ev-izoh">${t('bron_izoh')}<input id="ev-izoh" maxlength="200" placeholder="${esc(t('ev_izoh_ph'))}"></label>
        <button type="submit" class="btn primary">${t('ev_send')}</button><span class="formmsg" id="ev-msg" role="status"></span></form>
        <p class="hint">${t('ev_how')}</p></section>
      <section class="g-body"><h2>${t('ev_mine')}</h2>${list.length ? `<div class="g-list">${list.map(x => `<div class="g-row"><span><b>${t('evt_' + x.tur)}</b> ${stPill(x.holat)}<br><small>${esc(x.sana)} · ${t('ev_ppl', { n: x.n })}${x.javob ? ' · ' + esc(x.javob) : ''}</small></span></div>`).join('')}</div>` : `<p class="empty">${t('e_ev')}</p>`}</section>`;
  }
  if (GTAB === 'sertifikat') {
    const buys = arr(p.sertBuy).slice().reverse(), uses = arr(p.sertUse).slice().reverse();
    return `<section class="g-card-l cert"><div class="cert-card"><b class="tb-brand">Oromgoh<span>.uz</span></b><span>${t('ct_card')}</span><b class="cert-sum">${money(GCERT || 1000000)}</b></div>
        <div><h2>${t('ct_buy')}</h2><form id="ct-form" class="gform" novalidate>
        <div class="w-amts full">${[500000, 1000000, 2000000, 5000000].map(a => `<button type="button" class="btn sm ${(GCERT || 1000000) === a ? 'sel' : ''}" data-ct="${a}">${fmt(a)}</button>`).join('')}</div>
        <label for="ct-kim">${t('ct_kim')}<input id="ct-kim" maxlength="60" placeholder="${esc(t('ct_kim_ph'))}"></label>
        <label for="ct-matn">${t('ct_matn')}<input id="ct-matn" maxlength="120" placeholder="${esc(t('ct_matn_ph'))}"></label>
        <button type="submit" class="btn primary">${t('ct_send')}</button><span class="formmsg" id="ct-msg" role="status"></span></form>
        <p class="hint">${t('ct_how')}</p></div></section>
      <section class="g-card-l"><h2>${t('ct_use')}</h2><form id="cu-form" class="gform one" novalidate><label for="cu-kod">${t('ct_kod')}<input id="cu-kod" maxlength="14" placeholder="OROM-XXXX-XXXX" autocapitalize="characters"></label>
        <button type="submit" class="btn primary">${t('ct_use_btn')}</button><span class="formmsg" id="cu-msg" role="status"></span></form></section>
      <section class="g-body"><h2>${t('ct_mine')}</h2>${buys.length + uses.length ? `<div class="g-list">${buys.map(x => `<div class="g-row"><span><b>${money(x.summa)}</b> ${stPill(x.holat)}<br><small>${t('ct_for', { x: esc(x.kim || '—') })}${x.kod ? ` · <b class="mono">${esc(x.kod)}</b>` : ''}</small></span></div>`).join('')}${uses.map(x => `<div class="g-row"><span><b class="mono">${esc(x.kod)}</b> ${stPill(x.holat)}<br><small>${x.sabab ? esc(t(x.sabab)) : t('ct_redeem_l')}</small></span></div>`).join('')}</div>` : `<p class="empty">${t('e_ct')}</p>`}</section>`;
  }
  if (GTAB === 'sharh') {
    const my = p.sharh, can = (+((GWAL || {}).tashriflar) || 0) > 0 || arr(p.bronlar).some(b => b.holat === 'qabul'), rev = KAT.sharhlar || [];
    return `${!can ? `<p class="notice-s">${t('rv_cant')}</p>` : my && my.holat !== 'rad' ? `<section class="g-card-l"><h2>${t('rv_mine')}</h2><p><b>${'★'.repeat(my.baho)}</b> ${stPill(my.holat === 'chop' ? 'qabul' : my.holat)}</p><p>${esc(my.matn)}</p></section>`
      : `<section class="g-card-l"><h2>${t('rv_new')}</h2><form id="rv-form" class="gform one" novalidate><fieldset class="stars"><legend>${t('rv_baho')}</legend>${[5, 4, 3, 2, 1].map(n => `<input type="radio" id="st${n}" name="rv-b" value="${n}" ${n === 5 ? 'checked' : ''}><label for="st${n}" title="${n}">★</label>`).join('')}</fieldset>
        <label for="rv-matn">${t('rv_matn')}<textarea id="rv-matn" rows="3" maxlength="500"></textarea></label><button type="submit" class="btn primary">${t('rv_send')}</button><span class="formmsg" id="rv-msg" role="status"></span></form><p class="hint">${t('rv_how')}</p></section>`}
      <section class="g-body"><h2>${t('lp_reviews')}</h2>${rev.length ? `<div class="rv-list">${rev.slice().reverse().map(r => `<article class="rv"><b>${'★'.repeat(+r.baho || 0)}</b><p>${esc(r.matn)}</p><small>${esc(r.ism)} · ${esc(r.sana)}</small></article>`).join('')}</div>` : `<p class="empty">${t('rv_none')}</p>`}</section>`;
  }
  return null;
}
let GCERT = 1000000;
function wireSection2() {
  const say = (id, cls, key, v) => { const m = $(id); if (m) { m.className = 'formmsg ' + cls; m.textContent = t(key, v); } };
  const p = () => GPROF || {}, wrErr = e => e && e.code === 'invalid_argument' ? 'g_no_write' : 'a_fail';
  if ($('ev-form')) $('ev-form').addEventListener('submit', async e => {
    e.preventDefault(); const sana = $('ev-sana').value, n = Math.round(+$('ev-n').value || 0);
    if (!sana || sana <= today()) return say('ev-msg', 'err', 'bron_bad_kel'); if (!(n >= 1 && n <= 1000)) return say('ev-msg', 'err', 'ev_bad_n');
    try { await profPatch({ tadbirlar: arr(p().tadbirlar).concat([{ id: uidN(), tur: $('ev-tur').value, sana, n, izoh: $('ev-izoh').value.trim().slice(0, 200), holat: 'kutilmoqda', at: nowIso() }]).slice(-20) }); renderG(); say('ev-msg', 'ok', 'ev_sent'); } catch (err) { say('ev-msg', 'err', wrErr(err)); }
  });
  document.querySelectorAll('[data-ct]').forEach(b => b.onclick = () => { GCERT = +b.dataset.ct; renderG(); });
  if ($('ct-form')) $('ct-form').addEventListener('submit', async e => {
    e.preventDefault(); const kim = $('ct-kim').value.trim().slice(0, 60); if (!kim) return say('ct-msg', 'err', 'ct_need_kim');
    try { await profPatch({ sertBuy: arr(p().sertBuy).concat([{ id: uidN(), summa: GCERT, kim, matn: $('ct-matn').value.trim().slice(0, 120), holat: 'kutilmoqda', at: nowIso() }]).slice(-20) }); renderG(); say('ct-msg', 'ok', 'ct_sent'); } catch (err) { say('ct-msg', 'err', wrErr(err)); }
  });
  if ($('cu-form')) $('cu-form').addEventListener('submit', async e => {
    e.preventDefault(); const kod = $('cu-kod').value.trim().toUpperCase(); if (!/^OROM-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(kod)) return say('cu-msg', 'err', 'ct_bad_kod');
    try { await profPatch({ sertUse: arr(p().sertUse).concat([{ id: uidN(), kod, holat: 'kutilmoqda', at: nowIso() }]).slice(-20) }); renderG(); say('cu-msg', 'ok', 'ct_use_sent'); } catch (err) { say('cu-msg', 'err', wrErr(err)); }
  });
  if ($('rv-form')) $('rv-form').addEventListener('submit', async e => {
    e.preventDefault(); const matn = $('rv-matn').value.trim().slice(0, 500), baho = +((document.querySelector('[name=rv-b]:checked') || {}).value || 5);
    if (matn.length < 10) return say('rv-msg', 'err', 'rv_short');
    try { await profPatch({ sharh: { baho, matn, holat: 'kutilmoqda', at: nowIso() } }); renderG(); } catch (err) { say('rv-msg', 'err', wrErr(err)); }
  });
  /* onlayn check-in (Mews mehmon portali) */
  document.querySelectorAll('[data-ci-form]').forEach(f => f.addEventListener('submit', async e => {
    e.preventDefault(); const id = f.dataset.ciForm, g = n => f.querySelector(`[name=${n}]`).value;
    const ci = { kelish: g('ci-kel'), ketish: g('ci-ket'), avto: g('ci-avto') === '1', istak: g('ci-ist').trim().slice(0, 200), at: nowIso() };
    try { await profPatch({ bronlar: arr(p().bronlar).map(b => b.id === id ? { ...b, checkin: ci } : b) }); renderG(); } catch (err) { const m = f.querySelector('.formmsg'); if (m) { m.className = 'formmsg err'; m.textContent = t(wrErr(err)); } }
  }));
}
const LATE = ['12:00', '12:00', '13:00', '14:00', '16:00'];
function checkinForm(b, w) {
  const late = LATE[Math.min(4, w.tier.idx + 1)] || '12:00', outs = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '16:00'].filter(x => x <= late);
  if (b.checkin) return `<div class="ci-done">✓ ${t('ci_done', { k: esc(b.checkin.kelish), c: esc(b.checkin.ketish) })}</div>`;
  return `<form class="ci-form" data-ci-form="${b.id}" novalidate><b>${t('ci_h')}</b>
    <label>${t('ci_kel')}<select name="ci-kel">${['12:00', '14:00', '16:00', '18:00', '20:00', '22:00'].map(x => `<option ${x === '14:00' ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
    <label>${t('ci_ket')}<select name="ci-ket">${outs.map(x => `<option ${x === late ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
    <label>${t('ci_avto')}<select name="ci-avto"><option value="0">${t('no')}</option><option value="1">${t('yes')}</option></select></label>
    <label class="full">${t('ci_ist')}<input name="ci-ist" maxlength="200" placeholder="${esc(t('ci_ist_ph'))}"></label>
    <button type="submit" class="btn sm primary">${t('ci_send')}</button><span class="formmsg" role="status"></span>
    <small class="full">${t('ci_late', { t: late })}</small></form>`;
}

/* ================= XODIMLAR: bandlik taqvimi va yangi so'rovlar ================= */
function renderOcc() {
  const box = $('occ-card'); if (!box || !UNLOCKED || ROLE === 'tozalovchi') return;
  const td = today(), days = Array.from({ length: 14 }, (_, i) => addDays(td, i));
  const occ = days.map(d => GUESTS.filter(g => (g.holat === 'oromgohda' || g.holat === 'bron') && g.sana <= d && (g.ketish || addDays(g.sana, 1)) > d).length);
  const pend = days.map(d => Object.values(CLIENTS).reduce((a, c) => a + arr((c || {}).bronlar).filter(b => b.holat === 'kutilmoqda' && b.kel <= d && b.ket > d).length, 0));
  const cap = Math.max(1, ROOMS.length), adr = nightPrice(td, roomTypes()[0]), o0 = Math.min(100, 100 * occ[0] / cap);
  box.querySelector('.occ-kpi').innerHTML = `<div class="kpi"><span class="lbl">${t('oc_today')}</span><b>${o0.toFixed(1)}%</b><small>${t('oc_rooms', { n: fmt(occ[0]) })}</small></div>
    <div class="kpi"><span class="lbl">ADR</span><b>${fmt(adr)}</b><small>${t('oc_adr', { s: t('ms_' + seasonOf(td)) })}</small></div>
    <div class="kpi"><span class="lbl">RevPAR</span><b>${fmt(Math.round(adr * o0 / 100))}</b><small>${t('oc_revpar')}</small></div>`;
  const mx = Math.max(cap, ...occ.map((x, i) => x + pend[i]));
  box.querySelector('.occ-grid').innerHTML = days.map((d, i) => `<div class="occ-d ${seasonOf(d)}" title="${d}: ${occ[i]} + ${pend[i]}"><div class="occ-bar"><i style="height:${100 * occ[i] / mx}%"></i>${pend[i] ? `<i class="p" style="height:${Math.max(3, 100 * pend[i] / mx)}%"></i>` : ''}</div>
    <b>${Math.min(100, Math.round(100 * occ[i] / cap))}%</b><small>${d.slice(8)}.${d.slice(5, 7)}</small></div>`).join('');
}
function renderGuestReqs2() {
  const V = document.querySelector('.view[data-view="mijozlar"]'); if (!V || !$('gev-list')) return;
  const sp = s => s.split('|');
  // tadbirlar
  const evs = reqItems('tadbirlar', x => x.holat === 'kutilmoqda');
  $('sub-gev').textContent = t('rq_count', { n: evs.length });
  $('gev-list').innerHTML = evs.length ? evs.map(({ uid, c, x }) => `<div class="op"><div class="op-main"><b>${esc(c.ism || '—')}</b> <span>${esc(c.tel || '')}</span><b>${t('evt_' + x.tur)}</b><span>${esc(x.sana)} · ${t('ev_ppl', { n: x.n })}${x.izoh ? ' · ' + esc(x.izoh) : ''}</span></div>
    <div class="op-act"><input class="cl-iz" maxlength="120" placeholder="${esc(t('ev_ans_ph'))}" data-ev-in="${uid}|${x.id}"><button type="button" class="btn sm ok" data-ev-ok="${uid}|${x.id}">${t('gb_ok')}</button><button type="button" class="btn sm danger" data-ev-no="${uid}|${x.id}">${t('rq_no')}</button></div></div>`).join('') : emptyBox('e_gev');
  const evAns = k => (V.querySelector(`[data-ev-in="${k}"]`) || {}).value || '';
  V.querySelectorAll('[data-ev-ok]').forEach(b => b.onclick = () => { const [u, id] = sp(b.dataset.evOk); clAct(() => patchItem(u, 'tadbirlar', id, { holat: 'qabul', javob: evAns(b.dataset.evOk).trim(), hal: nowIso() })); });
  V.querySelectorAll('[data-ev-no]').forEach(b => b.onclick = () => { const [u, id] = sp(b.dataset.evNo); clAct(() => patchItem(u, 'tadbirlar', id, { holat: 'rad', javob: evAns(b.dataset.evNo).trim(), hal: nowIso() })); });
  // sertifikatlar
  const buys = reqItems('sertBuy', x => x.holat === 'kutilmoqda'), uses = reqItems('sertUse', x => x.holat === 'kutilmoqda');
  $('sub-gct').textContent = t('rq_count', { n: buys.length + uses.length });
  $('gct-list').innerHTML = buys.length + uses.length ? buys.map(({ uid, c, x }) => `<div class="op"><div class="op-main"><b>${esc(c.ism || '—')}</b> <span>${t('ct_buy_l')}</span><b>${money(x.summa)}</b><span>${t('ct_for', { x: esc(x.kim) })}</span></div>
      <div class="op-act"><button type="button" class="btn sm ok" data-ctb-ok="${uid}|${x.id}">${t('ct_paid')}</button><button type="button" class="btn sm danger" data-ctb-no="${uid}|${x.id}">${t('rq_no')}</button></div></div>`).join('')
    + uses.map(({ uid, c, x }) => `<div class="op"><div class="op-main"><b>${esc(c.ism || '—')}</b> <span>${t('ct_redeem_l')}</span><b class="mono">${esc(x.kod)}</b></div>
      <div class="op-act"><button type="button" class="btn sm ok" data-ctu-ok="${uid}|${x.id}">${t('ct_check')}</button></div></div>`).join('') : emptyBox('e_gct');
  V.querySelectorAll('[data-ctb-ok]').forEach(b => b.onclick = () => { const [u, id] = sp(b.dataset.ctbOk), x = arr(CLIENTS[u].sertBuy).find(y => y.id === id); if (!x) return;
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r4 = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), v => A[v % A.length]).join(''), kod = `OROM-${r4()}-${r4()}`;
    clAct(async () => { await DB.doc('sertifikatlar/' + kod).set({ summa: +x.summa, egasi: u, kim: x.kim, at: nowIso(), ishlatildi: false }); await patchItem(u, 'sertBuy', id, { holat: 'qabul', kod, hal: nowIso() }); }, 'ct_made', { k: kod }); });
  V.querySelectorAll('[data-ctb-no]').forEach(b => b.onclick = () => { const [u, id] = sp(b.dataset.ctbNo); clAct(() => patchItem(u, 'sertBuy', id, { holat: 'rad', hal: nowIso() })); });
  V.querySelectorAll('[data-ctu-ok]').forEach(b => b.onclick = () => { const [u, id] = sp(b.dataset.ctuOk), x = arr(CLIENTS[u].sertUse).find(y => y.id === id); if (!x) return;
    clAct(async () => { const s = await DB.doc('sertifikatlar/' + x.kod).get(), d = s.exists ? s.data() : null;
      if (!d) return patchItem(u, 'sertUse', id, { holat: 'rad', sabab: 'ct_r_none', hal: nowIso() });
      if (d.ishlatildi) return patchItem(u, 'sertUse', id, { holat: 'rad', sabab: 'ct_r_used', hal: nowIso() });
      await walletOp(u, +d.summa, t('tx_cert') + ' ' + x.kod); await DB.doc('sertifikatlar/' + x.kod).update({ ishlatildi: true, kimga: u, ishAt: nowIso() });
      await patchItem(u, 'sertUse', id, { holat: 'qabul', summa: +d.summa, hal: nowIso() }); }, 'ct_checked'); });
  // sharhlar (faqat menejer chop etadi)
  const rvs = Object.entries(CLIENTS).filter(([, c]) => c && c.sharh && c.sharh.holat === 'kutilmoqda');
  $('sub-grv').textContent = t('rq_count', { n: rvs.length });
  $('grv-list').innerHTML = rvs.length ? rvs.map(([u, c]) => `<div class="op"><div class="op-main"><b>${esc(c.ism || '—')}</b> <b>${'★'.repeat(c.sharh.baho)}</b><span class="msgtxt">${esc(c.sharh.matn)}</span></div>
    <div class="op-act">${canEditKat() ? `<button type="button" class="btn sm ok" data-rv-ok="${u}">${t('rv_pub')}</button>` : `<small>${t('rv_mgr')}</small>`}<button type="button" class="btn sm danger" data-rv-no="${u}">${t('rq_no')}</button></div></div>`).join('') : emptyBox('e_grv');
  V.querySelectorAll('[data-rv-ok]').forEach(b => b.onclick = () => { const u = b.dataset.rvOk, c = CLIENTS[u], nm1 = String(c.ism || '').split(/\s+/), ism = nm1[0] + (nm1[1] ? ' ' + nm1[1][0] + '.' : '');
    clAct(async () => { const list = (KAT.sharhlar || []).concat([{ ism, baho: c.sharh.baho, matn: c.sharh.matn, sana: today() }]).slice(-60); await DB.doc('katalog/sharhlar').set({ list, at: nowIso() }); await DB.doc('mijozlar/' + u).update({ sharh: { ...c.sharh, holat: 'chop' } }); }); });
  V.querySelectorAll('[data-rv-no]').forEach(b => b.onclick = () => { const u = b.dataset.rvNo; clAct(() => DB.doc('mijozlar/' + u).update({ sharh: { ...CLIENTS[u].sharh, holat: 'rad' } })); });
}
function pendingExtra() { return reqItems('tadbirlar', x => x.holat === 'kutilmoqda').length + reqItems('sertBuy', x => x.holat === 'kutilmoqda').length + reqItems('sertUse', x => x.holat === 'kutilmoqda').length + Object.values(CLIENTS).filter(c => c && c.sharh && c.sharh.holat === 'kutilmoqda').length; }

/* valyuta tanlash */
if ($('g-cur')) { $('g-cur').value = CUR; $('g-cur').onchange = () => { CUR = $('g-cur').value; try { localStorage.setItem('oromgoh_cur', CUR); } catch (e) {} renderG(); }; }

/* ---- ishga tushirish ---- */
if (GMODE) showGuestShell(true);
initApp();
