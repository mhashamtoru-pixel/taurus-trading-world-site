// Sends the waiting phone notifications: to the Android app through Firebase, to iPhones and browsers directly. Name this function: push
// It needs one secret, FIREBASE_SERVICE_ACCOUNT: the whole JSON file from Firebase > Project settings > Service accounts.
// That file is a password. It belongs only in Supabase secrets, never in the website, this repository or a chat.
// Anyone may call this: it takes no input and only sends what the database has already put in the queue (20270108_push.sql).
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
type Job = { kind: string; title: string; body: string; phones: [string, 'en' | 'ur', string | null, string | null][] };

// kind: [page it opens, English title, English text, Urdu title, Urdu text]. {t} is the title of the post and {b} its text.
const TEXTS: Record<string, [string, string, string, string, string]> = {
  news: ['news', '{t}', '{b}', '{t}', '{b}'],
  vip: ['vip-updates', 'VIP: {t}', '{b}', 'VIP: {t}', '{b}'],
  video: ['videos', 'New learning video', '{t}', 'نئی لرننگ ویڈیو', '{t}'],
  signal: ['vip', 'New VIP signal', '{t}. Open the app to see it.', 'نیا VIP سگنل', '{t}۔ دیکھنے کے لیے ایپ کھولیں۔'],
  challenge: ['challenges', 'New challenge', '{t}', 'نیا چیلنج', '{t}'],
  reply: ['support', 'The TTW Team replied', 'Open the app to read it.', 'TTW ٹیم نے جواب دیا ہے', 'پڑھنے کے لیے ایپ کھولیں۔'],
  approved: ['vip', 'Your VIP is on', 'Welcome. Open the app to see signals and lessons.', 'آپ کا VIP کھل گیا ہے', 'خوش آمدید۔ سگنل اور لیسن دیکھنے کے لیے ایپ کھولیں۔'],
  rejected: ['join', 'Your VIP request was not approved', 'Open the app to see why.', 'آپ کی VIP درخواست منظور نہیں ہوئی', 'وجہ دیکھنے کے لیے ایپ کھولیں۔'],
  team: ['support', 'A member needs an answer', 'Open messages to reply.', 'ایک ممبر کو جواب چاہیے', 'جواب دینے کے لیے میسج کھولیں۔'],
  request: ['admin', 'New VIP request', 'Open Admin to check it.', 'نئی VIP درخواست', 'دیکھنے کے لیے Admin کھولیں۔']
};

