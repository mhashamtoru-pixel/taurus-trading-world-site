// AI chart analyzer for VIP members. The picture goes to the analyze-chart function, which holds the AI key and the daily limit.
// Set READY to true once that function and 20270104_chart_analyzer.sql are live; until then only the admin sees the page.
(() => {
  'use strict';
  const READY = false;
  const $ = (id) => document.getElementById(id), KEY = 'taurus-chart-readings';
  const el = (tag, text, className) => { const e = document.createElement(tag); if (text) e.textContent = text; if (className) e.className = className; return e; };
  const TREND = { up: 'Moving up', down: 'Moving down', sideways: 'Sideways', unclear: 'No clear trend' };
  const ERRORS = { limit: "You have used today's 5 readings. They refill at midnight, Pakistan time.", site_limit: "Today's readings for the whole site are used up. Try again tomorrow.", busy: 'The AI is busy. Wait a minute and try again.', not_ready: 'The analyzer is not ready yet.', ai_failed: 'The chart could not be read this time. Try again.' };
  let member = null, picture = null, left = null, busy = false;
  const say = (text) => { $('an-message').textContent = text; };
  const store = () => `${KEY}-${member?.id}`;
  const saved = () => { try { const v = JSON.parse(localStorage.getItem(store())); return Array.isArray(v) ? v : []; } catch { return []; } };
  const refresh = () => { $('an-button').disabled = busy || !picture || left === 0; $('an-left').textContent = left === null ? '' : `${left} of 5 left today`; };

  function draw() {
    const list = member ? saved() : [];
    $('an-list').replaceChildren(...(list.length ? list.map(({ at, thumb, reading: r }) => {
      const card = el('article', '', 'reading'), box = el('div'), ul = el('ul'), img = el('img'), meta = el('p', '', 'muted');
      if (/^data:image\/jpeg;base64,/.test(thumb)) img.src = thumb; img.alt = 'Your chart';
      const para = (label, text) => { if (!text) return; const p = el('p'); p.append(el('b', label), ' ', el('span', String(text), 'ai')); box.append(p); };
      meta.append(el('span', TREND[r.trend] || TREND.unclear), ' ', el('span', new Date(at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })));
      box.append(el('h3', [r.pair, r.timeframe].filter(Boolean).join(', ') || 'Your chart'), meta, el('p', String(r.summary || ''), 'ai'));
      for (const l of Array.isArray(r.levels) ? r.levels : []) { const li = el('li', '', ['support', 'resistance'].includes(l.kind) ? l.kind : ''); li.append(el('b', `${l.kind}: ${l.price}`, 'ai'), el('span', String(l.why || ''), 'ai')); ul.append(li); }
      if (ul.children.length) box.append(ul);
      para('What to watch:', r.watch); para('Not clear:', r.doubt); card.append(img, box); return card;
    }) : [el('p', 'Nothing read yet. Your first chart shows here.', 'empty')]));
  }

  async function choose(file) {
    if (!file || busy) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { say('Choose a PNG, JPEG or WebP picture.'); return; }
    let bitmap; try { bitmap = await createImageBitmap(file); } catch { say('This picture could not be opened.'); return; }
    const shrink = (most, quality) => { const k = Math.min(1, most / Math.max(bitmap.width, bitmap.height)), c = document.createElement('canvas'); c.width = Math.round(bitmap.width * k); c.height = Math.round(bitmap.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bitmap, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', quality); };
    picture = { full: shrink(1800, 0.88), thumb: shrink(360, 0.7) };
    $('an-image').src = picture.full; $('an-image').hidden = false; $('an-hint').hidden = true; say(''); refresh();
  }
  $('an-file').addEventListener('change', (e) => { choose(e.target.files[0]); e.target.value = ''; });
  for (const name of ['dragenter', 'dragover', 'dragleave', 'drop']) $('an-drop').addEventListener(name, (e) => { e.preventDefault(); $('an-drop').classList.toggle('over', name === 'dragenter' || name === 'dragover'); if (name === 'drop') choose(e.dataTransfer.files[0]); });
  document.addEventListener('paste', (e) => { if ($('vip-panel-analyzer').offsetParent) choose([...(e.clipboardData?.files || [])][0]); });

  $('an-button').addEventListener('click', async () => {
    if (!member || !picture || busy) return;
    const who = member, pic = picture; busy = true; refresh(); say('Reading the chart…');
    let data = null, code = '';
    try {
      const result = await who.client.functions.invoke('analyze-chart', { body: { image: pic.full.split(',')[1], pair: $('an-pair').value, timeframe: $('an-time').value, lang: document.documentElement.lang } });
      data = result.data;
      if (result.error) { code = 'ai_failed'; try { code = (await result.error.context.json()).error || code; } catch { if (result.error.context?.status === 404) code = 'not_ready'; } }
    } catch { code = 'ai_failed'; }
    busy = false; if (member?.id !== who.id) return;
    if (code || !data?.reading) { if (code === 'limit') left = 0; say(ERRORS[code] || ERRORS.ai_failed); refresh(); return; }
    left = data.left;
    if (!data.reading.is_chart) say('This does not look like a price chart. Try another screenshot.');
    else { let list = [{ at: Date.now(), thumb: pic.thumb, reading: data.reading }, ...saved()].slice(0, 10); while (list.length) { try { localStorage.setItem(store(), JSON.stringify(list)); break; } catch { list = list.slice(0, -1); } } say(''); draw(); }
    refresh();
  });

  async function loadLeft() {
    if (!member) return;
    const { data, error } = await member.client.rpc('ttw_chart_left');
    left = error ? null : Math.max(0, Number(data)); $('an-setup').hidden = !error; $('an-setup').textContent = error ? 'The analyzer is not ready yet.' : ''; refresh();
  }
  const buttons = document.querySelectorAll('[data-page=analyzer],[data-open-page=analyzer],#ai-note');
  if (READY) buttons.forEach((b) => { b.classList.remove('admin-only'); b.hidden = false; });
  window.addEventListener('taurus:member', ({ detail }) => { const same = detail && member?.id === detail.id; member = detail?.isVip ? detail : null; if (!same) { picture = null; left = null; $('an-image').hidden = true; $('an-image').removeAttribute('src'); $('an-hint').hidden = false; say(''); } draw(); refresh(); if (location.hash === '#analyzer') loadLeft(); });
  window.addEventListener('taurus:page', ({ detail }) => { if (detail === 'analyzer') loadLeft(); });
})();
