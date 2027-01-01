// Phone notifications: tells the server which phone this is, and who is signed in on it.
// Android app: the app hands over the phone's code by calling window.taurusPush(code).
// iPhone (added to the home screen) and browsers: the member presses "Turn on notifications" and sw.js shows them.
(() => {
  'use strict';
  const LATEST = 2, $ = (id) => document.getElementById(id), app = Number(navigator.userAgent.match(/TaurusApp\/(\d+)/)?.[1] || 0);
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
  const button = $('push-on'), homeButton = $('push-home-on'), home = $('push-home'), say = (t) => { $('push-note').textContent = t; $('push-home-note').textContent = t; };
  const can = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const inTime = (job, name) => Promise.race([job, new Promise((_, no) => setTimeout(() => no(new Error(name)), 20000))]);
  const show = () => {
    const blocked = can && Notification.permission === 'denied', on = Boolean(web) && !blocked;
    $('push-row').hidden = !can && !iphone; button.hidden = homeButton.hidden = !can || blocked;
    button.textContent = on ? 'Turn off notifications' : 'Turn on notifications';
    home.hidden = !standalone || on; // on the home screen this stays until notifications are on, or says what is in the way
    if (blocked) say('Notifications are blocked for Taurus. Allow them in the settings of your phone or browser.');
    else if (!can && iphone) say(standalone ? 'This iPhone cannot show notifications here. It needs iOS 16.4 or newer: Settings, General, Software Update.' : 'To get notifications on iPhone, add Taurus to your home screen and open it from its icon. The steps are in Get the app.');
  };
  show();
  if (!can) return;

  // Started now so that it is ready when the button is pressed. The button does not wait for it.
  const start = () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(() => navigator.serviceWorker.ready);
  let ready = start(); ready.then(async (r) => { web = await r.pushManager.getSubscription(); show(); if (web) send(); }).catch((e) => console.warn('notifications', String(e)));
  navigator.serviceWorker.addEventListener('message', ({ data }) => { if (/^[a-z-]{1,30}$/.test(data?.page)) { location.hash = ''; location.hash = data.page; } });

  async function press() {
    // iPhone only shows its question when it is asked straight from the press, so this comes before anything that waits.
    const asked = web ? null : Notification.requestPermission(), buttons = [button, homeButton]; buttons.forEach((b) => { b.disabled = true; }); say('One moment…');
    try {
      if (web) { const end = web.endpoint; await web.unsubscribe(); web = null; await client.rpc('ttw_push_web_off', { p_endpoint: end }); say('Notifications are off on this device.'); }
      else if (await asked !== 'granted') say('');
      else {
        const r = await inTime(ready.catch(() => ready = start()), 'worker');
        const { data: key, error } = await inTime(client.rpc('ttw_push_public'), 'key'); if (!key) throw new Error(`key ${error?.message || ''}`);
        web = await inTime(r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(key) }), 'subscribe');
        if (!await tell()) { await web.unsubscribe(); web = null; throw new Error('save'); }
        say('Notifications are on. Sign in to get messages and VIP signals too.');
      }
    } catch (e) { console.warn('notifications', String(e)); say(`Notifications could not be turned on. Check your connection and try again. (${String(e.message || e).slice(0, 80)})`); }
    buttons.forEach((b) => { b.disabled = false; }); show();
  }
  button.addEventListener('click', press); homeButton.addEventListener('click', press);
})();
