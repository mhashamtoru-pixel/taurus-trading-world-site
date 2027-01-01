// Daily chart game, weekly gold poll, quiz and certificate. Everyone can play; a free account saves the score to the list.
// Gold closing prices come from xaus.com. Names, scores and votes are in Supabase (20270105_daily_play.sql).
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id), DAY = 864e5, SITE = 'https://taurustradingworld.github.io/', zone = 'Asia/Karachi';
  const el = (tag, text, className) => { const e = document.createElement(tag); if (text !== undefined && text !== '') e.textContent = text; if (className) e.className = className; return e; };
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* lasts for this visit */ } };
  const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: zone }).format(Date.now());
  const add = (day, n) => new Date(Date.parse(day) + n * DAY).toISOString().slice(0, 10);
  const nice = (day, options = { day: 'numeric', month: 'long', year: 'numeric' }) => new Intl.DateTimeFormat(document.documentElement.lang === 'ur' ? 'ur-PK-u-nu-latn' : 'en-GB', { ...options, timeZone: 'UTC' }).format(Date.parse(day));
  const whatsapp = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`;
  let client = null, member = null;

  let history = null;
  const prices = () => history ??= fetch('https://xaus.com/api/v1/history?days=9999&compact=1', { signal: AbortSignal.timeout(25000) }).then(async (r) => { if (!r.ok) throw new Error(r.status); const { points } = await r.json(); if (!(points?.length > 300)) throw new Error('short'); return points; }).catch((e) => { history = null; throw e; });

  // ---- game: each number is a weekday counted from 3 January 2022; the sign only helps to check the list ----
  const ROUNDS = '-111 -106 -410 265 -181 481 -920 842 -349 -1263 962 727 655 559 681 649 -496 -569 457 -431 -1116 1071 -182 847 -986 779 -662 -161 1189 -1086 959 1177 1170 -179 227 554 -159 313 1050 889 718 -1176 606 -901 1053 941 340 -985 -1147 -1093 1026 -354 -938 364 826 -529 851 646 390 -1172 1274 643 970 942 1019 -872 315 -350 953 1078 188 665 456 -1140 -196 692 697 299 -857 -936 644 -160 677 -621 1106 -905 307 -1286 261 271 -279 -132 974 -1138 -736 1103 -1144 -1268 750 -620 -177 1198 -813 916 -1218 400 -711 -331 -743 1072 666 608 1184 -472 964 -1152 -762 143 -289 856 1168 -85 245 308 -616 -195 -1213 1191 -1270 -451 -280 387 -297 138 -1250 388 -1285 258 -860 535 698 -841 1065 -1005 -513 1022 747 423 1278 -1089 930 -76 394 -382 -1262 -475 1051 805 915 -171 -328 -471 1195 -225 1180 -1117 751 786 -1238 140 222 189 62 67 -274 678 465 96 924 776 -1260 -198 565 -1289 721 1076 828 -277 532 229 917 460 -1032 1099 320 -1210 589 305 300 1011 -770 489 395 -1292 996 -1137 845 1030 -129 -514 487 65 -398 -375 -199 -69 -907 -70 933 -768 -1267 931 -409 638 459 -1264 -820 -1153 -1266 -416 -415 671 -617 533 -353 -1219 1044 -712 1275 -1143 -899 -173 827 971 237 -935 1104 -176 -370 1200 -282 -1181 -1122 883 -164 -127 -738 -898 302 -735 -381 -444 -348 -732 -372 978 -1247 -205 -713 -1159 -355 -521 501 -601 -155 945 -286 -819 -595 -1131 1101 318 191 -1265 577 -1224 -1092 1023 679 -1094 1027 894 983 -734 579 -1088 1167 -407 -597 720 -194 717 1111 928 263 -1120 830 -80 708 728 641 -1136 -284 888 -361 -332 1126 -238 876 232 -441 455 1192 -433 -741 853 950 -224 801 486 236 -1227 389 -993 -1225 -1173 -135 491 220 -593 -1252 564 -296 1127 -82 -1161 -989 674 1016 881 707 -184 -128 -1063 648 -1160 652 -443 -75 -477 -1156 -1118 1039 965 -1248'.split(' ').map(Number), SEEN = 60, AHEAD = 10, PLAYS = 'taurus-game';
  const dateOf = (n) => { const k = Math.abs(n); return add('2022-01-03', Math.floor(k / 5) * 7 + k % 5); };
  const roundOf = (day) => { const n = Math.round((Date.parse(day) - Date.parse('2027-01-01')) / DAY) % ROUNDS.length; return (n + ROUNDS.length) % ROUNDS.length; };
  let plays = read(PLAYS, {}), round = null, practice = false, asked = 0;

  function chart(points, seen, shown) {
    const W = 900, H = 360, base = points[0].c, vals = points.map((p) => (p.c / base - 1) * 100), known = shown ? vals : vals.slice(0, seen), lo = Math.min(...known), hi = Math.max(...known), pad = (hi - lo) * .12 || 1;
    const x = (i) => 14 + i / (points.length - 1) * (W - 90), y = (v) => 16 + (hi + pad - v) / (hi - lo + 2 * pad) * (H - 32), path = (a, b) => vals.slice(a, b).map((v, i) => `${i ? 'L' : 'M'}${x(a + i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
    const up = vals.at(-1) > vals[seen - 1], lines = [0, 1, 2, 3].map((i) => lo + (hi - lo) * i / 3), at = x(seen - 1);
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gold price line"><g class="g-grid">${lines.map((v) => `<path d="M14 ${y(v)}H${W - 70}"/><text x="${W - 62}" y="${y(v) + 5}">${v >= 0 ? '+' : ''}${v.toFixed(1)}%</text>`).join('')}</g><rect class="g-next" x="${at}" y="8" width="${x(points.length - 1) - at}" height="${H - 16}" rx="8"/>${shown ? '' : `<text class="g-ask" x="${(at + x(points.length - 1)) / 2}" y="${H / 2 + 16}">?</text>`}<path class="g-fill" d="${path(0, seen)}L${at} ${H - 8}L14 ${H - 8}Z"/><path class="g-line" d="${path(0, seen)}"/>${shown ? `<path class="g-after ${up ? 'g-up' : 'g-down'}" pathLength="1" d="${path(seen - 1)}"/>` : ''}<circle class="g-dot" cx="${at}" cy="${y(vals[seen - 1])}" r="6"/></svg>`;
  }
  const streak = () => { let n = 0, d = today(); if (!plays[d]) d = add(d, -1); while (plays[d]) { n++; d = add(d, -1); } return n; };
  function score() {
    const list = Object.values(plays), right = list.filter((p) => p.ok).length;
    $('game-streak').textContent = streak(); $('game-right').textContent = `${right} / ${list.length}`;
  }
  async function openRound(n) {
    const box = $('game-chart'), ask = ++asked; round = null; $('game-answer').hidden = true; $('game-buttons').hidden = true; $('game-question').textContent = '';
    if (!box.firstChild) box.append(el('p', 'Loading the chart…', 'empty'));
    let points; try { points = await prices(); } catch { if (ask === asked) box.replaceChildren(el('p', 'The chart did not load. Check your connection and refresh.', 'empty')); return; }
    if (ask !== asked) return;
    const at = points.findIndex((p) => p.d === dateOf(ROUNDS[n])); if (at < SEEN - 1 || at + AHEAD >= points.length) { box.replaceChildren(el('p', 'This chart is not available. Try a practice chart.', 'empty')); return; }
    round = { points: points.slice(at - SEEN + 1, at + AHEAD + 1), up: points[at + AHEAD].c > points[at].c };
    const done = !practice && plays[today()];
    box.innerHTML = chart(round.points, SEEN, Boolean(done));
    $('game-question').textContent = practice ? 'Practice chart. This one does not count.' : done ? '' : 'Where was gold 10 trading days later?';
    $('game-buttons').hidden = Boolean(done); if (done) answer(done.up);
  }
  function answer(guess) {
    const { points, up } = round, ok = guess === up, move = (points.at(-1).c / points[SEEN - 1].c - 1) * 100, verdict = $('game-verdict');
    $('game-buttons').hidden = true; $('game-answer').hidden = false; $('game-question').textContent = '';
    verdict.textContent = ok ? 'Right!' : 'Not this time.'; verdict.className = ok ? 'up' : 'down';
    $('game-what').replaceChildren(el('span', up ? 'Gold went up' : 'Gold went down'), ' ', el('bdi', `${Math.abs(move).toFixed(1)}%`), '. ', el('span', 'The line ended on'), ' ', el('bdi', nice(points[SEEN - 1].d)), '.');
    $('game-share').hidden = practice; $('game-tomorrow').hidden = practice;
    $('game-share').href = whatsapp(`Taurus chart game, ${nice(today(), { day: 'numeric', month: 'short' })}: ${ok ? '✅' : '❌'}\nDays in a row: ${streak()}\nCan you read the gold chart? ${SITE}#game`);
  }
  function guess(up) {
    if (!round) return;
    if (!practice) { plays[today()] = { up, ok: up === round.up }; for (const d of Object.keys(plays).sort().slice(0, -400)) delete plays[d]; write(PLAYS, plays); score(); send(); }
    $('game-chart').innerHTML = chart(round.points, SEEN, true); answer(up);
  }
  $('game-up').addEventListener('click', () => guess(true)); $('game-down').addEventListener('click', () => guess(false));
  $('game-practice').addEventListener('click', () => { practice = true; let n; do n = Math.floor(Math.random() * ROUNDS.length); while (n === roundOf(today())); openRound(n); });

  async function send() { const p = plays[today()]; if (member && p) { await member.client.rpc('ttw_game_play', { p_up: p.up }); board(); } }
  async function board() {
    if (!client) return;
    const who = member?.id, { data, error } = await client.rpc('ttw_game_board'); if (who !== member?.id) return;
    $('game-board-card').hidden = Boolean(error); if (error) return;
    $('game-board').replaceChildren(...(data.top.length ? data.top.map((p) => { const li = el('li'), b = el('bdi', p.name, 'player'), s = el('span'); s.append(el('b', String(p.won)), ' ', el('small', `of ${p.played}`)); li.append(b, s); if (member?.isAdmin) { const x = el('button', 'Remove', 'link'); x.type = 'button'; x.addEventListener('click', async () => { if (confirm(`Remove the name ${p.name} from the list?`)) { await member.client.rpc('ttw_remove_name', { p_name: p.name }); board(); } }); li.append(x); } return li; }) : [el('li', 'Nobody is on the list yet. Be the first.')]));
    $('game-guest').hidden = Boolean(member); $('game-name-form').hidden = !member; if (member && document.activeElement !== $('game-name')) $('game-name').value = data.name || '';
  }
  const NAMES = { 'Name taken': 'Somebody already uses that name.', 'Name reserved': 'That name is kept for the Taurus team.', 'Bad name': 'Use 3 to 20 letters or numbers.' };
  $('game-name-form').addEventListener('submit', async (e) => { e.preventDefault(); if (!member) return; const { error } = await member.client.rpc('ttw_set_name', { p_name: $('game-name').value }); $('game-name-message').textContent = error ? NAMES[Object.keys(NAMES).find((k) => error.message.includes(k))] || 'The name was not saved. Try again.' : 'Name saved.'; if (!error) { $('game-name').blur(); board(); } });
  $('game-signin').addEventListener('click', () => $('signin-button').click());

  // ---- weekly poll ----
  const weekday = (day) => new Date(Date.parse(day)).getUTCDay() || 7;
  const pollWeek = () => { const d = today(), w = weekday(d); return w > 5 ? add(d, 8 - w) : add(d, 1 - w); };
  const voting = () => [1, 6, 7].includes(weekday(today()));
  const span = (week) => `${nice(week, { day: 'numeric', month: 'short' })} – ${nice(add(week, 4), { day: 'numeric', month: 'short' })}`;
  const bar = (host, p) => { const all = p.up + p.down, share = all ? Math.round(p.up / all * 100) : 50; host.hidden = !all; host.firstElementChild.style.width = `${share}%`; host.firstElementChild.textContent = share >= 12 ? `${share}%` : ''; host.lastElementChild.textContent = share <= 88 ? `${100 - share}%` : ''; };
  async function poll() {
    if (!client) return;
    const week = pollWeek(), who = member?.id, { data, error } = await client.rpc('ttw_gold_poll', { p_week: week }); if (who !== member?.id) return;
    $('poll-off').hidden = !error; $('poll-body').hidden = Boolean(error); if (error) return;
    const open = voting(), all = data.up + data.down;
    $('poll-week').textContent = span(week); $('poll-state').textContent = open ? 'Voting is open until Monday night, Pakistan time.' : 'Voting is closed. It opens again on Saturday.';
    $('poll-buttons').hidden = !open; $('poll-up').setAttribute('aria-pressed', String(data.mine === true)); $('poll-down').setAttribute('aria-pressed', String(data.mine === false));
    $('poll-count').textContent = all ? `${all} votes` : 'No votes yet.'; bar($('poll-bar'), data);
    let points; try { points = await prices(); } catch { return; }
    const close = (day) => points.filter((p) => p.d <= day).at(-1), before = close(add(week, -1));
    $('poll-from').replaceChildren(el('span', 'The last close before this week:'), ' ', el('bdi', `$${before.c.toLocaleString('en-US')}, ${nice(before.d, { day: 'numeric', month: 'short' })}`), '. ', el('span', 'Above it at Friday’s close means up.'));
    // The result appears on Saturday, once Friday's close is in.
    const last = add(week, -7), start = close(add(last, -1)), finish = close(add(last, 4));
    if (!start || finish.d < add(last, weekday(today()) > 5 ? 4 : 3)) { $('poll-last').hidden = true; return; } // at the weekend, wait for Friday's own price
    const { data: old } = await client.rpc('ttw_gold_poll', { p_week: last }), rose = finish.c > start.c, votes = old ? old.up + old.down : 0;
    $('poll-last').hidden = false; $('poll-last-week').textContent = span(last);
    $('poll-result').replaceChildren(el('b', rose ? 'Gold closed up' : 'Gold closed down', rose ? 'up' : 'down'), ' ', el('bdi', `$${start.c.toLocaleString('en-US')} → $${finish.c.toLocaleString('en-US')}`));
    $('poll-crowd').textContent = votes ? `${Math.round((rose ? old.up : old.down) / votes * 100)}% of voters were right.` : ''; $('poll-yours').textContent = typeof old?.mine === 'boolean' ? (old.mine === rose ? 'You were right.' : 'You were wrong this time.') : '';
  }
  for (const [id, up] of [['poll-up', true], ['poll-down', false]]) $(id).addEventListener('click', async () => {
    if (!member) { $('signin-button').click(); return; }
    $('poll-message').textContent = ''; const { error } = await member.client.rpc('ttw_gold_vote', { p_up: up }); $('poll-message').textContent = error ? 'Your vote was not saved. Try again.' : 'Vote saved. You can change it until Monday night.';
    if (!error) { $('poll-share').hidden = false; $('poll-share').href = whatsapp(`I say gold closes ${up ? 'UP 📈' : 'DOWN 📉'} this week. What do you say? ${SITE}#poll`); } poll();
  });

  // ---- quiz: [question, right answer, wrong, wrong, why] ----
  const QUIZ = [
    ['EUR/USD moves from 1.1000 to 1.1010. How many pips is that?', '10 pips', '1 pip', '100 pips', 'In EUR/USD a pip is the fourth decimal.'],
    ['On a standard gold account, how much gold is 1 lot?', '100 ounces', '1 ounce', '1,000 ounces', '1 lot of gold is 100 ounces on a standard account.'],
    ['You hold 0.01 lot of gold and price moves 1 dollar. How much does your trade change?', '1 dollar', '10 dollars', '100 dollars', '0.01 lot is 1 ounce, so 1 dollar a move.'],
    ['What does a stop loss do?', 'Closes the trade when price goes the wrong way', 'Makes sure every trade wins', 'Opens a second trade', 'It limits how much one trade can lose.'],
    ['What does leverage do?', 'Makes both profit and loss bigger', 'Makes only profit bigger', 'Removes the risk', 'Loss grows just as fast as profit.'],
    ['What is the spread?', 'The gap between the buying and selling price', 'The profit of the broker’s owner', 'The size of a candle', 'You pay it on every trade.'],
    ['A green candle closed where?', 'Above its opening price', 'Below its opening price', 'Exactly at its opening price', 'Green closed higher than it opened.'],
    ['What do the thin lines of a candle show?', 'The highest and lowest prices', 'The opening and closing prices', 'The number of traders', 'The thick body is open to close; the lines are the extremes.'],
    ['You expect gold to fall. What do you do?', 'Sell', 'Buy', 'Add more leverage', 'You sell when you expect the price to fall.'],
    ['Your account is 500 dollars and you risk 1%. What is the most you lose on the trade?', '5 dollars', '50 dollars', '1 dollar', '1% of 500 is 5.'],
    ['What is swap?', 'A charge or credit for keeping a trade overnight', 'Changing your broker', 'Closing half a trade', 'Some brokers offer swap-free accounts.'],
    ['Red news is coming in five minutes. What can happen to your stop loss?', 'Price can jump past it, so the loss can be bigger', 'It always closes at the exact price', 'It is removed by the exchange', 'Fast news can jump over the stop.'],
    ['What does XAU/USD show?', 'The dollar price of one ounce of gold', 'The price of gold in euros', 'The price of one gram of gold', 'XAU is one ounce of gold.'],
    ['What is the best moment to decide your stop loss?', 'Before you enter', 'After the trade is losing', 'You do not need one', 'Decide it first, and do not move it further away.']
  ];
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const NEED = 8, COUNT = 10; let queue = [], step = 0, right = 0;
  const view = (name) => { for (const n of ['start', 'play', 'done']) $(`quiz-${n}`).hidden = n !== name; };
  function question() {
    const [q, good, ...rest] = queue[step], why = rest.pop(); $('quiz-step').textContent = `Question ${step + 1} of ${COUNT}`; $('quiz-progress').value = step; $('quiz-text').textContent = q; $('quiz-why').textContent = ''; $('quiz-next').hidden = true;
    $('quiz-options').replaceChildren(...shuffle([good, ...rest]).map((o) => { const b = el('button', o, 'option'); b.type = 'button'; b.addEventListener('click', () => { const ok = o === good; right += ok; for (const x of $('quiz-options').children) { x.disabled = true; if (x.dataset.good) x.classList.add('good'); } if (!ok) b.classList.add('bad'); $('quiz-why').replaceChildren(el('b', ok ? 'Right!' : 'Not this time.', ok ? 'up' : 'down'), ' ', el('span', why)); $('quiz-next').hidden = false; $('quiz-next').focus(); }); if (o === good) b.dataset.good = '1'; return b; }));
  }
  const begin = () => { queue = shuffle([...QUIZ]).slice(0, COUNT); step = right = 0; view('play'); question(); };
  $('quiz-begin').addEventListener('click', begin); $('quiz-again').addEventListener('click', begin);
  $('quiz-next').addEventListener('click', () => { step++; if (step < COUNT) { question(); return; } const pass = right >= NEED; view('done'); $('quiz-score').textContent = `${right} / ${COUNT}`; $('quiz-result').textContent = pass ? 'You passed. Write your name and take your certificate.' : 'You need 8 right answers. Read the basics again and try once more.'; $('certificate').hidden = !pass; $('certificate-ready').hidden = true; });

  async function certificate(name, got) {
    const c = document.createElement('canvas'), W = c.width = 1600, H = c.height = 1131, x = c.getContext('2d'); await document.fonts.ready;
    const logo = new Image(); logo.src = 'taurus-logo.png'; await logo.decode().catch(() => {});
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0a1526'); g.addColorStop(1, '#1b3f74'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#e0b45a'; x.lineWidth = 6; x.strokeRect(44, 44, W - 88, H - 88); x.lineWidth = 2; x.strokeRect(60, 60, W - 120, H - 120);
    if (logo.naturalWidth) { x.save(); x.beginPath(); x.arc(W / 2, 205, 88, 0, 7); x.clip(); const s = Math.min(logo.naturalWidth, logo.naturalHeight); x.drawImage(logo, 0, 0, s, s, W / 2 - 88, 117, 176, 176); x.restore(); }
    const put = (t, y, size, color, weight = 500, most = W - 240) => { x.fillStyle = color; x.textAlign = 'center'; do { x.font = `${weight} ${size}px Archivo, "Noto Naskh Arabic", sans-serif`; size -= 2; } while (x.measureText(t).width > most && size > 20); x.fillText(t, W / 2, y); };
    put('Taurus Trading World', 372, 44, '#e8bd63', 750); put('Certificate of completion', 478, 78, '#f6f1e4', 800); put('This is to say that', 556, 34, '#c3d3ea'); put(name, 668, 92, '#ffffff', 800);
    x.fillStyle = '#e0b45a'; x.fillRect(W / 2 - 320, 704, 640, 3);
    put(`passed the Trading Basics quiz with ${got} of ${COUNT} right answers`, 774, 36, '#f6f1e4'); put(new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: zone }).format(Date.now()), 850, 34, '#c3d3ea');
    put('taurustradingworld.github.io', 966, 30, '#e8bd63', 650); put('A learning quiz, not a professional qualification.', 1014, 25, '#9db4d4');
    return new Promise((ok) => c.toBlob(ok, 'image/png'));
  }
  $('certificate-form').addEventListener('submit', async (e) => {
    e.preventDefault(); const name = $('certificate-name').value.trim().replace(/\s+/g, ' '); if (!name || right < NEED) return;
    const blob = await certificate(name, right), file = new File([blob], 'Taurus certificate.png', { type: 'image/png' }), img = $('certificate-image'); if (img.src) URL.revokeObjectURL(img.src);
    img.src = $('certificate-save').href = URL.createObjectURL(blob); $('certificate-ready').hidden = false;
    const share = $('certificate-share'); share.hidden = !navigator.canShare?.({ files: [file] }); share.onclick = () => navigator.share({ files: [file], text: `I passed the Taurus Trading Basics quiz. Try it: ${SITE}#quiz` }).catch(() => {});
  });

  const opened = (page) => { if (page === 'game') { practice = false; score(); openRound(roundOf(today())); board(); } if (page === 'poll') poll(); if (page === 'quiz' && $('quiz-play').hidden) view('start'); };
  window.addEventListener('taurus:page', ({ detail }) => opened(detail));
  window.addEventListener('taurus:client', ({ detail }) => { client = detail; opened(location.hash === '#poll' ? 'poll' : ''); if (location.hash === '#game') board(); });
  window.addEventListener('taurus:member', ({ detail }) => { if (member?.id === detail?.id) { member = detail; return; } member = detail; send(); if (location.hash === '#game') board(); if (location.hash === '#poll') poll(); });
  score(); opened(location.hash.slice(1));
})();
