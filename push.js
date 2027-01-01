// Phone notifications in the Android app: tells the server which phone this is, and who is signed in on it.
// The app hands over the phone's code by calling window.taurusPush(code). In a browser nothing here runs.
(() => {
  'use strict';
  const app = Number(navigator.userAgent.match(/TaurusApp\/(\d+)/)?.[1] || 0), LATEST = 1; if (!app) return;
  // Older apps cannot get notifications. The link is on the other address, so the old app opens it in the phone's browser, which can download.
  if (app < LATEST) { const note = document.getElementById('app-update'); if (note) note.hidden = false; }
  let client = null, code = '', timer = 0;
  const send = () => { clearTimeout(timer); timer = setTimeout(async () => { if (client && code) { const { error } = await client.rpc('ttw_push_register', { p_token: code, p_lang: document.documentElement.lang === 'ur' ? 'ur' : 'en' }); if (error) console.warn('notifications', error.message); } }, 1500); };
  window.taurusPush = (value) => { if (typeof value === 'string' && value) { code = value; send(); } };
  window.addEventListener('taurus:client', ({ detail }) => { client = detail; send(); });
  window.addEventListener('taurus:member', send);
})();
