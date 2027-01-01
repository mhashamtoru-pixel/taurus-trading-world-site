// Counts visits for the admin page (20270106_visits.sql). Uses a random number kept in this browser; the admin is not counted.
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id), ID = 'taurus-visitor', ADMIN = 'taurus-admin-browser', solo = document.body.classList.contains('solo');
  const keep = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* this visit only */ } } };
  let id = keep.get(ID); if (!/^[0-9a-f-]{36}$/.test(id || '')) { id = crypto.randomUUID?.() || '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)); keep.set(ID, id); }
  const device = navigator.userAgent.includes('TaurusApp') || navigator.standalone === true || matchMedia('(display-mode: standalone)').matches ? 'app' : /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'phone' : 'computer';
  const SOURCES = { google: /(^|\.)google\./, youtube: /(^|\.)(youtube\.com|youtu\.be)$/, whatsapp: /(^|\.)(whatsapp\.com|wa\.me)$/, facebook: /(^|\.)(facebook\.com|fb\.com)$/, instagram: /(^|\.)instagram\.com$/, tiktok: /(^|\.)tiktok\.com$/, x: /(^|\.)(x\.com|twitter\.com|t\.co)$/, telegram: /(^|\.)(telegram\.org|t\.me)$/ };
  let from = 'direct'; try { const h = new URL(document.referrer).hostname; if (h !== location.hostname) from = Object.keys(SOURCES).find((k) => SOURCES[k].test(h)) || 'other'; } catch { /* no referrer: typed, an app or a private link */ }
  let client = null, admin = false, ready = false, page = '', last = '';
  const send = async (name) => { if (!client || admin || keep.get(ADMIN)) return; try { await client.rpc('ttw_visit', { p_visitor: id, p_page: name, p_device: device, p_source: from }); } catch { /* counting never gets in the way */ } };
  const view = () => { if (ready && page && page !== last) { last = page; if (page !== 'admin') send(page); } };
  // Waits to learn who is signed in, so the admin's own visits stay out of the numbers.
  const start = () => { if (ready) return; ready = true; view(); setInterval(() => { if (!document.hidden) send(''); }, 120000); };
  window.addEventListener('taurus:client', ({ detail }) => { client = detail; setTimeout(start, 6000); });
  window.addEventListener('taurus:member', ({ detail }) => { admin = Boolean(detail?.isAdmin); if (admin) keep.set(ADMIN, '1'); const first = !ready; start(); if (detail && !admin && !first) send(''); if (admin && location.hash === '#admin') stats(); });
  window.addEventListener('taurus:page', ({ detail }) => { page = detail; view(); if (detail === 'admin') stats(); });
  page = solo ? 'gold-page' : location.hash.slice(1); if (!solo && !$(`tab-${page}`)) page = 'overview';
  if (solo) window.addEventListener('load', () => { if (window.supabase) { client = window.supabase.createClient('https://juxosyjzejndzazozqnk.supabase.co', 'sb_publishable_jwAg8c0ewnB3geFUgDLV2A_nQ7npAzR'); start(); } });

  // ---- admin page ----
  const el = (tag, text, className) => { const e = document.createElement(tag); if (text !== undefined && text !== '') e.textContent = text; if (className) e.className = className; return e; };
  const NAMES = { overview: 'Home', gold: 'Gold rate per tola', 'gold-page': 'Gold rate (Google page)', risk: 'Calculator', join: 'Join VIP', app: 'Get the app', fed: 'Fed watch', trump: 'Trump news', direct: 'Direct, WhatsApp or an app', x: 'X (Twitter)', whatsapp: 'WhatsApp Web', youtube: 'YouTube', tiktok: 'TikTok', other: 'Other sites', phone: 'Phone browser', computer: 'Computer', app_device: 'Taurus app' };
  const land = (c) => { try { return c ? new Intl.DisplayNames(['en'], { type: 'region' }).of(c) : 'Not known'; } catch { return c; } };
  const label = (kind, n) => kind === 'countries' ? land(n) : kind === 'devices' && n === 'app' ? NAMES.app_device : NAMES[n] || (kind === 'pages' && $(`tab-${n}`)?.textContent.trim()) || (n ? n[0].toUpperCase() + n.slice(1) : 'Not known');
  async function stats() {
    if (!client || !admin || !$('visit-stats')) return;
    const { data, error } = await client.rpc('ttw_visit_stats'); $('visit-off').hidden = !error; $('visit-stats').hidden = Boolean(error); if (error) return;
    for (const k of ['now', 'today', 'yesterday', 'week', 'month', 'all']) $(`visit-${k}`).textContent = Number(data[k]).toLocaleString('en-US');
    const top = Math.max(1, ...data.days.map((d) => d.people)), day = (d) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(Date.parse(d));
    $('visit-days').replaceChildren(...data.days.map((d) => { const b = el('div'), bar = el('i'); b.title = `${day(d.day)}: ${d.people}`; bar.style.height = d.people ? `${Math.max(4, d.people / top * 100)}%` : '2px'; if (!d.people) bar.className = 'none'; b.append(bar); return b; }));
    $('visit-from').textContent = day(data.days[0].day); $('visit-top').textContent = `Busiest day: ${top === 1 && !data.days.some((d) => d.people) ? 0 : top}`;
    for (const kind of ['pages', 'countries', 'sources', 'devices']) $(`visit-${kind}`).replaceChildren(...(data[kind].length ? data[kind].map((r) => { const li = el('li'); li.append(el('span', label(kind, r.name)), el('b', Number(r.n).toLocaleString('en-US'))); return li; }) : [el('li', 'Nothing yet', 'empty')]));
    $('visit-members').replaceChildren(...(data.members.length ? data.members.map((m) => { const li = el('li'); li.append(el('span', m.email), el('small', `${new Date(m.last_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}, ${m.days} ${m.days === 1 ? 'day' : 'days'}`)); return li; }) : [el('li', 'No signed-in members yet', 'empty')]));
  }
  $('visit-refresh')?.addEventListener('click', stats);
})();
