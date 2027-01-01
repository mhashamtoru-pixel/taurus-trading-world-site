// Gold in Pakistani rupees, worked out from the world price. Used by the site and by gold-rate-pakistan.html.
(() => {
  'use strict';
  const TOLA = 11.6638038, OUNCE = 31.1034768, KEY = 'taurus-gold-pkr', hosts = [...document.querySelectorAll('[data-gold]')];
  if (!hosts.length) return;
  const el = (tag, text, className) => { const e = document.createElement(tag); if (text) e.textContent = text; if (className) e.className = className; return e; };
  const rs = (v) => `\u200eRs ${Math.round(v).toLocaleString('en-US')}`;
  const KARATS = [[24, 1], [22, 22 / 24], [21, 21 / 24], [18, 18 / 24]];
  let rate = null; try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.gram > 0) rate = s; } catch { /* nothing saved */ }
  const when = (at) => new Intl.DateTimeFormat(document.documentElement.lang === 'ur' ? 'ur-PK-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Karachi' }).format(at);

  function build(host) {
    const big = el('div', '', 'gold-now'), price = el('strong', '…'), stamp = el('p', '', 'muted'), body = el('tbody'), table = el('table', '', 'gold-table'), head = el('tr'), thead = el('thead');
    big.append(el('span', '24 karat gold, 1 tola'), price, stamp);
    for (const h of ['Purity', '1 tola', '10 grams', '1 gram']) head.append(el('th', h)); thead.append(head); table.append(thead, body);
    const facts = el('p', '', 'muted'), wrap = el('div', '', 'table-wrap'); wrap.append(table);
    host.replaceChildren(big, wrap, facts);
    return () => {
      if (!rate) { price.textContent = '—'; stamp.textContent = 'The rate did not load. Check your connection and refresh.'; return; }
      price.textContent = rs(rate.gram * TOLA); stamp.replaceChildren(el('span', 'Updated'), ' ', el('bdi', when(rate.at)));
      body.replaceChildren(...KARATS.map(([k, part]) => { const tr = el('tr'); tr.append(el('td', `${k} karat`)); for (const g of [TOLA, 10, 1]) tr.append(el('td', rs(rate.gram * part * g))); return tr; }));
      facts.replaceChildren(el('span', 'World price'), ' ', el('bdi', `$${rate.usd.toLocaleString('en-US', { maximumFractionDigits: 2 })}`), ' ', el('span', 'an ounce, and'), ' ', el('bdi', `1 USD = ${rate.fx.toFixed(2)} PKR`));
    };
  }
  const draws = hosts.filter((h) => h.dataset.gold === 'full').map(build);
  const small = hosts.filter((h) => h.dataset.gold === 'small');

  const form = document.getElementById('gold-form');
  function calculate() {
    if (!form) return;
    const v = (n) => Math.max(0, Number(form.elements[n].value) || 0), local = v('local'), per = local ? local / TOLA : rate?.gram;
    const grams = v('weight') * (form.elements.unit.value === 'tola' ? TOLA : form.elements.unit.value === 'masha' ? TOLA / 12 : 1), out = document.getElementById('gold-total');
    if (!per || !grams) { out.textContent = '—'; return; }
    const gold = per * grams * Number(form.elements.karat.value) / 24, making = v('making') * grams / TOLA;
    out.textContent = rs(gold + making); document.getElementById('gold-parts').replaceChildren(el('span', 'Gold'), ' ', el('bdi', rs(gold)), ', ', el('span', 'making'), ' ', el('bdi', rs(making)));
  }
  form?.addEventListener('input', calculate); form?.addEventListener('submit', (e) => e.preventDefault());
  const draw = () => { draws.forEach((d) => d()); small.forEach((h) => { h.textContent = rate ? rs(rate.gram * TOLA) : '—'; }); calculate(); };

  async function load() {
    try {
      const r = await fetch('https://xaus.com/api/v1/spot?currency=PKR&compact=1', { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(r.status);
      const d = await r.json(), gram = d.xau?.currency === 'PKR' ? d.xau.price / OUNCE : 0; if (!(gram > 0) || !(d.spot_usd_oz > 0)) throw new Error('no price');
      rate = { gram, usd: d.spot_usd_oz, fx: d.fx_rate || d.xau.price / d.spot_usd_oz, at: Date.parse(d.price_as_of) || Date.now() };
      try { localStorage.setItem(KEY, JSON.stringify(rate)); } catch { /* shown for this visit only */ }
    } catch { /* the last rate stays, with its time */ }
    draw();
  }
  if (rate) draw(); load(); setInterval(() => { if (!document.hidden) load(); }, 120000);
})();
