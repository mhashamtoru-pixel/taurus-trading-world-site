(() => {
  'use strict';

  // Browser-safe Supabase project URL and publishable key. RLS is the security boundary.
  const SUPABASE_URL = 'https://juxosyjzejndzazozqnk.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_jwAg8c0ewnB3geFUgDLV2A_nQ7npAzR';
  const BUCKET = 'vip-signal-files';
  const client = window.supabase?.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  const $ = (id) => document.getElementById(id);
  const authScreen = $('auth-screen');
  const shell = $('site-shell');
  const authMessage = $('auth-message');
  const fileInput = $('vip-files');
  const signalForm = $('vip-signal-form');
  const signalsList = $('vip-signal-list');
  let currentUser = null;
  let profile = null;
  let signals = [];
  let passwordRecovery = false;
  let startingBalance = 1000;

  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const setMessage = (text) => { authMessage.textContent = text || ''; };
  // The site is public. The sign-in screen opens only when a visitor asks for it.
  const openAuth = (message = '') => { $('auth-form').hidden = false; $('recovery-form').hidden = true; shell.hidden = true; authScreen.hidden = false; setMessage(message); window.scrollTo(0, 0); };
  const closeAuth = () => { authScreen.hidden = true; shell.hidden = false; setMessage(''); };
  const showGuest = () => {
    window.dispatchEvent(new CustomEvent('taurus:member', { detail: null })); currentUser = null; profile = null; signals = []; signalsList.replaceChildren(); $('vip-performance-list').replaceChildren(); $('admin-user-list').replaceChildren(); $('request-list').replaceChildren();
    $('account-label').textContent = ''; $('signin-button').hidden = false; $('signout-button').hidden = true;
    $('vip-locked').hidden = false; $('vip-content').hidden = true; $('vip-invite').hidden = false;
    $('tab-admin').hidden = true; document.querySelectorAll('.admin-only').forEach((el) => { el.hidden = true; }); for (const id of ['vip-update-list', 'vip-video-list', 'challenge-list', 'lesson-list']) $(id).replaceChildren();
    $('home-report').hidden = true; $('home-report-body').replaceChildren();
    resetChat(); loadNotices();
    renderClaims([]);
  };

  $('auth-back').addEventListener('click', closeAuth);
  for (const id of ['signin-button', 'claim-signin-button']) $(id).addEventListener('click', () => openAuth());

  if (!client) {
    setMessage('Sign-in could not start. Refresh this page and check your connection.');
    $('broker-list').innerHTML = '<p class="empty">Brokers could not load. Check your connection and refresh.</p>';
    return;
  }

  window.dispatchEvent(new CustomEvent('taurus:client', { detail: client }));

  $('auth-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    $('auth-submit').disabled = true;
    setMessage('Signing in…');
    const { error } = await client.auth.signInWithPassword({ email: $('auth-email').value.trim(), password: $('auth-password').value });
    $('auth-submit').disabled = false;
    if (error) setMessage(error.message);
  });

  $('auth-signup').addEventListener('click', async () => {
    const email = $('auth-email').value.trim();
    const password = $('auth-password').value;
    if (!email || password.length < 8) { setMessage('Enter your email and a password with at least 8 characters.'); return; }
    $('auth-signup').disabled = true;
    setMessage('Creating account…');
    const { error } = await client.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + window.location.pathname } });
    $('auth-signup').disabled = false;
    setMessage(error ? error.message : 'Check your inbox and confirm your email, then return here to sign in.');
  });

  $('auth-reset').addEventListener('click', async () => {
    const email = $('auth-email').value.trim();
    if (!email) { setMessage('Enter your email first, then choose Reset password.'); return; }
    const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + window.location.pathname });
    setMessage(error ? error.message : 'If that account exists, a password reset email is on its way.');
  });

  $('recovery-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const { error } = await client.auth.updateUser({ password: $('new-password').value });
    if (error) { setMessage(error.message); return; }
    passwordRecovery = false;
    $('recovery-form').hidden = true;
    $('auth-form').hidden = false;
    setMessage('Password updated. Signing you in…');
    const { data } = await client.auth.getSession();
    await syncSession(data.session);
  });

  $('signout-button').addEventListener('click', async () => { await client.auth.signOut(); showGuest(); });

  async function loadProfile(user) {
    const { data, error } = await client.from('profiles').select('user_id,email,is_admin,vip_access,created_at').eq('user_id', user.id).single();
    if (error) throw error;
    profile = data;
    closeAuth();
    $('account-label').textContent = `${user.email || 'Signed in'}${data.is_admin ? ' · Admin' : data.vip_access ? ' · VIP' : ''}`; $('signin-button').hidden = true;
    const isVip = Boolean(data.is_admin || data.vip_access);
    $('vip-locked').hidden = isVip;
    $('vip-content').hidden = !isVip;
    $('vip-tab-admin').hidden = $('tab-admin').hidden = !data.is_admin;
    document.querySelectorAll('.admin-only').forEach((el) => { el.hidden = !data.is_admin; });
    $('vip-signal-form').hidden = !data.is_admin; $('vip-create-title').hidden = !data.is_admin;
    $('vip-invite').hidden = isVip;
    $('signout-button').hidden = false;
    window.dispatchEvent(new CustomEvent('taurus:member', { detail: { client, isVip, isAdmin: Boolean(data.is_admin), id: user.id } }));
    if (isVip) await loadPerformanceSettings();
    await Promise.all([loadSignals(), loadCommunity(), loadRooms(), loadNotices(), resetChat()]);
    if (data.is_admin && location.hash === '#admin') loadAdminUsers();
  }

  window.addEventListener('taurus:page', ({ detail }) => {
    if (detail === 'admin') loadAdminUsers();
    if (['vip-updates', 'videos', 'challenges'].includes(detail)) loadRooms();
    if (detail === 'support' && !chatOpen()) toggleChat(true);
  });
  $('support-open').addEventListener('click', () => toggleChat(true));

  async function loadSignals() {
    if (!profile || !(profile.is_admin || profile.vip_access)) return;
    signalsList.innerHTML = '<p class="empty">Loading shared signal posts…</p>';
    const { data, error } = await client.from('vip_signals').select('id,title,symbol,timeframe,notes,direction,entry_price,target_price,stop_loss,pip_size,usd_per_pip,outcome,created_at,vip_signal_files(id,object_path,file_name,content_type,size_bytes)').order('created_at', { ascending: false });
    if (error) { signalsList.innerHTML = `<p class="empty">Could not load signals: ${escapeHtml(error.message)}</p>`; return; }
    signals = data || [];
    await renderSignals();
  }

  const amountText = (value, digits = 2) => Number(value).toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  function calculateSignal(signal) {
    const entry = Number(signal.entry_price), pipSize = Number(signal.pip_size);
    if (!Number.isFinite(entry) || entry <= 0 || !Number.isFinite(pipSize) || pipSize <= 0 || signal.outcome === 'Pending') return null;
    const isBuy = signal.direction === 'Buy';
    let exit;
    if (signal.outcome === 'Win') exit = Number(signal.target_price);
    else if (signal.outcome === 'Loss') exit = Number(signal.stop_loss);
    else if (signal.outcome === 'Breakeven') exit = entry;
    else return null;
    if (!Number.isFinite(exit) || exit <= 0) return null;
    const pips = ((exit - entry) * (isBuy ? 1 : -1)) / pipSize;
    const hasUsdPerPip = signal.usd_per_pip !== null && signal.usd_per_pip !== undefined && String(signal.usd_per_pip).trim() !== '';
    const usdPerPip = hasUsdPerPip ? Number(signal.usd_per_pip) : NaN;
    return { pips, usd: Number.isFinite(usdPerPip) && usdPerPip >= 0 ? pips * usdPerPip : null };
  }

  let renderRun = 0;
  async function renderSignals() {
    const run = ++renderRun; // A newer render cancels this one, so cards are never listed twice.
    signalsList.replaceChildren();
    if (!signals.length) signalsList.innerHTML = '<p class="empty">No VIP signals have been posted yet.</p>';
    const reviewed = signals.filter((s) => s.outcome !== 'Pending');
    $('vip-total').textContent = String(signals.length).padStart(2, '0');
    $('vip-reviewed').textContent = String(reviewed.length).padStart(2, '0');
    $('vip-win-rate').textContent = reviewed.length ? `${Math.round(reviewed.filter((s) => s.outcome === 'Win').length / reviewed.length * 100)}%` : '—';
    const calculated = reviewed.map((s) => calculateSignal(s)).filter(Boolean);
    const totalPips = calculated.reduce((sum, result) => sum + result.pips, 0);
    const usdResults = calculated.filter((result) => result.usd !== null);
    const totalUsd = usdResults.reduce((sum, result) => sum + result.usd, 0);
    $('vip-start-balance').textContent = `${amountText(startingBalance)} USDT`;
    $('vip-total-pips').textContent = calculated.length ? amountText(totalPips, 1) : '—';
    $('vip-total-usd').textContent = usdResults.length ? `${totalUsd >= 0 ? '+' : ''}$${amountText(totalUsd)}` : '—';
    $('vip-current-balance').textContent = usdResults.length ? `${amountText(startingBalance + totalUsd)} USDT` : `${amountText(startingBalance)} USDT`;
    const wins = reviewed.filter((s) => s.outcome === 'Win').length, losses = reviewed.filter((s) => s.outcome === 'Loss').length, even = reviewed.length - wins - losses;
    $('home-report').hidden = !(profile?.is_admin || profile?.vip_access);
    $('home-report-body').innerHTML = `<div class="stats"><div><small>Win rate</small><strong>${reviewed.length ? `${Math.round(wins / reviewed.length * 100)}%` : '—'}</strong></div><div><small>Signals</small><strong>${signals.length}</strong></div><div><small>Closed</small><strong>${reviewed.length}</strong></div><div><small>Open</small><strong>${signals.length - reviewed.length}</strong></div></div>`
      + (reviewed.length ? `<div class="ratio"><i class="w" style="flex:${wins}"></i><i class="b" style="flex:${even}"></i><i class="l" style="flex:${losses}"></i></div><div class="ratio-key"><span>${wins} wins</span><span>${even} breakeven</span><span>${losses} losses</span></div>` : '<p class="empty">Results appear after the first signal closes.</p>')
      + `<ul class="rows">${reviewed.slice(0, 4).map((s) => { const c = calculateSignal(s); return `<li><span><b>${escapeHtml(s.symbol)}</b><small>${escapeHtml(s.direction || '')}</small></span><span class="end"><b class="${s.outcome === 'Win' ? 'up' : s.outcome === 'Loss' ? 'down' : ''}">${c ? `${c.pips >= 0 ? '+' : ''}${amountText(c.pips, 1)} pips` : escapeHtml(s.outcome)}</b><small>${escapeHtml(s.outcome)}</small></span></li>`; }).join('')}</ul>`;
    const performance = $('vip-performance-list');
    performance.innerHTML = signals.length ? '<table><thead><tr><th>Signal</th><th>Symbol / side</th><th>Entry · target · stop</th><th>Result</th><th>Net pips</th><th>Est. P/L USD</th></tr></thead><tbody>' + signals.map((s) => {
      const result = calculateSignal(s);
      const levels = [s.entry_price, s.target_price, s.stop_loss].map((v) => v == null ? '—' : escapeHtml(v)).join(' · ');
      const pipsText = result ? `${result.pips >= 0 ? '+' : ''}${amountText(result.pips, 1)}` : s.outcome === 'Pending' ? 'Open' : 'Add execution details';
      const usdText = result?.usd != null ? `${result.usd >= 0 ? '+' : ''}$${amountText(result.usd)}` : '—';
      return `<tr><td>${escapeHtml(s.title)}</td><td>${escapeHtml(s.symbol)} · ${escapeHtml(s.direction || 'Buy')}</td><td>${levels}</td><td>${escapeHtml(s.outcome)}</td><td>${pipsText}</td><td>${usdText}</td></tr>`;
    }).join('') + '</tbody></table>' : '<p class="empty">Signal results will appear here.</p>';
    for (const signal of signals) {
      const card = document.createElement('article'); card.className = 'upload-card';
      const title = document.createElement('h3'); title.textContent = signal.title;
      const result = calculateSignal(signal);
      const meta = document.createElement('p'); meta.className = 'upload-meta'; meta.textContent = [signal.symbol, signal.direction || 'Buy', signal.timeframe, signal.outcome, new Date(signal.created_at).toLocaleString()].filter(Boolean).join(' · ');
      const notes = document.createElement('p'); notes.className = 'muted'; notes.textContent = signal.notes || 'No notes added.';
      const levels = document.createElement('p'); levels.className = 'muted'; levels.textContent = `Entry ${signal.entry_price ?? '—'} · Target ${signal.target_price ?? '—'} · Stop ${signal.stop_loss ?? '—'}${result ? ` · ${result.pips >= 0 ? '+' : ''}${amountText(result.pips, 1)} pips${result.usd != null ? ` · ${result.usd >= 0 ? '+' : ''}$${amountText(result.usd)}` : ''}` : ''}`;
      card.append(title, meta, levels, notes);
      const fileWrap = document.createElement('div'); fileWrap.className = 'upload-files';
      for (const file of signal.vip_signal_files || []) {
        const { data, error } = await client.storage.from(BUCKET).createSignedUrl(file.object_path, 600);
        if (run !== renderRun) return;
        if (error || !data?.signedUrl) continue;
        const link = document.createElement('a'); link.className = 'upload-file'; link.href = data.signedUrl; link.target = '_blank'; link.rel = 'noopener'; link.textContent = `${file.file_name} · ${Math.max(1, Math.round(file.size_bytes / 1024))} KB`; fileWrap.append(link);
        if ((file.content_type || '').startsWith('image/')) { const img = document.createElement('img'); img.className = 'upload-preview'; img.src = data.signedUrl; img.alt = `Preview: ${file.file_name}`; card.append(img); }
      }
      if (fileWrap.childElementCount) card.append(fileWrap);
      if (profile?.is_admin) {
        const actions = document.createElement('div'); actions.className = 'upload-actions';
        const status = document.createElement('select'); status.className = 'vip-status'; status.setAttribute('aria-label', `Review status for ${signal.title}`);
        for (const [value, label] of [['Pending','Pending'],['Win','Win · target reached'],['Loss','Loss · stop reached'],['Breakeven','Breakeven']]) { const option = document.createElement('option'); option.value = value; option.textContent = label; option.selected = value === signal.outcome; status.append(option); }
        status.addEventListener('change', async () => { status.disabled = true; const { error } = await client.from('vip_signals').update({ outcome: status.value }).eq('id', signal.id); if (error) alert(`Could not update result: ${error.message}`); await loadSignals(); });
        const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'secondary'; remove.textContent = 'Remove post';
        remove.addEventListener('click', async () => { if (!confirm('Remove this signal and its attached files?')) return; const paths = (signal.vip_signal_files || []).map((f) => f.object_path); if (paths.length) { const { error: storageError } = await client.storage.from(BUCKET).remove(paths); if (storageError) { alert(`Could not remove attached files: ${storageError.message}`); return; } } const { error } = await client.from('vip_signals').delete().eq('id', signal.id); if (error) alert(`Could not remove signal: ${error.message}`); await loadSignals(); });
        actions.append(status, remove); card.append(actions);
      }
      if (run !== renderRun) return;
      signalsList.append(card);
    }
  }

  signalForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!profile?.is_admin) return;
    const chosen = [...fileInput.files];
    const allowed = new Set(['image/png','image/jpeg','image/gif','image/webp','application/pdf','text/plain','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document']);
    if (chosen.length > 5 || chosen.some((f) => f.size > 10 * 1024 * 1024 || !allowed.has(f.type))) { alert('Choose up to 5 PNG, JPG, GIF, WebP, PDF, TXT, DOC, or DOCX files (10 MB maximum each).'); return; }
    const button = signalForm.querySelector('button[type=submit]'); button.disabled = true; button.textContent = 'Uploading…';
    let signalId = null; const uploaded = [];
    try {
      const entry = Number($('vip-entry').value), target = Number($('vip-target').value), stop = Number($('vip-stop').value), pipSize = Number($('vip-pip-size').value), usdPerPip = Number($('vip-usd-per-pip').value);
      const direction = $('vip-direction').value;
      const targetDistance = (target - entry) * (direction === 'Buy' ? 1 : -1);
      const stopDistance = (stop - entry) * (direction === 'Buy' ? 1 : -1);
      if ([entry,target,stop,pipSize,usdPerPip].some((v) => !Number.isFinite(v) || v <= 0) || targetDistance <= 0 || stopDistance >= 0) throw new Error('Check the entry, target, stop, pip size, and USD per pip. Target must be beyond entry in the selected direction, and stop must be on the risk side.');
      const { data: created, error } = await client.from('vip_signals').insert({ title: $('vip-title').value.trim(), symbol: $('vip-symbol').value.trim().toUpperCase(), timeframe: $('vip-timeframe').value.trim(), direction, entry_price: entry, target_price: target, stop_loss: stop, pip_size: pipSize, usd_per_pip: usdPerPip, outcome: $('vip-outcome').value, notes: $('vip-notes').value.trim(), created_by: currentUser.id }).select('id').single();
      if (error) throw error;
      signalId = created.id;
      for (const file of chosen) {
        const path = `${currentUser.id}/${signalId}/${crypto.randomUUID()}-${file.name.replace(/[^\w. -]/g, '_')}`;
        const { error: uploadError } = await client.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
        if (uploadError) throw uploadError;
        uploaded.push({ signal_id: signalId, object_path: path, file_name: file.name, content_type: file.type, size_bytes: file.size });
      }
      if (uploaded.length) { const { error: filesError } = await client.from('vip_signal_files').insert(uploaded); if (filesError) throw filesError; }
      signalForm.reset(); await loadSignals();
    } catch (error) {
      if (uploaded.length) await client.storage.from(BUCKET).remove(uploaded.map((f) => f.object_path));
      if (signalId) await client.from('vip_signals').delete().eq('id', signalId);
      alert(`Signal could not be published: ${error.message}`);
    } finally { button.disabled = false; button.textContent = 'Publish signal for VIP members'; }
  });

  async function loadAdminUsers() {
    if (!profile?.is_admin) return;
    await Promise.all([loadPerformanceSettings(), loadCommunity()]);
    const host = $('admin-user-list'); host.innerHTML = '<p class="empty">Loading members…</p>';
    const { data, error } = await client.from('profiles').select('user_id,email,is_admin,vip_access,created_at').order('created_at', { ascending: true });
    if (error) { host.innerHTML = `<p class="empty">Could not load members: ${escapeHtml(error.message)}</p>`; return; }
    if (!data.length) { host.innerHTML = '<p class="empty">No registered accounts yet.</p>'; return; }
    const table = document.createElement('table'); table.innerHTML = '<thead><tr><th>Email</th><th>Role</th><th>VIP access</th></tr></thead>';
    const body = document.createElement('tbody');
    for (const member of data) {
      const row = document.createElement('tr'); const email = document.createElement('td'); email.textContent = member.email;
      const role = document.createElement('td'); role.textContent = member.is_admin ? 'Admin' : 'Member';
      const cell = document.createElement('td');
      if (member.is_admin) cell.textContent = 'Admin access';
      else { const label = document.createElement('label'); label.style.display = 'flex'; label.style.alignItems = 'center'; label.style.gap = '8px'; const toggle = document.createElement('input'); toggle.type = 'checkbox'; toggle.checked = member.vip_access; toggle.setAttribute('aria-label', `VIP access for ${member.email}`); toggle.addEventListener('change', async () => { toggle.disabled = true; const { error: updateError } = await client.from('profiles').update({ vip_access: toggle.checked }).eq('user_id', member.user_id); if (updateError) { toggle.checked = !toggle.checked; alert(`Could not update access: ${updateError.message}`); } toggle.disabled = false; }); label.append(toggle, document.createTextNode(member.vip_access ? 'Enabled' : 'Disabled')); cell.append(label); }
      row.append(email, role, cell); body.append(row);
    }
    table.append(body); host.replaceChildren(table);
  }

  async function loadPerformanceSettings() {
    const { data, error } = await client.from('vip_performance_settings').select('starting_balance_usdt').eq('id', true).single();
    const message = $('performance-settings-message');
    if (error) { if (message) message.textContent = `Performance settings are not available yet. Apply supabase/migrations/20261208_signal_performance.sql. (${error.message})`; return; }
    startingBalance = Number(data.starting_balance_usdt);
    $('vip-start-balance').textContent = `${amountText(startingBalance)} USDT`;
    $('vip-current-balance').textContent = `${amountText(startingBalance)} USDT`;
    if (profile?.is_admin && $('starting-balance-usdt')) $('starting-balance-usdt').value = String(startingBalance);
  }

  $('performance-settings-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!profile?.is_admin) return;
    const value = Number($('starting-balance-usdt').value);
    const message = $('performance-settings-message');
    if (!Number.isFinite(value) || value < 0) { message.textContent = 'Enter a balance of zero or more.'; return; }
    const { error } = await client.from('vip_performance_settings').update({ starting_balance_usdt: value }).eq('id', true);
    if (error) { message.textContent = `Could not save: ${error.message}`; return; }
    startingBalance = value;
    await renderSignals();
    message.textContent = 'Starting balance saved.';
  });

  let syncing = null;
  async function syncSession(session) {
    if (!session?.user) { showGuest(); return; }
    if (profile && currentUser?.id === session.user.id) return; // Token refreshes do not need a reload.
    if (syncing === session.user.id) return;
    syncing = session.user.id;
    currentUser = session.user;
    try { await loadProfile(currentUser); }
    catch (error) { showGuest(); openAuth(`Could not load your access profile: ${error.message}. Ask the site admin to check the Supabase setup.`); }
    finally { syncing = null; }
  }

  // ---- Brokers, VIP requests, referral lists and public updates (supabase/migrations/20270101_referral_vip.sql) ----
  let brokers = [];
  const say = (id, text) => { $(id).textContent = text; };
  const friendly = (error) => error.code === '23505' ? 'That entry already exists.' : error.message;
  const safeUrl = (value) => { try { const u = new URL(value); return u.protocol === 'https:' ? u.href : ''; } catch { return ''; } };
  const node = (tag, text, className) => { const el = document.createElement(tag); if (text) el.textContent = text; if (className) el.className = className; return el; };

  async function loadPublic() {
    const [brokerResult, postResult] = await Promise.all([
      client.from('brokers').select('id,name,referral_url,partner_code,is_active').order('id'),
      client.from('announcements').select('id,title,body,created_at').order('id', { ascending: false }).limit(20)
    ]);
    $('community-setup').hidden = !brokerResult.error;
    if (brokerResult.error) say('community-setup', `Referral features are not set up yet. Run supabase/migrations/20270101_referral_vip.sql in the Supabase SQL editor. (${brokerResult.error.message})`);
    brokers = brokerResult.data || [];
    renderBrokers();
    renderPosts(postResult.data || []);
  }

  function renderBrokers() {
    const open = brokers.filter((b) => b.is_active);
    const host = $('broker-list'); host.replaceChildren();
    if (!open.length) host.append(node('p', 'Broker links are being added. Please check back soon.', 'empty'));
    for (const b of open) {
      const row = node('div', '', 'broker'), info = node('div');
      info.append(node('h3', b.name));
      const url = safeUrl(b.referral_url);
      if (b.partner_code) info.append(node('p', `Partner code: ${b.partner_code}`, 'muted'));
      if (!url && !b.partner_code) info.append(node('p', 'The referral link has not been added yet.', 'muted'));
      row.append(info);
      if (url) { const a = node('a', `Open ${b.name} account`, 'primary'); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer sponsored'; row.append(a); }
      host.append(row);
    }
    for (const [id, list] of [['claim-broker', open], ['referral-broker', brokers]]) {
      const kept = $(id).value; $(id).replaceChildren(...list.map((b) => new Option(b.name, b.id))); if (list.some((b) => String(b.id) === kept)) $(id).value = kept;
    }
  }

  function renderPosts(posts) {
    for (const panel of document.querySelectorAll('[data-posts]')) {
      const shown = posts.slice(0, Number(panel.dataset.posts)); panel.hidden = !shown.length;
      panel.querySelector('.posts').replaceChildren(...shown.map((p) => { const el = node('article', '', 'post'); el.append(node('h3', p.title), node('span', new Date(p.created_at).toLocaleString(), 'muted')); if (p.body) el.append(node('p', p.body)); return el; }));
    }
    $('post-admin').replaceChildren(...posts.map((p) => {
      const row = node('div', '', 'broker'), remove = node('button', 'Delete', 'secondary'); remove.type = 'button';
      remove.addEventListener('click', async () => { if (!confirm(`Delete “${p.title}”?`)) return; const { error } = await client.from('announcements').delete().eq('id', p.id); if (error) alert(error.message); await loadPublic(); });
      row.append(node('span', p.title), remove); return row;
    }));
  }

  function renderClaims(claims) {
    const member = Boolean(profile && !profile.is_admin);
    $('claim-signin').hidden = Boolean(profile); $('claim-form').hidden = !member;
    say('claim-status', profile?.vip_access ? 'VIP is active on your account.' : '');
    const host = $('claim-list'); host.replaceChildren();
    if (!claims.length) return;
    const names = Object.fromEntries(brokers.map((b) => [b.id, b.name]));
    host.innerHTML = '<table><thead><tr><th>Broker</th><th>Account</th><th>Status</th><th>Note</th></tr></thead><tbody>' + claims.map((c) => `<tr><td>${escapeHtml(names[c.broker_id] || '')}</td><td>${escapeHtml(c.account_number)}</td><td>${escapeHtml(c.status)}</td><td>${escapeHtml(c.admin_note)}</td></tr>`).join('') + '</tbody></table>';
  }

  async function loadCommunity() {
    if (!profile) return;
    await publicReady;
    if (!profile) return;
    if (profile.is_admin) { renderClaims([]); renderBrokerAdmin(); await loadRequests(); return; }
    const { data } = await client.from('vip_requests').select('broker_id,account_number,status,admin_note').eq('user_id', currentUser.id).order('id', { ascending: false });
    renderClaims(data || []);
  }

  $('claim-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = event.target.querySelector('button'); button.disabled = true;
    const { error } = await client.from('vip_requests').insert({ broker_id: Number($('claim-broker').value), account_number: $('claim-account').value.trim() });
    button.disabled = false;
    if (error) { say('claim-message', error.code === '23505' ? 'That account number has already been sent. Contact Taurus if it is yours.' : error.message); return; }
    $('claim-account').value = ''; say('claim-message', 'Sent. VIP opens on your account as soon as it is confirmed.');
    await loadCommunity();
  });

  async function decide(id, approve, note) {
    const { error } = await client.rpc('decide_vip_request', { p_id: id, p_approve: approve, p_note: note });
    if (error) alert(`Could not save: ${error.message}`);
    return !error;
  }

  async function loadRequests() {
    const host = $('request-list');
    const { data, error } = await client.rpc('pending_vip_requests');
    if (!profile?.is_admin) return;
    if (error) { host.replaceChildren(node('p', `Could not load requests: ${error.message}`, 'empty')); return; }
    host.replaceChildren();
    if (!data.length) { host.append(node('p', 'No requests are waiting.', 'empty')); return; }
    const matched = data.filter((r) => r.matched);
    if (matched.length) {
      const all = node('button', `Approve all ${matched.length} found in the referral list`, 'primary'); all.type = 'button';
      all.addEventListener('click', async () => { all.disabled = true; for (const r of matched) if (!await decide(r.id, true, '')) break; await loadAdminUsers(); });
      host.append(all);
    }
    for (const r of data) {
      const card = node('div', '', 'request');
      card.append(node('strong', r.email), node('p', `${r.broker} · ${r.account_number} · sent ${new Date(r.created_at).toLocaleString()}`, 'muted'),
        node('p', r.matched ? 'Found in your referral list' : 'Not in the saved list. Check it in your partner area.', r.matched ? 'match' : 'muted'));
      const note = node('input'); note.placeholder = 'Note to member (optional)'; note.maxLength = 200; note.setAttribute('aria-label', `Note to ${r.email}`);
      const actions = node('div', '', 'upload-actions');
      for (const [label, approve, style] of [['Approve', true, 'primary'], ['Reject', false, 'secondary']]) {
        const b = node('button', label, style); b.type = 'button';
        b.addEventListener('click', async () => { b.disabled = true; await decide(r.id, approve, note.value.trim()); await loadAdminUsers(); }); actions.append(b);
      }
      card.append(note, actions); host.append(card);
    }
  }

  function renderBrokerAdmin() {
    $('broker-admin').replaceChildren(...[...brokers, { id: null, name: '', referral_url: '', partner_code: '', is_active: true }].map((b) => {
      const form = node('form', '', 'request'), grid = node('div', '', 'form-grid');
      const field = (label, value, attrs) => { const l = node('label', label, 'field'), i = node('input'); Object.assign(i, attrs); i.value = value || ''; l.append(i); grid.append(l); return i; };
      const name = field(b.id ? 'Broker' : 'Add another broker', b.name, { required: true, maxLength: 40 });
      const url = field('Your referral link', b.referral_url, { type: 'url', placeholder: 'https://', pattern: 'https://.+', maxLength: 500 });
      const code = field('Partner code (optional)', b.partner_code, { maxLength: 60 });
      const label = node('label', '', 'field'), active = node('input'); active.type = 'checkbox'; active.checked = b.is_active; label.append(document.createTextNode('Show to visitors'), active); grid.append(label);
      const save = node('button', 'Save broker', 'primary'), message = node('p', '', 'file-hint'); save.type = 'submit'; save.style.marginTop = '12px'; message.setAttribute('aria-live', 'polite');
      form.append(grid, save, message);
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const row = { name: name.value.trim(), referral_url: url.value.trim(), partner_code: code.value.trim(), is_active: active.checked };
        const { error } = b.id ? await client.from('brokers').update(row).eq('id', b.id) : await client.from('brokers').insert(row);
        if (error) { message.textContent = friendly(error); return; }
        message.textContent = 'Saved.'; await loadPublic(); if (!b.id) renderBrokerAdmin();
      });
      return form;
    }));
  }

  $('post-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const { error } = await client.from('announcements').insert({ title: $('post-title').value.trim(), body: $('post-body').value.trim() });
    if (error) { alert(`Could not publish: ${error.message}`); return; }
    event.target.reset(); await loadPublic();
  });

  let csvRows = [];
  const fillFromColumn = () => { const i = Number($('referral-column').value); $('referral-numbers').value = csvRows.slice(1).map((r) => (r[i] || '').trim().replace(/\.0$/, '')).filter(Boolean).join('\n'); };
  $('referral-column').addEventListener('change', fillFromColumn);
  $('referral-file').addEventListener('change', async (event) => {
    const file = event.target.files[0]; if (!file) return;
    const text = (await file.text()).replace(/^\uFEFF/, '');
    const first = text.split(/\r?\n/)[0]; const sep = [',', ';', '\t'].sort((a, b) => first.split(b).length - first.split(a).length)[0];
    csvRows = text.split(/\r?\n/).filter((l) => l.trim()).map((l) => { const out = ['']; let quoted = false; for (const c of l) { if (c === '"') quoted = !quoted; else if (c === sep && !quoted) out.push(''); else out[out.length - 1] += c; } return out; });
    if (!csvRows.length) return;
    $('referral-column').replaceChildren(...csvRows[0].map((h, i) => new Option(h.trim() || `Column ${i + 1}`, i)));
    const guess = csvRows[0].findIndex((h) => /account|login|trader/i.test(h)); if (guess >= 0) $('referral-column').value = guess;
    $('referral-column-field').hidden = false; fillFromColumn();
  });
  $('referral-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const broker_id = Number($('referral-broker').value);
    const numbers = [...new Set($('referral-numbers').value.split(/[\s,;]+/).filter((n) => /^\d{4,15}$/.test(n)))];
    if (!numbers.length) { say('referral-message', 'No account numbers were found. They should be 4 to 15 digits.'); return; }
    for (let i = 0; i < numbers.length; i += 500) {
      const { error } = await client.from('referral_accounts').upsert(numbers.slice(i, i + 500).map((account_number) => ({ broker_id, account_number })), { onConflict: 'broker_id,account_number', ignoreDuplicates: true });
      if (error) { say('referral-message', `Could not save: ${error.message}`); return; }
    }
    event.target.reset(); csvRows = []; $('referral-column-field').hidden = true;
    say('referral-message', `${numbers.length} account numbers saved.`); await loadRequests();
  });

  // ---- The bell: public updates, and VIP announcements for members who can read them ----
  let noticeRun = 0;
  async function loadNotices() {
    const run = ++noticeRun, vip = profile && (profile.is_admin || profile.vip_access);
    const [open, members] = await Promise.all([client.from('announcements').select('id,title,body,created_at').order('id', { ascending: false }).limit(15), vip ? client.from('vip_posts').select('id,title,body,created_at').eq('kind', 'announcement').order('id', { ascending: false }).limit(15) : { data: [] }]);
    if (run !== noticeRun) return;
    const all = [...(open.data || []).map((n) => ({ ...n, page: 'news', who: 'For everyone' })), ...(members.data || []).map((n) => ({ ...n, page: 'vip-updates', who: 'VIP members' }))].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)).slice(0, 15);
    let seen = 0; try { seen = Number(localStorage.getItem('taurus-notices-seen')) || 0; } catch { /* count everything */ }
    const fresh = all.filter((n) => Date.parse(n.created_at) > seen).length;
    $('bell-badge').hidden = !fresh; $('bell-badge').textContent = fresh; $('bell').dataset.newest = all.length ? Date.parse(all[0].created_at) : '';
    $('bell-list').replaceChildren(...(all.length ? all.map((n) => { const b = node('button', '', Date.parse(n.created_at) > seen ? 'new' : ''); b.type = 'button'; b.append(node('b', n.title, 'note-title')); if (n.body) b.append(node('span', n.body.slice(0, 110), 'note-title')); b.append(node('small', n.who), node('small', new Date(n.created_at).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))); b.addEventListener('click', () => { toggleBell(false); document.getElementById(`tab-${n.page}`).click(); }); return b; }) : [node('p', 'Nothing new right now.', 'empty')]));
  }
  function toggleBell(open) {
    $('bell').hidden = !open; $('bell-button').setAttribute('aria-expanded', String(open));
    if (open && $('bell').dataset.newest) { try { localStorage.setItem('taurus-notices-seen', $('bell').dataset.newest); } catch { /* it will show as new again */ } $('bell-badge').hidden = true; }
  }
  $('bell-button').addEventListener('click', () => toggleBell($('bell').hidden));
  document.addEventListener('click', (e) => { if (!$('bell').hidden && !e.target.closest('#bell,#bell-button')) toggleBell(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleBell(false); });
  setInterval(() => { if (!document.hidden && $('bell').hidden) loadNotices(); }, 120000);

  // ---- VIP rooms: announcements, learning videos and challenges ----
  const youtubeId = (value) => { try { const u = new URL(value), host = u.hostname.replace(/^(www|m)\./, ''); const id = host === 'youtu.be' ? u.pathname.slice(1) : host === 'youtube.com' ? u.searchParams.get('v') || u.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1] : ''; return /^[\w-]{11}$/.test(id || '') ? id : ''; } catch { return ''; } };
  const money = (v) => `$${Number(v).toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  const press = (label, style, action) => { const b = node('button', label, style); b.type = 'button'; b.addEventListener('click', action); return b; };
  const outLink = (label, url) => { const a = node('a', label, 'secondary'); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; };
  const removeRow = (table, id, what) => press('Delete', 'secondary', async () => { if (!confirm(`Delete ${what}?`)) return; const { error } = await client.from(table).delete().eq('id', id); if (error) alert(error.message); await loadRooms(); });

  // The Taurus course on YouTube, in learning order. A lesson with `from` opens by itself when YouTube publishes it.
  const LESSONS = [
    { title: 'Price action for beginners', about: 'Candles, market structure and managing risk, in 8 parts.', en: 'rJuXCL5LmDo', ur: 'efGOfNgy-K0' },
    { title: 'Liquidity and stop hunts', about: 'Why price hits your stop loss and then turns, and how to plan for it.', en: 'rQYL6zUpLJo', ur: '2sqZIj6R9Fw' },
    { title: 'Order blocks', about: 'What an order block is, how to mark it and when it fails.', en: 'k4bLEzZBC18', ur: 'dyzx7SkJ-Xc', from: '2027-01-02T05:02:00Z' },
    { title: 'Fair value gap (FVG)', about: 'How to mark the gap, and whether price always respects it.', en: 'iX8wMEzxg7s', ur: 'YG0LiLQYtns', from: '2027-01-03T05:02:00Z' },
    { title: 'Fibonacci retracement', about: 'Every level from 23.6 to 78.6, the golden zone and extensions.', en: '8qbAIEwIqJc', ur: 'jL6SDyyt5wY', from: '2027-01-04T05:02:00Z' }
  ];
  const player = (id, title) => { const f = node('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${id}?rel=0`; f.title = title; f.loading = 'lazy'; f.allow = 'encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; return f; };
  function drawLessons() {
    const host = $('lesson-list'), open = LESSONS.filter((l) => !l.from || Date.parse(l.from) <= Date.now()).length;
    if (host.dataset.open === String(open) && host.childElementCount) return; // Do not interrupt a video that is playing.
    host.dataset.open = open;
    host.replaceChildren(...LESSONS.map((l) => {
      const card = node('article', '', 'video'), stage = node('div');
      if (l.from && Date.parse(l.from) > Date.now()) { const soon = node('div', '', 'soon'); soon.append(node('b', 'Coming soon'), node('span', new Date(l.from).toLocaleString(document.documentElement.lang === 'ur' ? 'ur-PK-u-nu-latn' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }))); stage.append(soon); card.append(stage, node('h3', l.title), node('p', l.about, 'muted')); return card; }
      const langs = node('div', '', 'lesson-langs'), play = (lang) => { stage.replaceChildren(player(l[lang], l.title)); for (const b of langs.children) b.setAttribute('aria-pressed', String(b.dataset.lang === lang)); };
      for (const [lang, label] of [['ur', 'اردو'], ['en', 'English']]) { const b = press(label, '', () => play(lang)); b.dataset.lang = lang; langs.append(b); }
      play(document.documentElement.lang === 'ur' ? 'ur' : 'en'); card.append(stage, node('h3', l.title), node('p', l.about, 'muted'), langs); return card;
    }));
  }

  async function loadRooms() {
    if (!profile || !(profile.is_admin || profile.vip_access)) return;
    drawLessons();
    const [posts, challenges, updates] = await Promise.all([
      client.from('vip_posts').select('*').order('id', { ascending: false }).limit(100),
      client.from('challenges').select('*').order('id', { ascending: false }).limit(30),
      client.from('challenge_updates').select('*').order('id', { ascending: false }).limit(900)
    ]);
    if (!profile) return;
    const problem = posts.error || challenges.error || updates.error;
    if (problem) { for (const id of ['vip-update-list', 'vip-video-list', 'challenge-list']) $(id).replaceChildren(node('p', chatProblem(problem), 'empty')); return; }
    const notes = posts.data.filter((p) => p.kind === 'announcement'), videos = posts.data.filter((p) => p.kind === 'video');
    $('vip-update-list').replaceChildren(...(notes.length ? notes.map((p) => {
      const card = node('article', '', 'notice-card'), row = node('div', '', 'row'), url = safeUrl(p.url); card.append(node('h3', p.title), node('small', new Date(p.created_at).toLocaleString(), 'muted'));
      if (p.body) card.append(node('p', p.body)); if (url) row.append(outLink(/zoom\.us/.test(new URL(url).hostname) ? 'Join on Zoom' : 'Open link', url)); if (profile.is_admin) row.append(removeRow('vip_posts', p.id, `“${p.title}”`)); card.append(row); return card;
    }) : [node('p', 'No announcements yet.', 'empty')]));
    $('vip-video-list').replaceChildren(...(videos.length ? videos.map((p) => {
      const card = node('article', '', 'video'), id = youtubeId(p.url);
      if (id) card.append(player(id, p.title));
      card.append(node('h3', p.title)); if (p.body) card.append(node('p', p.body, 'muted')); if (!id && safeUrl(p.url)) card.append(outLink('Watch', safeUrl(p.url))); if (profile.is_admin) card.append(removeRow('vip_posts', p.id, `“${p.title}”`)); return card;
    }) : []));
    $('challenge-list').replaceChildren(...(challenges.data.length ? challenges.data.map((c) => {
      const log = updates.data.filter((u) => u.challenge_id === c.id), start = Number(c.start_balance), goal = Number(c.target_balance), balance = log.length ? Number(log[0].balance) : start;
      const done = Math.max(0, Math.min(100, (balance - start) / (goal - start) * 100)), down = balance < start, change = (balance - start) / start * 100;
      const card = node('article', '', 'challenge'), bar = node('div', '', `goal${down ? ' loss' : ''}`), fill = node('i'), ends = node('div', '', 'ends');
      fill.style.width = `${down ? Math.min(100, -change) : done}%`; bar.append(fill); bar.setAttribute('role', 'img'); bar.setAttribute('aria-label', down ? `${Math.abs(change).toFixed(1)}% below the start` : `${done.toFixed(0)}% of the way to the target`);
      ends.append(node('span', `Start ${money(start)}`), node('span', `Target ${money(goal)}`));
      card.append(node('h3', c.title), node('p', money(balance), 'big'), node('span', `${change >= 0 ? '+' : ''}${change.toFixed(1)}% since the start, ${down ? 'below the starting balance' : `${done.toFixed(0)}% of the way`}${c.status === 'Active' ? '' : `. ${c.status}`}`, down ? 'down' : 'up'), bar, ends);
      if (c.notes) { const p = node('p', c.notes, 'muted'); p.style.whiteSpace = 'pre-wrap'; card.append(p); }
      if (log.length) { const list = node('ul', '', 'rows'); for (const u of log.slice(0, 6)) { const li = node('li'), info = node('span'); info.append(node('b', money(u.balance)), node('small', u.note || 'Balance updated')); li.append(info, node('small', new Date(u.created_at).toLocaleDateString(), 'end')); list.append(li); } card.append(list); }
      const row = node('div', '', 'row'), url = safeUrl(c.track_url); if (url) row.append(outLink('Live account record', url));
      if (profile.is_admin) {
        const form = node('form', '', 'row'), amount = node('input'), note = node('input'), save = node('button', 'Add balance', 'primary'); Object.assign(amount, { type: 'number', min: '0', step: '0.01', required: true, placeholder: 'New balance' }); amount.setAttribute('aria-label', `New balance for ${c.title}`); note.placeholder = 'Note (optional)'; note.maxLength = 300; note.setAttribute('aria-label', 'Note'); save.type = 'submit'; form.append(amount, note, save);
        form.addEventListener('submit', async (e) => { e.preventDefault(); save.disabled = true; const { error } = await client.from('challenge_updates').insert({ challenge_id: c.id, balance: Number(amount.value), note: note.value.trim() }); if (error) { alert(error.message); save.disabled = false; return; } await loadRooms(); });
        const status = node('select'); status.setAttribute('aria-label', `Status of ${c.title}`); status.append(...['Active', 'Completed', 'Stopped'].map((v) => new Option(v, v, false, v === c.status))); status.addEventListener('change', async () => { const { error } = await client.from('challenges').update({ status: status.value }).eq('id', c.id); if (error) alert(error.message); await loadRooms(); });
        card.append(form); row.append(status, removeRow('challenges', c.id, `“${c.title}” and its history`));
      }
      card.append(row); return card;
    }) : [node('p', 'No challenge is running yet.', 'empty')]));
  }
  function roomForm(id, table, build) {
    $(id).addEventListener('submit', async (event) => {
      event.preventDefault(); const form = event.target, values = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()])), button = form.querySelector('button'), message = form.querySelector('[role=status]');
      const row = build(values); if (typeof row === 'string') { message.textContent = row; return; }
      button.disabled = true; const { error } = await client.from(table).insert(row); button.disabled = false;
      if (error) { message.textContent = chatProblem(error); return; } form.reset(); message.textContent = 'Published.'; await loadRooms();
    });
  }
  roomForm('vip-update-form', 'vip_posts', (v) => ({ kind: 'announcement', ...v }));
  roomForm('vip-video-form', 'vip_posts', (v) => youtubeId(v.url) ? { kind: 'video', ...v } : 'That is not a YouTube video link.');
  roomForm('challenge-form', 'challenges', (v) => Number(v.target_balance) > Number(v.start_balance) ? { ...v, start_balance: Number(v.start_balance), target_balance: Number(v.target_balance) } : 'The target must be higher than the starting balance.');

  // ---- Messages: each member has one private conversation with the admins (supabase/migrations/20270103_vip_rooms.sql) ----
  // The AI assistant answers first once it is switched on (README: Support assistant). Ready answers work without it.
  const ASSISTANT_READY = false;
  let assistant = ASSISTANT_READY; try { if (localStorage.getItem('taurus-assistant-test') === '1') assistant = true; } catch { /* not testing */ }
  const READY_ANSWERS = [
    ['How do I get VIP?', 'Open a trading account with a listed broker through the Taurus link, create an account here, then send your trading account number on the Join VIP page. The team checks it and unlocks VIP.'],
    ['Do I have to pay for VIP?', 'Taurus asks for no VIP fee. VIP comes with a trading account opened through our link, and Taurus may earn a commission from the broker.'],
    ['When will my VIP be approved?', 'The team checks each account number by hand, so there is no fixed time. Your status shows on the Join VIP page.'],
    ['Is profit certain with signals?', 'No. Signals can lose, and trading with leverage can lose your whole deposit. Every recorded result, wins and losses, is in the signal report.'],
    ['How do I install the app?', 'Open "Get the app" in the menu, download the file, open it and press Install. It needs Android 7.0 or newer. Only install it from this site.'],
    ['I forgot my password', 'Press Sign in, type your email and press Reset password. We send you a link. Check your spam folder too.']
  ];
  const FIXED = ['I want to talk to the TTW Team.', 'The TTW Team has your conversation now. They will reply here.']; // saved in English, shown in the reader's language
  let thread = null, chatRun = 0, guestTalk = [], waiting = false;
  const bubble = (text, kind = '', label = '') => { const el = node('div', text, `bubble${kind}`); el.dir = / auto/.test(kind) ? document.documentElement.dir || 'ltr' : (text.match(/[\u0600-\u06FF]/g) ?? []).length * 2 > (text.match(/[A-Za-z\u0900-\u097F]/g) ?? []).length ? 'rtl' : 'ltr'; if (label) el.append(node('small', label)); return el; };
  function readyQuestions() {
    const box = node('div', '', 'chat-asks'); box.append(node('p', 'Quick answers', 'muted'));
    for (const [q, a] of READY_ANSWERS) { const b = node('button', q); b.type = 'button'; b.addEventListener('click', () => { const mine = bubble(q, ' mine auto'); $('chat-body').append(mine, bubble(a, ' auto', 'Automatic answer')); mine.scrollIntoView({ block: 'start' }); }); box.append(b); }
    return box;
  }
  async function askAssistant(body) {
    const { data } = await client.auth.getSession(), token = data?.session?.access_token;
    const r = await fetch(`${SUPABASE_URL}/functions/v1/support-assistant`, { method: 'POST', signal: AbortSignal.timeout(50000), headers: { apikey: SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: JSON.stringify(body) });
    return r.json();
  }
  const showTyping = () => { const t = bubble('Writing an answer…', ' typing auto'); $('chat-body').append(t); $('chat-body').scrollTop = $('chat-body').scrollHeight; return t; };
  async function guestAsk(text) {
    const talk = guestTalk; talk.push({ me: true, text }); $('chat-text').value = ''; $('chat-body').append(bubble(text, ' mine')); const typing = showTyping(); waiting = true;
    let out = {}; try { out = await askAssistant({ history: talk.slice(-8) }); } catch { /* handled below */ }
    waiting = false; typing.remove(); if (talk !== guestTalk || profile) return;
    if (out.answer) { talk.push({ me: false, text: out.answer }); $('chat-body').append(bubble(out.answer, '', 'AI assistant')); } else { talk.pop(); $('chat-text').value = text; $('chat-body').append(node('p', out.error === 'limit' ? 'That is all the AI can answer for now. Use the quick answers, or sign in to message the TTW Team.' : 'The AI did not answer. Try again, or sign in to message the TTW Team.', 'muted')); }
    $('chat-body').scrollTop = $('chat-body').scrollHeight;
  }
  $('chat-team').addEventListener('click', async () => {
    const b = $('chat-team'); b.disabled = true; const { error } = await client.rpc('ttw_ask_team', { p_body: FIXED[0] }); b.disabled = false;
    say('chat-note', error ? chatProblem(error) : ''); if (!error) { await refreshChat(); $('chat-body').scrollTop = $('chat-body').scrollHeight; }
  });
  if (assistant) $('support-note').textContent = 'Ask about VIP, your account or the app. An AI assistant answers first, and the TTW Team takes over when it cannot help.';
  const chatOpen = () => !$('chat').hidden;
  const badge = (n) => { $('chat-badge').hidden = !n; $('chat-badge').textContent = n > 99 ? '99+' : n; $('chat-button').setAttribute('aria-label', n ? `Messages, ${n} unread` : 'Messages'); };
  const chatProblem = (error) => /find the (table|function)|does not exist/i.test(error.message) ? (profile?.is_admin ? 'This part is not set up yet. Run supabase/migrations/20270103_vip_rooms.sql in the Supabase SQL editor.' : 'This part is not available yet.') : error.message;

  async function refreshChat() {
    const run = ++chatRun, body = $('chat-body');
    const stale = () => run !== chatRun;
    if (!profile) {
      badge(0); if (!chatOpen()) return;
      const go = node('button', 'Sign in or create an account', 'primary'); go.type = 'button'; go.addEventListener('click', () => { toggleChat(false); openAuth(); });
      $('chat-form').hidden = $('chat-ai').hidden = !assistant; $('chat-team').hidden = true; $('chat-back').hidden = true; say('chat-title', 'TTW Team'); if (waiting) return;
      body.replaceChildren(readyQuestions(), node('p', 'Sign in to message the TTW Team. Only you and the team can read it.', 'muted'), go, ...guestTalk.map((m) => m.me ? bubble(m.text, ' mine') : bubble(m.text, '', 'AI assistant'))); return;
    }
    const me = profile.is_admin ? thread?.id : currentUser.id;
    $('chat-ai').hidden = $('chat-team').hidden = !assistant || profile.is_admin;
    if (profile.is_admin) {
      const { data, error } = await client.rpc('support_threads'); if (stale()) return;
      if (error) { badge(0); if (chatOpen()) { $('chat-form').hidden = true; body.replaceChildren(node('p', chatProblem(error), 'muted')); } return; }
      badge(data.reduce((n, t) => n + Number(t.unread), 0));
      if (!chatOpen()) return;
      if (!thread) {
        $('chat-form').hidden = true; $('chat-back').hidden = true; say('chat-title', 'Member messages');
        body.replaceChildren(...(data.length ? data.sort((a, b) => b.last_at.localeCompare(a.last_at)).map((t) => {
          const b = node('button', '', 'thread'), info = node('span'); b.type = 'button'; info.append(node('b', t.email), node('small', t.last_body)); b.append(info); if (Number(t.unread)) b.append(node('i', String(t.unread)));
          b.addEventListener('click', () => { thread = { id: t.member_id, email: t.email }; body.replaceChildren(); refreshChat(); }); return b;
        }) : [node('p', 'No member has sent a message yet.', 'muted')]));
        return;
      }
    }
    const { data, error } = await client.from('support_messages').select('*').eq('member_id', me).order('id', { ascending: false }).limit(200); if (stale()) return;
    if (error) { badge(0); if (chatOpen()) { $('chat-form').hidden = true; body.replaceChildren(node('p', chatProblem(error), 'muted')); } return; }
    const unread = data.filter((m) => m.from_admin !== profile.is_admin && !m.read_at).length;
    if (!profile.is_admin) badge(chatOpen() ? 0 : unread);
    if (!chatOpen()) return;
    say('chat-title', profile.is_admin ? thread.email : 'TTW Team'); $('chat-back').hidden = !profile.is_admin; $('chat-form').hidden = false;
    const last = String(data[0]?.id ?? 'none'), atEnd = body.scrollHeight - body.scrollTop - body.clientHeight < 60;
    if (body.dataset.last !== `${me}:${last}` || !body.childElementCount) {
      body.dataset.last = `${me}:${last}`;
      body.replaceChildren(...(data.length ? [...data].reverse().map((m) => { const el = bubble(m.body, `${m.from_admin === profile.is_admin ? ' mine' : ''}${FIXED.includes(m.body) ? ' auto' : ''}`); const small = node('small', new Date(m.created_at).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })); if (m.ai) { small.prepend(node('b', 'AI assistant'), ' '); } el.append(small); return el; }) : [node('p', 'Ask about VIP, your account or a signal. Never send a trading password.', 'muted'), ...(profile.is_admin ? [] : [readyQuestions()])]));
      if (atEnd || unread) body.scrollTop = body.scrollHeight;
    }
    if (unread) { await client.rpc('mark_messages_read', { p_member: me }); if (profile?.is_admin && !stale()) refreshChat(); }
  }
  function toggleChat(open) { $('chat').hidden = !open; $('chat-button').setAttribute('aria-expanded', String(open)); say('chat-note', ''); delete $('chat-body').dataset.last; if (open) refreshChat().then(() => { if (!$('chat-form').hidden) $('chat-text').focus(); }); else $('chat-button').focus(); }
  function resetChat() { thread = null; guestTalk = []; $('chat-body').replaceChildren(); delete $('chat-body').dataset.last; $('chat-text').value = ''; return refreshChat(); }
  $('chat-button').addEventListener('click', () => toggleChat(!chatOpen()));
  $('chat-close').addEventListener('click', () => toggleChat(false));
  $('chat-back').addEventListener('click', () => { thread = null; $('chat-body').replaceChildren(); say('chat-note', ''); refreshChat(); });
  $('chat').addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleChat(false); });
  $('chat-text').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(hover:hover)').matches) { e.preventDefault(); $('chat-form').requestSubmit(); } });
  $('chat-form').addEventListener('submit', async (event) => {
    event.preventDefault(); const body = $('chat-text').value.trim(), button = event.target.querySelector('button'); if (!body || waiting) return;
    if (!profile) { if (assistant && !currentUser) { button.disabled = true; await guestAsk(body.slice(0, 600)); button.disabled = false; } return; }
    button.disabled = true;
    const { error } = await client.from('support_messages').insert({ member_id: profile.is_admin ? thread.id : currentUser.id, from_admin: profile.is_admin, body });
    button.disabled = false; say('chat-note', error ? chatProblem(error) : ''); if (error) return;
    $('chat-text').value = ''; $('chat-body').scrollTop = $('chat-body').scrollHeight; await refreshChat();
    if (!assistant || profile?.is_admin) return;
    const me = currentUser?.id, typing = showTyping(); let out = {}; try { out = await askAssistant({}); } catch { /* the message waits for the team */ }
    typing.remove(); if (me !== currentUser?.id) return; await refreshChat();
    if (!out.answer && chatOpen()) { $('chat-body').append(node('p', 'The TTW Team has your message and will reply here.', 'muted')); } $('chat-body').scrollTop = $('chat-body').scrollHeight;
  });
  setInterval(() => { if (profile && !document.hidden) refreshChat(); }, 20000);

  // ---- Admin backup: one ZIP with CSV files for Excel, backup.json for restoring, and signal attachments ----
  const BACKUP_TABLES = { profiles: ['user_id'], brokers: ['id'], vip_requests: ['id'], referral_accounts: ['broker_id', 'account_number'], announcements: ['id'], vip_signals: ['id'], vip_signal_files: ['id'], vip_performance_settings: ['id'], support_messages: ['id'], vip_posts: ['id'], challenges: ['id'], challenge_updates: ['id'] };
  const LATER_TABLES = ['support_messages', 'vip_posts', 'challenges', 'challenge_updates']; // may not exist until their SQL file has been run
  async function readAll(table, keys) {
    const rows = [];
    for (;;) {
      let query = client.from(table).select('*');
      for (const k of keys) query = query.order(k);
      const { data, error } = await query.range(rows.length, rows.length + 499);
      if (error) throw new Error(`${table}: ${error.message}`);
      rows.push(...data);
      if (!data.length) return rows;
    }
  }
  function toCsv(rows) {
    if (!rows.length) return '';
    const cols = Object.keys(rows[0]);
    const cell = (v) => { let t = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); if (typeof v === 'string' && /^[=+\-@\t\r]/.test(t)) t = `'${t}`; return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
    return '\uFEFF' + [cols, ...rows.map((r) => cols.map((c) => r[c]))].map((r) => r.map(cell).join(',')).join('\r\n');
  }
  const crcTable = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n; });
  function makeZip(files) { // Stored, not compressed.
    const parts = [], index = []; let offset = 0;
    const d = new Date(), time = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, day = (d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate();
    const record = (sig, fields, name) => { const v = new DataView(new ArrayBuffer(4 + fields.reduce((n, [size]) => n + size, 0))); v.setUint32(0, sig, true); let p = 4; for (const [size, value] of fields) { size === 2 ? v.setUint16(p, value, true) : v.setUint32(p, value, true); p += size; } return [new Uint8Array(v.buffer), name]; };
    for (const { name, bytes } of files) {
      let crc = ~0; for (const b of bytes) crc = crcTable[(crc ^ b) & 255] ^ (crc >>> 8); crc = ~crc >>> 0;
      const n = new TextEncoder().encode(name), common = [[2, 20], [2, 0x800], [2, 0], [2, time], [2, day], [4, crc], [4, bytes.length], [4, bytes.length], [2, n.length], [2, 0]];
      parts.push(...record(0x04034b50, common, n), bytes);
      index.push(...record(0x02014b50, [[2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, offset]], n));
      offset += 30 + n.length + bytes.length;
    }
    const size = index.reduce((t, p) => t + p.length, 0);
    return new Blob([...parts, ...index, record(0x06054b50, [[2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, offset], [2, 0]], new Uint8Array())[0]], { type: 'application/zip' });
  }
  const lastBackup = () => { try { const at = localStorage.getItem('taurus-last-backup'); return at ? `Last backup on this device: ${new Date(at).toLocaleString()}` : 'No backup has been saved on this device yet.'; } catch { return ''; } };
  say('backup-message', lastBackup());
  if (navigator.userAgent.includes('TaurusApp')) { $('backup-button').hidden = true; say('backup-message', 'To save a backup, open this page in a browser on your computer.'); }

  $('backup-button').addEventListener('click', async () => {
    if (!profile?.is_admin) return;
    const button = $('backup-button'), text = new TextEncoder(); button.disabled = true;
    try {
      const data = {}, files = [], missed = [];
      for (const [table, keys] of Object.entries(BACKUP_TABLES)) { say('backup-message', `Reading ${table.replaceAll('_', ' ')}…`); try { data[table] = await readAll(table, keys); } catch (error) { if (!LATER_TABLES.includes(table) || !/find the table|does not exist/i.test(error.message)) throw error; } }
      // Members cannot read each other, so an incomplete member list would mean the admin rules are not working.
      if (!data.profiles.length) throw new Error('The member list came back empty.');
      for (const [table, rows] of Object.entries(data)) files.push({ name: `${table}.csv`, bytes: text.encode(toCsv(rows)) });
      for (const [i, f] of data.vip_signal_files.entries()) {
        say('backup-message', `Saving attachment ${i + 1} of ${data.vip_signal_files.length}…`);
        const { data: blob, error } = await client.storage.from(BUCKET).download(f.object_path);
        if (error) missed.push(f.file_name); else files.push({ name: `attachments/${f.object_path.replace(/\.\.+/g, '_')}`, bytes: new Uint8Array(await blob.arrayBuffer()) });
      }
      files.push({ name: 'backup.json', bytes: text.encode(JSON.stringify({ created_at: new Date().toISOString(), missing_attachments: missed, tables: data }, null, 1)) });
      const now = new Date(), stamp = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16).replace('T', '-').replace(':', '');
      const link = document.createElement('a'); link.href = URL.createObjectURL(makeZip(files)); link.download = `taurus-backup-${stamp}.zip`;
      document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      try { localStorage.setItem('taurus-last-backup', now.toISOString()); } catch { /* the reminder is optional */ }
      say('backup-message', `Backup downloaded: ${data.profiles.length} members, ${data.vip_requests.length} VIP requests, ${data.vip_signals.length} signals.${missed.length ? ` ${missed.length} attachments could not be saved: ${missed.join(', ')}` : ''} Keep the file private.`);
    } catch (error) { say('backup-message', `No backup was saved. ${error.message}`); }
    finally { button.disabled = false; }
  });

  const publicReady = loadPublic();

  client.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') {
      passwordRecovery = true; shell.hidden = true; authScreen.hidden = false;
      $('auth-form').hidden = true; $('recovery-form').hidden = false;
      setMessage('Choose a new password for your account.');
      return;
    }
    if (!passwordRecovery) queueMicrotask(() => syncSession(session));
  });
  client.auth.getSession().then(({ data }) => { if (!passwordRecovery) syncSession(data.session); });
})();
