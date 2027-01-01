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
    'mini-symbol-overview': (host) => ({ symbol: host.dataset.symbol, dateRange: '1D', autosize: true, noTimeScale: true }),
    'technical-analysis': (host) => ({ symbol: host.dataset.symbol, interval: '1h', showIntervalTabs: true, displayMode: 'single' }),
    'forex-heat-map': () => ({ currencies: ['USD', 'EUR', 'GBP', 'JPY', 'CHF', 'AUD', 'CAD'] }),
    'forex-cross-rates': () => ({ currencies: ['EUR', 'USD', 'JPY', 'GBP', 'CHF', 'AUD', 'CAD', 'NZD'] }),
    timeline: (host) => ({ feedMode: 'market', market: host.dataset.fixed || $('news-market').value, displayMode: 'regular' }),
    events: (host) => host.dataset.fixed === 'usd' ? { importanceFilter: '1', countryFilter: 'us' } : { importanceFilter: $('calendar-impact').value, countryFilter: $('calendar-currency').value }
  };
  const theme = () => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  function mount(host, name, config) {
    const box = document.createElement('div'), inner = document.createElement('div'), script = document.createElement('script');
    box.className = 'tradingview-widget-container'; box.style.cssText = 'width:100%;height:100%';
    inner.className = 'tradingview-widget-container__widget'; inner.style.cssText = 'width:100%;height:100%';
    script.async = true; script.src = `https://s3.tradingview.com/external-embedding/embed-widget-${name}.js`;
    script.textContent = JSON.stringify({ colorTheme: theme(), isTransparent: true, locale: 'en', width: '100%', height: '100%', ...config });
    script.onerror = () => {
      const spare = host.dataset.fallback; if (spare) { delete host.dataset.fallback; host.dataset.widget = spare; mountNamed(host); return; }
      host.innerHTML = '<p class="empty">This did not load. Check your connection and refresh, or <a href="https://www.tradingview.com/" target="_blank" rel="noopener nofollow">open TradingView</a>.</p>'; };
    box.append(inner, script); host.replaceChildren(box); host.dataset.ready = '1';
  }
  const mountNamed = (host) => mount(host, host.dataset.widget, configs[host.dataset.widget](host));

  const chartSymbol = $('chart-symbol');
  chartSymbol.replaceChildren(...MARKETS.map(([value, label]) => new Option(label, value)));
  function loadChart() {
    mount($('advanced-chart'), 'advanced-chart', { autosize: true, symbol: chartSymbol.value, interval: '60', timezone: zone, theme: theme(), style: '1', allow_symbol_change: true, calendar: false, support_host: 'https://www.tradingview.com' });
    mount($('technical-widget'), 'technical-analysis', { symbol: chartSymbol.value, interval: '1h', showIntervalTabs: true, displayMode: 'single' });
  }
  chartSymbol.addEventListener('change', loadChart);
  $('news-market').addEventListener('change', () => mountNamed($('news-widget')));
  for (const id of ['calendar-impact', 'calendar-currency']) $(id).addEventListener('change', () => mountNamed($('calendar-widget')));

  // The calendar's columns are inside TradingView's frame. It is always drawn 1320px wide and scaled to fit,
  // so our column names stay above them. Narrow screens get TradingView's own compact layout without names.
  const CAL_WIDTH = 1320;
  new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect, stage = $('cal-stage').style; if (!width) return;
    const narrow = width < 860, scale = narrow ? 1 : width / CAL_WIDTH;
    $('cal-fit').classList.toggle('narrow', narrow);
    stage.width = narrow ? '100%' : `${CAL_WIDTH}px`; stage.height = `${height / scale}px`; stage.transform = narrow ? '' : `scale(${scale})`;
  }).observe($('cal-fit'));

  // ---- navigation ----
  // page: [title, subtitle, panel (when it is not the page's own), VIP view]
  const titles = {
    overview: ['', ''],
    news: ['Live news.', 'Headlines as they are published, and updates from Taurus.'],
    calendar: ['Economic calendar.', 'See the important news before it hits your trade.'],
    trump: ['Trump news.', 'Recent coverage of what he says and does on trade, the Fed and the economy.'],
    fed: ['Fed watch.', 'When the Federal Reserve decides on rates, and what is being reported.'],
    charts: ['Live charts.', 'Interactive charts and a technical summary.'],
    watchlist: ['Market quotes.', 'Prices and currency cross rates in one place.'],
    risk: ['Lot size calculator.', 'Work out lot size, loss and reward before you place a trade.'],
    'vip-updates': ['VIP announcements.', 'Messages and live session links from Taurus.', 'vip', 'updates'],
    vip: ['VIP signals.', 'Study ideas with entry, target and stop levels.', 'vip', 'signals'],
    'vip-report': ['Signal report.', 'Every recorded result, wins and losses.', 'vip', 'performance'],
    challenges: ['Challenges.', 'Follow an account from its starting balance to its target.', 'vip', 'challenges'],
    videos: ['Learning videos.', 'Lessons for VIP members.', 'vip', 'videos'],
    admin: ['Admin.', 'Requests, members, brokers, updates and backup.', 'vip', 'admin'],
    join: ['Join VIP.', 'Open a trading account through a Taurus referral link and VIP is included.'],
    support: ['Support team.', 'Send the TTW Team a message.'],
    journal: ['Journal.', 'Write down what you saw and how you decided.'],
    app: ['Taurus on your phone.', 'Download the Android app.']
  };
  if (navigator.userAgent.includes('TaurusApp')) $('tab-app').hidden = true;
  const tabs = [...document.querySelectorAll('.side-nav [data-page]')];
  const panels = [...document.querySelectorAll('main > section')];
  const openGroup = (button, open) => { button.setAttribute('aria-expanded', String(open)); $(button.getAttribute('aria-controls')).hidden = !open; };
  const parents = [...document.querySelectorAll('.nav-parent')];
  parents.forEach((b) => b.addEventListener('click', () => openGroup(b, b.getAttribute('aria-expanded') !== 'true')));
  const menu = $('menu-button');
  const closeMenu = () => { document.body.classList.remove('menu-open'); menu.setAttribute('aria-expanded', 'false'); };
  menu.addEventListener('click', () => { const open = document.body.classList.toggle('menu-open'); menu.setAttribute('aria-expanded', String(open)); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  // The 3D scene loads after the page. A still picture stays in its place without WebGL, on data saver, or with reduced motion.
  let sceneStarted = false;
  function startScene() {
    if (sceneStarted || navigator.connection?.saveData || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    sceneStarted = true;
    const logo = new Image();
    logo.onload = async () => { try { const { start } = await import('./scene.js?v=5'); start($('hero'), logo); $('hero').classList.add('live'); } catch { /* the still picture remains */ } };
    logo.src = 'taurus-logo.png';
  }

  let current = 'overview';
  const mountPage = (page) => {
    for (const host of $(`panel-${titles[page][2] || page}`).querySelectorAll('[data-widget]')) if (!host.dataset.ready) mountNamed(host);
    if (page === 'charts' && !$('advanced-chart').dataset.ready) loadChart();
    if (page === 'trump' || page === 'fed') loadHeadlines(page);
  };
  $('theme-button').addEventListener('click', () => {
    document.documentElement.dataset.theme = theme() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('taurus-theme', theme()); } catch { /* the choice lasts for this visit only */ }
    document.querySelectorAll('[data-ready]').forEach((host) => delete host.dataset.ready); // Widgets cannot change colour in place.
    mountPage(current);
  });

  function show(page, push = true) {
    if (!titles[page]) page = 'overview';
    const panel = `panel-${titles[page][2] || page}`, view = titles[page][3];
    for (const p of panels) p.hidden = p.id !== panel;
    if (view) document.querySelectorAll('[data-vip-view]').forEach((v) => { v.hidden = v.dataset.vipView !== view; });
    const mark = (b, on) => on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
    for (const t of tabs) mark(t, t.dataset.page === page);
    for (const b of document.querySelectorAll('.vip-tabs [data-open-page]')) mark(b, b.dataset.openPage === page);
    for (const b of document.querySelectorAll('.dock [data-open-page]')) mark(b, b.dataset.openPage === page || b.dataset.openPage === 'vip' && panel === 'panel-vip');
    for (const b of parents) { const here = Boolean($(b.getAttribute('aria-controls')).querySelector('[aria-current]')); b.classList.toggle('here', here); if (here) openGroup(b, true); }
    closeMenu();
    $('page-head').hidden = page === 'overview';
    [$('page-title').textContent, $('page-subtitle').textContent] = titles[page];
    if (page === 'overview') startScene();
    current = page; mountPage(page);
    window.dispatchEvent(new CustomEvent('taurus:page', { detail: page }));
    if (push && location.hash !== `#${page}`) { history.pushState(null, '', `#${page}`); window.scrollTo(0, 0); }
  }
  tabs.forEach((tab) => tab.addEventListener('click', () => show(tab.dataset.page)));
  document.querySelectorAll('[data-open-page]').forEach((b) => b.addEventListener('click', () => show(b.dataset.openPage)));
  window.addEventListener('popstate', () => { const page = location.hash.slice(1); if (!page || titles[page]) show(page, false); });

  // ---- search: pages and markets ----
  const search = $('search'), find = $('search-text');
  const names = () => [...tabs.filter((t) => !t.hidden).map((t) => ({ label: t.textContent.trim(), kind: 'Page', words: `${t.textContent} ${titles[t.dataset.page].slice(0, 2).join(' ')}`, go: () => show(t.dataset.page) })),
    ...MARKETS.map(([value, label]) => ({ label, kind: 'Live chart', words: `${label} ${value} ${value.split(':')[1]}`, go: () => { chartSymbol.value = value; delete $('advanced-chart').dataset.ready; show('charts'); } }))];
  function drawSearch() {
    const q = find.value.trim().toLowerCase(), hits = names().filter((n) => n.words.toLowerCase().includes(q)).slice(0, 9), list = $('search-list');
    list.replaceChildren(...hits.map((n) => { const b = document.createElement('button'), kind = document.createElement('small'); b.type = 'button'; kind.textContent = n.kind; b.append(n.label, kind); b.addEventListener('click', () => { search.close(); n.go(); }); return b; }));
    if (!hits.length) { const p = document.createElement('p'); p.className = 'empty'; p.textContent = 'Nothing matches that.'; list.append(p); }
  }
  const openSearch = () => { find.value = ''; drawSearch(); search.showModal(); find.focus(); };
  $('search-button').addEventListener('click', openSearch); find.addEventListener('input', drawSearch);
  find.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('search-list').querySelector('button')?.click(); } });
  search.addEventListener('click', (e) => { if (e.target === search) search.close(); });
  document.addEventListener('keydown', (e) => { if (e.key === '/' && !e.target.closest('input,textarea,select') && !search.open) { e.preventDefault(); openSearch(); } });

  // ---- market sessions: typical hours, Monday to Friday in each city's own time ----
  const SESSIONS = [['Sydney', 'Australia/Sydney', 7, 16], ['Tokyo', 'Asia/Tokyo', 9, 18], ['London', 'Europe/London', 8, 17], ['New York', 'America/New_York', 8, 17]];
  const formats = Object.fromEntries(SESSIONS.map(([, tz]) => [tz, new Intl.DateTimeFormat('en-GB', { timeZone: tz, weekday: 'short', day: 'numeric', month: 'numeric', hour: '2-digit', hourCycle: 'h23' })]));
  const local = (at, tz) => Object.fromEntries(formats[tz].formatToParts(at).map((x) => [x.type, x.value]));
  const holiday = (p, name) => (p.month === '1' || p.month === '01') && Number(p.day) === 1 || p.month === '12' && p.day === '25' && name !== 'Tokyo';
  const inHours = (p, from, to) => Number(p.hour) >= from && Number(p.hour) < to;
  const isOpen = (at, [name, tz, from, to]) => { const p = local(at, tz); return !['Sat', 'Sun'].includes(p.weekday) && !holiday(p, name) && inHours(p, from, to); };
  function nextChange(now, session, open) { const step = 900000; let t = Math.ceil((now + 1) / step) * step; while (isOpen(t, session) === open) t += step; return t; }
  const span = (ms) => { const m = Math.max(1, Math.round(ms / 60000)); return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m` : `${m}m`; };
  const join = (names) => names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
  function drawSessions() {
    const now = Date.now(), day = new Date(now); day.setHours(0, 0, 0, 0);
    const at = (t) => (t - day) / 864e5 * 100, all = SESSIONS.map((s) => { const open = isOpen(now, s); return { s, open, change: nextChange(now, s, open), off: holiday(local(now, s[1]), s[0]) }; });
    const rows = all.map(({ s, open, off }) => {
      // Each bar is drawn from the visitor's midnight to midnight, so a session that crosses midnight has two parts.
      const bars = []; let from = null;
      for (let q = 0; q <= 96; q++) { const on = q < 96 && inHours(local(day.getTime() + q * 9e5, s[1]), s[2], s[3]); if (on && from === null) from = q; if (!on && from !== null) { bars.push([from, q]); from = null; } }
      const main = bars.reduce((a, b) => b[1] - b[0] > a[1] - a[0] ? b : a, bars[0]);
      return `<div class="track">${bars.map(([a, b]) => `<div class="bar${open ? ' on' : ''}" style="left:${a / .96}%;width:${(b - a) / .96}%"></div>`).join('')}<span style="${main[0] / .96 > 66 ? `right:${100 - main[1] / .96}%;padding:0 12px 0 0` : `left:${main[0] / .96 + (Math.abs(main[0] / .96 - at(now)) < 2 ? 1.5 : 0)}%`}">${s[0]}${off ? ', holiday' : ''}</span></div>`;
    }).join('');
    const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(now), x = at(now);
    $('sessions').innerHTML = `${rows}<div class="now" style="left:${x}%"><b${x < 8 ? ' style="left:0;transform:none"' : x > 92 ? ' style="left:auto;right:0;transform:none"' : ''}>Now ${clock}</b></div><div class="hours">${['00', '03', '06', '09', '12', '15', '18', '21', '24'].map((h) => `<span>${h}</span>`).join('')}</div>`;
    const open = all.filter((a) => a.open), next = (open.length ? open : all).reduce((a, b) => b.change < a.change ? b : a);
    $('session-count').textContent = span(next.change - now);
    $('session-who').textContent = `until ${next.s[0]} ${open.length ? 'closes' : 'opens'}`;
    $('session-line').textContent = open.length ? `${join(open.map((a) => a.s[0]))} ${open.length > 1 ? 'are' : 'is'} open now.` : `All sessions are closed. ${next.s[0]} opens in ${span(next.change - now)}.`;
  }
  $('sessions-note').textContent = `Typical hours in your time (${zone}). Weekends, 1 January and 25 December are counted as closed; other local holidays are not shown.`;
  drawSessions(); setInterval(drawSessions, 30000);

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
  function newYork(day, hour, minute) { // the instant of a New York clock time on a given date
    const guess = Date.parse(`${day}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00Z`);
    const offset = [4, 5].find((h) => Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'America/New_York', hour: '2-digit', hourCycle: 'h23' }).format(guess + h * 3600000)) === hour);
    return guess + offset * 3600000;
  }
  const newYorkTime = (h, m) => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(newYork(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(Date.now()), h, m));
  $('event-guide').innerHTML = '<table><thead><tr><th>Importance</th><th>News</th><th>Usual time</th><th>What it tells you</th></tr></thead><tbody>' + RELEASES.map(([level, name, h, m, why]) => `<tr><td><span class="impact ${level}">${level === 'high' ? 'High' : 'Medium'}</span></td><td>${name}</td><td>${newYorkTime(h, m)}</td><td>${why}</td></tr>`).join('') + '</tbody></table>';
  $('event-note').textContent = `Usual times, shown in your time (${zone}). They shift by an hour when US clocks change, so check the calendar above for the exact date and time.`;

  // ---- Fed watch: decision days from the Federal Reserve's revised 2027 schedule (12 November 2026). 26-27 October has no decision. ----
  const FED = ['2027-01-27', '2027-03-17', '2027-04-28', '2027-06-09', '2027-07-28', '2027-09-15', '2027-11-17'].map((d) => newYork(d, 14, 0));
  function drawFed() {
    const next = FED.find((t) => t > Date.now()), long = new Intl.DateTimeFormat(document.documentElement.lang === 'ur' ? 'ur-PK-u-nu-latn' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
    if (!next) { $('fed-count').textContent = 'To be announced'; $('fed-when').textContent = 'Check the Federal Reserve calendar for the next schedule.'; $('fed-dates').replaceChildren(); return; }
    const hours = Math.floor((next - Date.now()) / 3600000);
    $('fed-count').textContent = hours >= 48 ? `${Math.floor(hours / 24)} days` : `${hours}h ${Math.floor((next - Date.now()) / 60000) % 60}m`;
    $('fed-when').textContent = `${long.format(next)}, your time`;
    $('fed-dates').innerHTML = FED.filter((t) => t > Date.now()).map((t) => `<li><span>${long.format(t)}</span></li>`).join('');
  }
  drawFed(); setInterval(drawFed, 60000);

  // ---- Headlines from GDELT, a free public news index. It allows about one request every five seconds. ----
  const SOURCES = ['reuters.com', 'apnews.com', 'cnbc.com', 'bloomberg.com', 'bbc.com', 'cnn.com', 'theguardian.com', 'aljazeera.com', 'marketwatch.com', 'foxbusiness.com', 'politico.com', 'yahoo.com'];
  const TOPICS = { trump: 'trump (tariff OR tariffs OR fed OR dollar OR economy OR trade OR oil OR china OR sanctions)', fed: '("federal reserve" OR fomc OR "interest rates")' };
  const waiting = {}; let lastRequest = 0;
  function drawHeadlines(topic, items, at) {
    const host = document.querySelector(`[data-headlines=${topic}]`), list = document.createElement('ul'), when = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    list.className = 'headlines';
    for (const item of items) { const li = document.createElement('li'), time = document.createElement('time'), box = document.createElement('div'), a = document.createElement('a'), source = document.createElement('small'); time.textContent = when.format(item.at); a.href = item.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = item.title; source.textContent = item.source; box.append(a, source); li.append(time, box); list.append(li); }
    const note = document.createElement('p'); note.className = 'muted'; note.textContent = `Found by GDELT, checked ${when.format(at)}. Times show when each story was found.`;
    host.replaceChildren(list, note);
  }
  async function loadHeadlines(topic) {
    const key = `taurus-headlines-${topic}`, saved = store.get(key, null);
    if (saved?.items?.length) drawHeadlines(topic, saved.items, saved.at);
    if (waiting[topic] || saved && Date.now() - saved.at < 600000) return;
    waiting[topic] = true;
    try {
      const pause = Math.max(0, lastRequest + 6000 - Date.now()); lastRequest = Date.now() + pause;
      if (pause) await new Promise((ok) => setTimeout(ok, pause));
      const query = `${TOPICS[topic]} (${SOURCES.map((d) => `domainis:${d}`).join(' OR ')}) sourcelang:english`;
      const response = await fetch(`https://api.gdeltproject.org/api/v2/doc/doc?${new URLSearchParams({ query, mode: 'artlist', format: 'json', sort: 'datedesc', timespan: '3d', maxrecords: '60' })}`, { signal: AbortSignal.timeout(20000) });
      const seen = new Set(), items = [];
      for (const a of (await response.json()).articles || []) {
        const title = String(a.title || '').replace(/\s+([,.:;!?'’%])/g, '$1').trim(), id = title.toLowerCase().slice(0, 60), d = String(a.seendate).match(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)/);
        if (!title || !d || seen.has(id) || !/^https?:\/\//.test(a.url)) continue;
        seen.add(id); items.push({ title, url: a.url, source: a.domain, at: Date.UTC(d[1], d[2] - 1, d[3], d[4], d[5]) }); if (items.length === 20) break;
      }
      if (!items.length) throw new Error('empty');
      store.set(key, { at: Date.now(), items }); drawHeadlines(topic, items, Date.now());
    } catch {
      if (!saved?.items?.length) document.querySelector(`[data-headlines=${topic}]`).innerHTML = `<p class="empty">Headlines did not load. Try again in a minute, or <a href="https://news.google.com/search?q=${topic === 'trump' ? 'Trump%20economy' : 'Federal%20Reserve'}" target="_blank" rel="noopener noreferrer">open Google News</a>.</p>`;
    } finally { waiting[topic] = false; }
  }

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
    $('journal-latest').innerHTML = entries.length ? entries.slice(0, 4).map((e) => `<li><span><b>${escapeHtml(e.symbol)}</b><small>${escapeHtml((e.setup || e.note || 'No details').slice(0, 60))}</small></span><small class="end">${escapeHtml(e.date)}</small></li>`).join('') : '<li><small>Your latest trade notes appear here.</small></li>';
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
