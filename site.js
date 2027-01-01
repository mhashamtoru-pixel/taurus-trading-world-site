// Public pages: navigation, TradingView widgets, sessions, calculator, journal. No account needed.
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = { get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }, set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } } };
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Karachi';
  const MARKETS = [['OANDA:XAUUSD', 'Gold · XAU/USD'], ['OANDA:XAGUSD', 'Silver · XAG/USD'], ['FX:EURUSD', 'EUR/USD'], ['FX:GBPUSD', 'GBP/USD'], ['FX:USDJPY', 'USD/JPY'], ['FX:AUDUSD', 'AUD/USD'], ['BINANCE:BTCUSDT', 'Bitcoin · BTC/USDT'], ['BINANCE:ETHUSDT', 'Ethereum · ETH/USDT'], ['FOREXCOM:SPXUSD', 'S&P 500'], ['FOREXCOM:NSXUSD', 'Nasdaq 100']];

  // ---- TradingView widgets, created the first time their page opens ----
  const configs = {
    'ticker-tape': () => ({ symbols: MARKETS.map(([proName, title]) => ({ proName, title })), showSymbolLogo: true, displayMode: 'adaptive' }),
    'market-quotes': () => ({ symbolsGroups: [{ name: 'Taurus watchlist', symbols: MARKETS.map(([name, displayName]) => ({ name, displayName })) }], showSymbolLogo: true }),
    'forex-cross-rates': () => ({ currencies: ['EUR', 'USD', 'JPY', 'GBP', 'CHF', 'AUD', 'CAD', 'NZD'] }),
    timeline: () => ({ feedMode: 'market', market: $('news-market').value, displayMode: 'regular' }),
    events: (host) => host.dataset.fixed === 'usd' ? { importanceFilter: '1', countryFilter: 'us' } : { importanceFilter: $('calendar-impact').value, countryFilter: $('calendar-currency').value }
  };
  function mount(host, name, config) {
    const box = document.createElement('div'), inner = document.createElement('div'), script = document.createElement('script');
    box.className = 'tradingview-widget-container'; box.style.cssText = 'width:100%;height:100%';
    inner.className = 'tradingview-widget-container__widget'; inner.style.cssText = 'width:100%;height:100%';
    script.async = true; script.src = `https://s3.tradingview.com/external-embedding/embed-widget-${name}.js`;
    script.textContent = JSON.stringify({ colorTheme: 'dark', isTransparent: true, locale: 'en', width: '100%', height: '100%', ...config });
    script.onerror = () => { host.innerHTML = '<p class="empty">This did not load. Check your connection and refresh, or <a href="https://www.tradingview.com/" target="_blank" rel="noopener nofollow">open TradingView</a>.</p>'; };
    box.append(inner, script); host.replaceChildren(box); host.dataset.ready = '1';
  }
  const mountNamed = (host) => mount(host, host.dataset.widget, configs[host.dataset.widget](host));

  const chartSymbol = $('chart-symbol');
  chartSymbol.replaceChildren(...MARKETS.map(([value, label]) => new Option(label, value)));
  function loadChart() {
    mount($('advanced-chart'), 'advanced-chart', { autosize: true, symbol: chartSymbol.value, interval: '60', timezone: zone, theme: 'dark', style: '1', backgroundColor: '#0c1b2e', gridColor: 'rgba(120,150,190,0.12)', allow_symbol_change: true, calendar: false, support_host: 'https://www.tradingview.com' });
    mount($('technical-widget'), 'technical-analysis', { symbol: chartSymbol.value, interval: '1h', showIntervalTabs: true, displayMode: 'single' });
  }
  chartSymbol.addEventListener('change', loadChart);
  $('news-market').addEventListener('change', () => mountNamed($('news-widget')));
  for (const id of ['calendar-impact', 'calendar-currency']) $(id).addEventListener('change', () => mountNamed($('calendar-widget')));

  // ---- navigation ----
  const titles = {
    overview: ['Stay sharp. Trade your plan.', 'Live markets, news and sessions, free for everyone.'],
    news: ['Market news.', 'Headlines as they are published, and updates from Taurus.'],
    calendar: ['Economic calendar.', 'See the important news before it hits your trade.'],
    charts: ['Read the market in context.', 'Interactive charts and a technical summary.'],
    watchlist: ['Your market radar.', 'Quotes and currency cross rates in one place.'],
    risk: ['Know the numbers before the idea.', 'Work out lot size, loss and reward before you place a trade.'],
    vip: ['VIP signal desk.', 'Study ideas, charts and the full results record.'],
    join: ['Get VIP access.', 'Open a trading account through a Taurus referral link and VIP is included.'],
    journal: ['Build a better review habit.', 'Write down what you saw and how you decided.'],
    app: ['Taurus on your phone.', 'Download the Android app.']
  };
  if (navigator.userAgent.includes('TaurusApp')) $('tab-app').hidden = true;
  const tabs = [...document.querySelectorAll('.side-nav [role=tab]')].filter((t) => !t.hidden);
  const menu = $('menu-button');
  const closeMenu = () => { $('top').classList.remove('menu-open'); menu.setAttribute('aria-expanded', 'false'); };
  menu.addEventListener('click', () => { const open = $('top').classList.toggle('menu-open'); menu.setAttribute('aria-expanded', String(open)); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  // The 3D scene loads after the page. A still picture stays in its place without WebGL, on data saver, or with reduced motion.
  let sceneStarted = false;
  function startScene() {
    if (sceneStarted || navigator.connection?.saveData || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    sceneStarted = true;
    const logo = new Image();
    logo.onload = async () => { try { const { start } = await import('./scene.js'); start($('hero'), logo); $('hero').classList.add('live'); } catch { /* the still picture remains */ } };
    logo.src = 'taurus-trading-world-logo.png';
  }

  function show(page, push = true) {
    if (!tabs.some((t) => t.dataset.page === page)) page = 'overview';
    for (const t of tabs) { const active = t.dataset.page === page; t.setAttribute('aria-selected', String(active)); $(t.getAttribute('aria-controls')).hidden = !active; }
    for (const b of document.querySelectorAll('.dock [data-open-page]')) b.dataset.openPage === page ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
    closeMenu();
    $('page-head').hidden = page === 'overview';
    [$('page-title').textContent, $('page-subtitle').textContent] = titles[page];
    if (page === 'overview') startScene();
    for (const host of $(`panel-${page}`).querySelectorAll('[data-widget]')) if (!host.dataset.ready) mountNamed(host);
    if (page === 'charts' && !$('advanced-chart').dataset.ready) loadChart();
    if (push && location.hash !== `#${page}`) { history.pushState(null, '', `#${page}`); window.scrollTo(0, 0); }
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => show(tab.dataset.page));
    tab.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const next = tabs[(i + d + tabs.length) % tabs.length]; next.focus(); show(next.dataset.page); });
  });
  document.querySelectorAll('[data-open-page]').forEach((b) => b.addEventListener('click', () => show(b.dataset.openPage)));
  window.addEventListener('popstate', () => { const page = location.hash.slice(1); if (!page || titles[page]) show(page, false); });

  const vipTabs = [...document.querySelectorAll('[data-vip-view]')];
  for (const tab of vipTabs) tab.addEventListener('click', () => vipTabs.forEach((t) => { t.setAttribute('aria-selected', String(t === tab)); $(t.getAttribute('aria-controls')).hidden = t !== tab; }));

  // ---- market sessions: typical hours, Monday to Friday in each city's own time ----
  const SESSIONS = [['Sydney', 'Australia/Sydney', 7, 16], ['Tokyo', 'Asia/Tokyo', 9, 18], ['London', 'Europe/London', 8, 17], ['New York', 'America/New_York', 8, 17]];
  const isOpen = (at, tz, from, to) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, weekday: 'short', hour: '2-digit', hourCycle: 'h23' }).formatToParts(at).map((x) => [x.type, x.value])); return !['Sat', 'Sun'].includes(p.weekday) && Number(p.hour) >= from && Number(p.hour) < to; };
  function drawSessions() {
    const now = Date.now(), step = 900000;
    $('sessions').innerHTML = SESSIONS.map(([name, tz, from, to]) => {
      const open = isOpen(now, tz, from, to);
      let t = Math.ceil((now + 1) / step) * step;
      while (isOpen(t, tz, from, to) === open) t += step;
      const when = new Intl.DateTimeFormat('en-GB', { ...(open ? {} : { weekday: 'short' }), hour: '2-digit', minute: '2-digit' }).format(t);
      return `<div class="session${open ? ' open' : ''}"><em>${open ? 'Open' : 'Closed'}</em><b>${name}</b><small>${open ? 'Closes' : 'Opens'} ${when}</small></div>`;
    }).join('');
  }
  $('sessions-note').textContent = `Typical session hours, shown in your time (${zone}). Public holidays are not included.`;
  drawSessions(); setInterval(drawSessions, 60000);

  // ---- guide to the regular US releases, with their usual New York time shown in the visitor's time ----
  const RELEASES = [
    ['high', 'Fed interest rate decision (FOMC)', 14, 0, 'The cost of borrowing dollars. Moves every USD pair, gold and US indices.'],
    ['high', 'Jobs report (Non-Farm Payrolls)', 8, 30, 'Jobs added last month and the unemployment rate. Usually on a Friday early in the month.'],
    ['high', 'Inflation (CPI)', 8, 30, 'Consumer prices. Shapes what the Fed is expected to do next.'],
    ['high', 'Core PCE inflation', 8, 30, 'The inflation measure the Fed follows most closely.'],
    ['high', 'GDP, first estimate', 8, 30, 'How fast the US economy grew in the quarter.'],
    ['high', 'Retail sales', 8, 30, 'How much shoppers are spending.'],
    ['medium', 'ISM manufacturing and services', 10, 0, 'Business activity. Above 50 means growth.'],
    ['medium', 'Producer prices (PPI)', 8, 30, 'Prices charged by producers, an early sign of inflation.'],
    ['medium', 'Weekly jobless claims', 8, 30, 'New unemployment claims, usually every Thursday.']
  ];
  function newYorkTime(hour, minute) {
    const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(Date.now());
    const guess = Date.parse(`${day}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00Z`);
    const offset = [4, 5].find((h) => Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'America/New_York', hour: '2-digit', hourCycle: 'h23' }).format(guess + h * 3600000)) === hour);
    return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(guess + offset * 3600000);
  }
  $('event-guide').innerHTML = '<table><thead><tr><th>Importance</th><th>News</th><th>Usual time</th><th>What it tells you</th></tr></thead><tbody>' + RELEASES.map(([level, name, h, m, why]) => `<tr><td><span class="impact ${level}">${level === 'high' ? 'High' : 'Medium'}</span></td><td>${name}</td><td>${newYorkTime(h, m)}</td><td>${why}</td></tr>`).join('') + '</tbody></table>';
  $('event-note').textContent = `Usual times, shown in your time (${zone}). They shift by an hour when US clocks change, so check the calendar above for the exact date and time.`;

  // ---- lot size calculator ----
  // label: [contract size, pip size, quoted in JPY, sample entry, sample stop]
  const CONTRACTS = { 'Gold · XAU/USD': [100, 0.1, false, 4000, 3990], 'Silver · XAG/USD': [5000, 0.01, false, 50, 49.5], 'EUR/USD': [100000, 0.0001, false, 1.17, 1.167], 'GBP/USD': [100000, 0.0001, false, 1.34, 1.337], 'AUD/USD': [100000, 0.0001, false, 0.66, 0.657], 'USD/JPY': [100000, 0.01, true, 155, 154.5], 'Bitcoin · BTC/USD': [1, 1, false, 90000, 89000] };
  const market = $('calc-market'); market.replaceChildren(...Object.keys(CONTRACTS).map((k) => new Option(k)));
  const num = (id) => Number($(id).value) || 0;
  const usd = (v) => `${v < 0 ? '-' : ''}$${Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  function calculate() {
    const [, pip, jpy] = CONTRACTS[market.value];
    const [balance, risk, contract, entry, stop, target] = ['balance', 'risk-percent', 'contract', 'entry', 'stop', 'target'].map(num);
    const distance = Math.abs(entry - stop), out = (lots, loss, profit, rr, detail, warning) => { $('calc-lots').textContent = lots; $('calc-loss').textContent = loss; $('calc-profit').textContent = profit; $('calc-rr').textContent = rr; $('calc-detail').textContent = detail; $('calc-warning').textContent = warning; };
    if (!(distance > 0 && entry > 0 && stop > 0 && contract > 0)) { out('—', '—', '—', '—', '', 'Enter an entry price and a different stop loss price.'); return; }
    const cash = balance * risk / 100, perLot = distance * contract / (jpy ? stop : 1);
    const lots = Math.floor(Number((cash / perLot * 100).toFixed(6))) / 100;
    const reward = target > 0 ? (target - entry) * (entry > stop ? 1 : -1) : 0;
    const warning = lots < 0.01 ? 'The smallest usual trade (0.01 lot) would risk more than your limit here.' : target > 0 && reward <= 0 ? 'The take profit is on the same side as the stop loss. Check the prices.' : '';
    out(lots.toFixed(2), usd(lots * perLot), target > 0 ? usd(lots * reward * contract / (jpy ? target : 1)) : '—', target > 0 ? (reward / distance).toFixed(2) : '—',
      `Stop distance ${(distance / pip).toLocaleString('en-US', { maximumFractionDigits: 1 })} pips (1 pip = ${pip}). Lot size is rounded down to 0.01 to stay within ${usd(cash)}.`, warning);
  }
  function setMarket() { const [contract, , , entry, stop] = CONTRACTS[market.value]; $('contract').value = contract; $('entry').value = entry; $('stop').value = stop; $('target').value = Number((entry + 2 * (entry - stop)).toFixed(5)); calculate(); }
  market.addEventListener('change', setMarket);
  for (const id of ['balance', 'risk-percent', 'contract', 'entry', 'stop', 'target']) $(id).addEventListener('input', calculate);
  setMarket();

  // ---- checklist and journal, kept on this device under the same keys as before ----
  const boxes = [...document.querySelectorAll('#session-checklist input')];
  store.get('taurus-session-checklist', []).forEach((on, i) => { if (boxes[i]) boxes[i].checked = Boolean(on); });
  const updateChecklist = () => { const done = boxes.filter((b) => b.checked).length; $('checklist-status').textContent = `${done} of ${boxes.length} complete`; $('checklist-progress').value = done; store.set('taurus-session-checklist', boxes.map((b) => b.checked)); };
  boxes.forEach((b) => b.addEventListener('change', updateChecklist));
  $('checklist-reset').addEventListener('click', () => { boxes.forEach((b) => { b.checked = false; }); updateChecklist(); });
  updateChecklist();

  const JOURNAL = 'taurus-public-demo-journal';
  let entries = store.get(JOURNAL, []);
  const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  function drawJournal() {
    $('journal-count').textContent = String(entries.length).padStart(2, '0');
    $('journal-list').innerHTML = entries.length ? '<table><thead><tr><th>Date</th><th>Symbol</th><th>Observation</th><th>Note</th><th></th></tr></thead><tbody>' + entries.map((e, i) => `<tr><td>${escapeHtml(e.date)}</td><td>${escapeHtml(e.symbol)}</td><td>${escapeHtml(e.setup || '—')}</td><td style="white-space:normal">${escapeHtml(e.note || '—')}</td><td><button class="secondary" type="button" data-delete="${i}">Delete</button></td></tr>`).join('') + '</tbody></table>' : '<p class="empty">No notes saved on this device yet.</p>';
  }
  $('journal-list').addEventListener('click', (e) => { const i = e.target.dataset?.delete; if (i === undefined || !confirm('Delete this note?')) return; entries.splice(Number(i), 1); store.set(JOURNAL, entries); drawJournal(); });
  $('journal-date').value = today();
  $('journal-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const next = [{ date: $('journal-date').value, symbol: $('journal-symbol').value.trim().toUpperCase(), setup: $('journal-setup').value.trim(), note: $('journal-note').value.trim() }, ...entries];
    if (!store.set(JOURNAL, next)) { alert('Could not save in this browser.'); return; }
    entries = next; drawJournal(); e.target.reset(); $('journal-date').value = today();
  });
  drawJournal();

  // Supabase puts sign-in results in the address after an email link, so leave any unknown hash alone.
  show(titles[location.hash.slice(1)] ? location.hash.slice(1) : 'overview', false);
})();
