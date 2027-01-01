// Trade journal: results, a day calendar, where the losses come from and a daily trade limit.
// Everything stays in this browser under the key the older, notes-only journal used.
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id), KEY = 'taurus-public-demo-journal', RULE = 'taurus-journal-rule';
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
  const el = (tag, text, className) => { const e = document.createElement(tag); if (text !== undefined && text !== '') e.textContent = text; if (className) e.className = className; return e; };
  const usd = (v, sign = true) => `\u200e${v < 0 ? '-' : sign && v > 0 ? '+' : ''}$${Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const tone = (v) => v > 0 ? 'up' : v < 0 ? 'down' : '';
  const day = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const closed = (e) => typeof e.pnl === 'number';
  const sum = (list) => list.reduce((t, e) => t + e.pnl, 0);
  const locale = () => document.documentElement.lang === 'ur' ? 'ur-PK-u-nu-latn' : 'en-GB';
  let entries = read(KEY, []); if (!Array.isArray(entries)) entries = [];
  let month = new Date(); month.setDate(1);
  let picked = '';

  function drawHome() {
    $('journal-count').textContent = String(entries.length).padStart(2, '0');
    $('journal-latest').replaceChildren(...(entries.length ? entries.slice(0, 4).map((e) => { const li = el('li'), a = el('span'); a.append(el('b', e.symbol), el('small', (e.setup || e.note || 'No details').slice(0, 60))); li.append(a, closed(e) ? el('b', usd(e.pnl), `end ${tone(e.pnl)}`) : el('small', e.date, 'end')); return li; }) : [(() => { const li = el('li'); li.append(el('small', 'Your latest trade notes appear here.')); return li; })()]));
  }

  function drawStats() {
    const done = entries.filter(closed), wins = done.filter((e) => e.pnl > 0), losses = done.filter((e) => e.pnl < 0), total = sum(done);
    const set = (id, text, c = '') => { $(id).textContent = text; $(id).className = c; };
    set('j-net', done.length ? usd(total) : '—', tone(total));
    set('j-rate', done.length ? `${Math.round(wins.length / done.length * 100)}%` : '—');
    set('j-win', wins.length ? usd(sum(wins) / wins.length) : '—', 'up');
    set('j-loss', losses.length ? usd(sum(losses) / losses.length) : '—', 'down');
  }

  function drawCalendar() {
    $('j-month').textContent = new Intl.DateTimeFormat(locale(), { month: 'long', year: 'numeric' }).format(month);
    const grid = $('j-days'), lead = (month.getDay() + 6) % 7, count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const names = Array.from({ length: 7 }, (_, i) => el('b', new Intl.DateTimeFormat(locale(), { weekday: 'short' }).format(new Date(2027, 1, 1 + i))));
    const cells = Array.from({ length: count }, (_, i) => {
      const key = day(new Date(month.getFullYear(), month.getMonth(), i + 1)), mine = entries.filter((e) => e.date === key), done = mine.filter(closed), total = sum(done);
      const b = el('button', '', done.length ? tone(total) : mine.length ? 'note' : ''); b.type = 'button'; b.disabled = !mine.length; b.dataset.day = key; b.setAttribute('aria-pressed', String(picked === key));
      b.append(el('small', String(i + 1))); if (done.length) b.append(el('strong', `${total < 0 ? '-' : total > 0 ? '+' : ''}$${Math.round(Math.abs(total)).toLocaleString('en-US')}`), el('i', `${done.length}×`));
      return b;
    });
    if (cells.length) cells[0].style.gridColumnStart = lead + 1;
    grid.replaceChildren(...names, ...cells);
  }

  function bars(host, rows, empty) {
    const top = Math.max(...rows.map(([, v]) => Math.abs(v)), 1);
    host.replaceChildren(...(rows.length ? rows.map(([name, v, n]) => { const r = el('div', '', 'j-bar'), track = el('span', '', 'track-line'), fill = el('i', '', tone(v)); fill.style.width = `${Math.max(2, Math.abs(v) / top * 100)}%`; track.append(fill); const label = el('span', name); r.append(label, track, el('b', usd(v), tone(v)), el('small', `${n}×`)); return r; }) : [el('p', empty, 'empty')]));
  }
  const grouped = (list, by) => { const m = new Map(); for (const e of list) { const k = by(e), a = m.get(k) || [0, 0]; m.set(k, [a[0] + e.pnl, a[1] + 1]); } return [...m].map(([k, [v, n]]) => [k, v, n]); };
  function drawReasons() {
    const done = entries.filter(closed);
    bars($('j-mistakes'), grouped(done.filter((e) => e.mistake), (e) => e.mistake).sort((a, b) => a[1] - b[1]), 'Choose a mistake when you save a trade, and its total cost shows here.');
    const week = new Intl.DateTimeFormat(locale(), { weekday: 'long' });
    bars($('j-weekdays'), grouped(done, (e) => (new Date(`${e.date}T12:00`).getDay() + 6) % 7).sort((a, b) => a[0] - b[0]).map(([d, v, n]) => [week.format(new Date(2027, 1, 1 + d)), v, n]), 'Save a few results to see your best and worst days.');
    const limit = Number(read(RULE, 3)) || 3, days = new Map(); $('j-limit').value = limit;
    for (const e of done) days.set(e.date, (days.get(e.date) || 0) + 1);
    const kept = [...days.values()].filter((n) => n <= limit).length, now = days.get(day(new Date())) || 0;
    $('j-rule').textContent = days.size ? `Rule kept on ${kept} of ${days.size} trading days.` : 'Your score shows here after your first result.';
    $('j-today').textContent = now > limit ? 'You are over your limit today. Stop here.' : now === limit ? 'That was your last trade for today.' : '';
  }

  function drawList() {
    const list = entries.map((e, i) => [e, i]).filter(([e]) => !picked || e.date === picked).sort((a, b) => b[0].date.localeCompare(a[0].date)), host = $('journal-list');
    $('j-clear').hidden = !picked;
    if (!list.length) { host.replaceChildren(el('p', 'No trades saved on this device yet.', 'empty')); return; }
    const table = el('table'), head = el('tr'), body = el('tbody'), thead = el('thead');
    for (const h of ['Date', 'Symbol', 'Result', 'Mistake', 'Note', '']) head.append(el('th', h));
    for (const [e, i] of list) {
      const tr = el('tr'), symbol = el('td', e.symbol), note = el('td', [e.setup, e.note].filter(Boolean).join('. ') || '—', 'wrap'), act = el('td'), b = el('button', 'Delete', 'secondary'), mistake = el('td', e.mistake || '—', 'mistake');
      if (e.side) symbol.append(' ', el('small', e.side));
      b.type = 'button'; b.dataset.delete = i; act.append(b);
      tr.append(el('td', e.date), symbol, el('td', closed(e) ? usd(e.pnl) : '—', closed(e) ? tone(e.pnl) : ''), mistake, note, act); body.append(tr);
    }
    thead.append(head); table.append(thead, body); host.replaceChildren(table);
  }
  const draw = () => { drawHome(); drawStats(); drawCalendar(); drawReasons(); drawList(); };

  $('journal-list').addEventListener('click', (e) => { const i = e.target.dataset?.delete; if (i === undefined || !confirm('Delete this trade?')) return; entries.splice(Number(i), 1); write(KEY, entries); if (picked && !entries.some((x) => x.date === picked)) picked = ''; draw(); });
  $('j-days').addEventListener('click', (e) => { const b = e.target.closest('[data-day]'); if (!b) return; picked = picked === b.dataset.day ? '' : b.dataset.day; drawCalendar(); drawList(); });
  $('j-clear').addEventListener('click', () => { picked = ''; drawCalendar(); drawList(); });
  for (const [id, step] of [['j-prev', -1], ['j-next', 1]]) $(id).addEventListener('click', () => { month = new Date(month.getFullYear(), month.getMonth() + step, 1); drawCalendar(); });
  $('j-limit').addEventListener('change', () => { write(RULE, Math.min(50, Math.max(1, Math.round(Number($('j-limit').value)) || 3))); drawReasons(); });
  $('journal-date').value = day(new Date());
  $('journal-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = (id) => $(id).value.trim(), amount = v('journal-pnl'), result = v('journal-result');
    if (result && !(Number(amount) > 0) && result !== 'even') { $('journal-message').textContent = 'Enter how much you won or lost.'; $('journal-pnl').focus(); return; }
    const entry = { date: v('journal-date'), symbol: v('journal-symbol').toUpperCase(), side: v('journal-side'), setup: v('journal-setup'), note: v('journal-note'), mistake: v('journal-mistake') };
    if (result) entry.pnl = result === 'even' ? 0 : Number(amount) * (result === 'loss' ? -1 : 1);
    if (!write(KEY, [entry, ...entries])) { $('journal-message').textContent = 'Could not save in this browser.'; return; }
    entries = [entry, ...entries]; picked = ''; const d = new Date(`${entry.date}T12:00`); month = new Date(d.getFullYear(), d.getMonth(), 1);
    e.target.reset(); $('journal-date').value = day(new Date()); $('journal-message').textContent = 'Trade saved on this device.'; draw();
  });
  $('journal-export').addEventListener('click', () => {
    if (!entries.length) { $('journal-message').textContent = 'There is nothing to save yet.'; return; }
    const cell = (x) => { let s = String(x ?? ''); if (typeof x !== 'number' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`; return `"${s.replace(/"/g, '""')}"`; };
    const csv = '\ufeff' + [['Date', 'Symbol', 'Side', 'Result USD', 'Mistake', 'Setup', 'Note'], ...entries.map((e) => [e.date, e.symbol, e.side, e.pnl ?? '', e.mistake, e.setup, e.note])].map((r) => r.map(cell).join(',')).join('\r\n');
    const a = el('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `taurus-journal-${day(new Date())}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  });
  draw();
})();