const url64 = (b: Uint8Array | string) => btoa(typeof b === 'string' ? b : String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
let pass = { value: '', until: 0 };
async function accessToken(account: { client_email: string; private_key: string }) {
  if (pass.until > Date.now() + 60000) return pass.value;
  const now = Math.floor(Date.now() / 1000);
  const claim = `${url64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${url64(JSON.stringify({ iss: account.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }))}`;
  const der = Uint8Array.from(atob(account.private_key.replace(/-----[^-]+-----|\s/g, '')), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sign = new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(claim)));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${claim}.${url64(sign)}` }), signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`Google sign-in ${r.status} ${(await r.text()).slice(0, 200)}`);
  const d = await r.json(); pass = { value: d.access_token, until: Date.now() + d.expires_in * 1000 };
  return pass.value;
}

// ---- iPhone and browsers (Web Push, RFC 8291 and 8292) ----
const from64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const join = (...parts: Uint8Array[]) => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out; };
const words = (s: string) => new TextEncoder().encode(s);
async function hkdf(salt: Uint8Array, key: Uint8Array, info: Uint8Array, size: number) {
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await crypto.subtle.importKey('raw', key, 'HKDF', false, ['deriveBits']), size * 8));
}
async function lock(text: string, p256dh: string, auth: string) {
  const phone = from64(p256dh), pair = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']) as CryptoKeyPair;
  const mine = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey)), salt = crypto.getRandomValues(new Uint8Array(16));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', phone, { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, pair.privateKey, 256));
  const base = await hkdf(from64(auth), shared, join(words('WebPush: info\0'), phone, mine), 32);
  const key = await crypto.subtle.importKey('raw', await hkdf(salt, base, words('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']);
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: await hkdf(salt, base, words('Content-Encoding: nonce\0'), 12) }, key, join(words(text), new Uint8Array([2]))));
  return join(salt, new Uint8Array([0, 0, 16, 0, mine.length]), mine, sealed);
}
type Keys = { public: string; private: JsonWebKey };
async function newKeys(): Promise<Keys> {
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']) as CryptoKeyPair;
  return { public: url64(new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey))), private: await crypto.subtle.exportKey('jwk', pair.privateKey) };
}
async function proof(endpoint: string, keys: Keys) {
  const claim = `${url64(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))}.${url64(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: 'https://taurustradingworld.github.io/' }))}`;
  const key = await crypto.subtle.importKey('jwk', keys.private, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  return `vapid t=${claim}.${url64(new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, words(claim))))}, k=${keys.public}`;
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') return reply(405, { error: 'method' });
  const site = Deno.env.get('SUPABASE_URL');
  let secret = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  try { secret = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}').default ?? secret; } catch { /* the older key is used */ }
  let account: { client_email: string; private_key: string; project_id: string };
  try { account = JSON.parse(Deno.env.get('FIREBASE_SERVICE_ACCOUNT') ?? ''); if (!account.private_key || !account.project_id) throw 0; } catch { return reply(503, { error: 'not_ready' }); }
  const headers: Record<string, string> = { apikey: secret, 'Content-Type': 'application/json' };
  if (!secret.startsWith('sb_')) headers.Authorization = `Bearer ${secret}`;
  const rpc = (name: string, body: unknown) => fetch(`${site}/rest/v1/rpc/${name}`, { method: 'POST', headers, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
  try {
    const google = await accessToken(account); // before taking anything from the queue
    const call = async (name: string, body: unknown) => { const k = await rpc(name, body); if (!k.ok) throw new Error(`${name} ${k.status} ${(await k.text()).slice(0, 200)}`); return k.json(); };
    let keys: Keys | null = await call('ttw_push_keys', { p_public: null, p_private: null });
    if (!keys) { const made = await newKeys(); keys = await call('ttw_push_keys', { p_public: made.public, p_private: made.private }) as Keys; }
    const r = await rpc('ttw_push_claim', {}); if (!r.ok) throw new Error(`claim ${r.status} ${(await r.text()).slice(0, 200)}`);
    const jobs: Job[] = await r.json(), gone: string[] = []; let sent = 0, failed = 0;
    const work = jobs.flatMap((job) => TEXTS[job.kind] ? job.phones.map(([token, lang, p256dh, auth]) => ({ job, token, lang, p256dh, auth })) : []);
    const one = async ({ job, token, lang, p256dh, auth }: (typeof work)[number]) => {
      const [page, ...t] = TEXTS[job.kind], fill = (s: string) => s.replace(/\{([tb])\}/g, (_, k) => k === 't' ? job.title : job.body).slice(0, 240);
      const title = fill(lang === 'ur' ? t[2] : t[0]), body = fill(lang === 'ur' ? t[3] : t[1]);
      try {
        const f = p256dh && auth
          ? await fetch(token, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(15000), headers: { Authorization: await proof(token, keys!), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'high' }, body: await lock(JSON.stringify({ title, body, page }), p256dh, auth) })
          : await fetch(`https://fcm.googleapis.com/v1/projects/${account.project_id}/messages:send`, {
            method: 'POST', signal: AbortSignal.timeout(15000), headers: { Authorization: `Bearer ${google}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: { token, notification: { title, body }, data: { page }, android: { priority: 'HIGH', ttl: '86400s', notification: { channel_id: 'updates' } } } })
          });
        if (f.ok) { sent++; await f.body?.cancel(); return; }
        const why = await f.text(); failed++;
        if (f.status === 404 || f.status === 410 || why.includes('UNREGISTERED')) gone.push(token); else console.error(p256dh ? 'web push' : 'fcm', f.status, why.slice(0, 300));
      } catch (e) { failed++; console.error('fcm', String(e).slice(0, 200)); }
    };
    await Promise.all(Array.from({ length: 40 }, async () => { for (let w = work.shift(); w; w = work.shift()) await one(w); }));
    if (gone.length) await rpc('ttw_push_forget', { p_tokens: gone });
    return reply(200, { jobs: jobs.length, sent, failed });
  } catch (e) { console.error('push', String(e).slice(0, 300)); return reply(502, { error: 'failed' }); }
});
