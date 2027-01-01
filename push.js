// Phone notifications: tells the server which phone this is, and who is signed in on it.
// Android app: the app hands over the phone's code by calling window.taurusPush(code).
// iPhone (added to the home screen) and browsers: the member presses "Turn on notifications" and sw.js shows them.
(() => {
  'use strict';
  const LATEST = 1, $ = (id) => document.getElementById(id), app = Number(navigator.userAgent.match(/TaurusApp\/(\d+)/)?.[1] || 0);
  const lang = () => document.documentElement.lang === 'ur' ? 'ur' : 'en';
  let client = null, code = '', web = null, timer = 0;
  const send = () => { clearTimeout(timer); timer = setTimeout(tell, 1500); };
  async function tell() {
    if (!client) return false; let error = null;
    if (code) ({ error } = await client.rpc('ttw_push_register', { p_token: code, p_lang: lang() }));
    if (web) { const k = web.toJSON(); ({ error } = await client.rpc('ttw_push_register_web', { p_endpoint: k.endpoint, p_p256dh: k.keys.p256dh, p_auth: k.keys.auth, p_lang: lang() })); }
    if (error) console.warn('notifications', error.message);
    return !error;
  }
  window.addEventListener('taurus:client', ({ detail }) => { client = detail; send(); });
  window.addEventListener('taurus:member', send);

  if (app) {
    // Older apps cannot get notifications. The link is on the other address, so the old app opens it in the phone's browser, which can download.
    if (app < LATEST) $('app-update').hidden = false;
    window.taurusPush = (value) => { if (typeof value === 'string' && value) { code = value; send(); } };
    return;
  }

  const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  if (iphone) $('panel-app').prepend($('iphone-app'));
  if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) return;
  const button = $('push-on'), note = $('push-note'), home = $('push-home'), say = (t) => { note.textContent = t; $('push-home-note').textContent = t; };
  const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const show = () => {
    const on = Boolean(web) && Notification.permission === 'granted';
    $('push-row').hidden = false; button.hidden = Notification.permission === 'denied'; button.textContent = on ? 'Turn off notifications' : 'Turn on notifications';
    home.hidden = !standalone || on || Notification.permission === 'denied';
    if (Notification.permission === 'denied') say('Notifications are blocked for Taurus. Allow them in the settings of your phone or browser.');
  };
  navigator.serviceWorker.addEventListener('message', ({ data }) => { if (/^[a-z-]{1,30}$/.test(data?.page)) { location.hash = ''; location.hash = data.page; } });
  const ready = navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(() => navigator.serviceWorker.ready);
  ready.then(async (r) => { web = await r.pushManager.getSubscription(); show(); if (web) send(); }).catch((e) => console.warn('notifications', String(e)));

  async function press() {
    const buttons = [button, $('push-home-on')]; buttons.forEach((b) => { b.disabled = true; }); say('');
    try {
      const r = await ready;
      if (web) { const end = web.endpoint; await web.unsubscribe(); web = null; await client.rpc('ttw_push_web_off', { p_endpoint: end }); say('Notifications are off on this device.'); }
      else if (await Notification.requestPermission() === 'granted') {
        const { data: key } = await client.rpc('ttw_push_public'); if (!key) throw new Error('no key');
        web = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(key) });
        if (!await tell()) { await web.unsubscribe(); web = null; throw new Error('not saved'); }
        say('Notifications are on. Sign in to get messages and VIP signals too.');
      }
    } catch (e) { console.warn('notifications', String(e)); say('Notifications could not be turned on. Check your connection and try again.'); }
    buttons.forEach((b) => { b.disabled = false; }); show();
  }
  button.addEventListener('click', press); $('push-home-on').addEventListener('click', press);
})();
