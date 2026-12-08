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
  const showAuth = (message = '') => { currentUser = null; profile = null; passwordRecovery = false; $('auth-form').hidden = false; $('recovery-form').hidden = true; shell.hidden = true; authScreen.hidden = false; setMessage(message); };
  const showApp = () => { authScreen.hidden = true; shell.hidden = false; $('account-label').textContent = currentUser.email || 'Signed in'; };

  if (!client) {
    setMessage('Sign-in could not start. Refresh this page and check your connection.');
    return;
  }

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

  $('signout-button').addEventListener('click', async () => { await client.auth.signOut(); showAuth('You are signed out.'); });

  async function loadProfile(user) {
    const { data, error } = await client.from('profiles').select('user_id,email,is_admin,vip_access,created_at').eq('user_id', user.id).single();
    if (error) throw error;
    profile = data;
    showApp();
    const isVip = Boolean(data.is_admin || data.vip_access);
    $('vip-locked').hidden = isVip;
    $('vip-content').hidden = !isVip;
    $('vip-tab-admin').hidden = !data.is_admin;
    $('vip-signal-form').hidden = !data.is_admin;
    $('signout-button').hidden = false;
    if (!isVip) $('vip-locked').setAttribute('aria-live', 'polite');
    if (isVip) await loadPerformanceSettings();
    await loadSignals();
  }

  $('tab-vip').addEventListener('click', () => {
    if (profile?.is_admin) loadAdminUsers();
  });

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

  async function renderSignals() {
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
    await loadPerformanceSettings();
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

  async function syncSession(session) {
    if (!session?.user) { showAuth(); return; }
    currentUser = session.user;
    try { await loadProfile(currentUser); }
    catch (error) { showAuth(`Could not load your access profile: ${error.message}. Ask the site admin to check the Supabase setup.`); }
  }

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
