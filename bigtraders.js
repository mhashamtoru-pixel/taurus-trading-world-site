// What large speculators hold in gold futures, from the weekly US government (CFTC) report. Free public data, no key.
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id), KEY = 'taurus-big-traders', bar = $('big-bar'); if (!bar) return;
  const URL_ = 'https://publicreporting.cftc.gov/resource/6dca-aqww.json?' + new URLSearchParams({ cftc_contract_market_code: '088691', $select: 'report_date_as_yyyy_mm_dd as d,noncomm_positions_long_all as l,noncomm_positions_short_all as s', $order: 'report_date_as_yyyy_mm_dd DESC', $limit: '53' });
  const day = (d) => new Intl.DateTimeFormat(document.documentElement.lang === 'ur' ? 'ur-PK-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`));
  const clean = (rows) => rows.map((r) => ({ d: String(r.d).slice(0, 10), l: Number(r.l), s: Number(r.s) })).filter((r) => /^\d{4}-\d\d-\d\d$/.test(r.d) && r.l >= 0 && r.s >= 0 && r.l + r.s > 0);
  const share = (r) => Math.round(r.l / (r.l + r.s) * 100);

  function draw(rows) {
    const now = share(rows[0]), [buy, sell] = bar.children, all = rows.map(share);
    buy.style.width = `${now}%`; buy.textContent = `${now}%`; sell.textContent = `${100 - now}%`;
    bar.setAttribute('aria-label', `Buying ${now}%, selling ${100 - now}%`);
    const change = rows[1] ? now - share(rows[1]) : null;
    $('big-change').textContent = change === null ? '' : change ? `Buying is ${change > 0 ? 'up' : 'down'} ${Math.abs(change)} points from the week before.` : 'No change from the week before.';
    $('big-year').textContent = rows.length > 40 ? `Over the last year buying was between ${Math.min(...all)}% and ${Math.max(...all)}%.` : '';
    $('big-date').textContent = day(rows[0].d); $('big-stamp').hidden = false; $('big-body').hidden = false; $('big-wait').hidden = true;
  }

  async function load() {
    let saved = null; try { saved = clean(JSON.parse(localStorage.getItem(KEY))); } catch { /* nothing saved */ }
    if (saved?.length) draw(saved);
    try {
      const r = await fetch(URL_, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(r.status);
      const rows = clean(await r.json()); if (!rows.length) throw new Error('no rows');
      draw(rows); try { localStorage.setItem(KEY, JSON.stringify(rows)); } catch { /* shown for this visit only */ }
    } catch { if (!saved?.length) $('big-wait').textContent = 'The report did not load. Check your connection and refresh.'; }
  }
  load();
})();
