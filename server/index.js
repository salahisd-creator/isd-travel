import express from 'express';
import fs from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as seed from '../shared/data.js';
import { openDb, COLLECTIONS as DB_COLLECTIONS } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/* ---------------- الإعدادات من server/.env ---------------- */
const envFile = path.join(__dirname, '.env');
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !line.trim().startsWith('#') && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const PROD = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT) || 5000;
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '').split(',').map((x) => x.trim()).filter(Boolean);

// M4: يمكن نقل البيانات خارج OneDrive بوضع STORAGE_DIR في server/.env
const STORE = process.env.STORAGE_DIR ? path.resolve(process.env.STORAGE_DIR) : path.join(__dirname, 'storage');
const RECEIPTS = path.join(STORE, 'receipts');
await fs.mkdir(RECEIPTS, { recursive: true });

/* ---------------- قاعدة البيانات (SQLite) ---------------- */
const db = openDb(STORE);
const migrated = db.migrateJson(STORE);
if (migrated.length) console.log('📦 نُقلت البيانات القديمة إلى قاعدة البيانات:', migrated.join('، '));

const KV = ['content', 'settings', 'admin'];
const locked = async (fn) => fn();
async function read(name, fallback = []) {
  if (KV.includes(name)) return db.kvGet(name, fallback);
  return db.list(name);
}
async function write(name, data) { if (KV.includes(name)) db.kvSet(name, data); }
const add = async (name, entry) => db.insert(name, entry);
const update = async (name, id, patch) => db.update(name, id, patch);
const remove = async (name, id) => db.remove(name, id);

/* ---------------- الحماية ---------------- */
const app = express();
// M3: أي خطأ في دالة async يذهب لمعالج الأخطاء بدل إيقاف الخادم
for (const m of ['get', 'post', 'put', 'patch', 'delete']) {
  const orig = app[m].bind(app);
  app[m] = (route, ...hs) => (m === 'get' && hs.length === 0) ? orig(route)
    : orig(route, ...hs.map((h) => (typeof h === 'function' && h.length < 4)
      ? (req, res, next) => Promise.resolve(h(req, res, next)).catch(next) : h));
}
process.on('unhandledRejection', (e) => console.error('unhandledRejection', e));
app.disable('x-powered-by');
// M1: نثق فقط بالوكيل المحلي (Vite) أو بعدد الوكلاء المحدد في TRUST_PROXY — لا يمكن للزائر تزوير عنوانه
app.set('trust proxy', process.env.TRUST_PROXY ? (Number(process.env.TRUST_PROXY) || 1) : 'loopback');

// رؤوس أمان HTTP
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  if (PROD) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    if (!req.path.startsWith('/api')) {
      res.setHeader('Content-Security-Policy', [
        "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com", "img-src 'self' data: blob: https://images.unsplash.com https:",
        "media-src 'self'", "connect-src 'self'", "frame-ancestors 'none'", "base-uri 'self'", "form-action 'self'", "object-src 'none'"
      ].join('; '));
    }
  }
  if (req.path.startsWith('/api')) res.setHeader('Cache-Control', 'no-store');
  next();
});

// CORS: مغلق افتراضياً (الموقع والخادم على نفس النطاق). أضف نطاقات أخرى في ALLOWED_ORIGINS عند الحاجة
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE');
    if (req.method === 'OPTIONS') return res.status(204).end();
  }
  next();
});

app.use(express.json({ limit: '600kb' }));

// حد لعدد الطلبات لكل عنوان IP (ضد الإزعاج والهجمات)
const hits = new Map();
function limit(name, max, windowMs) {
  return (req, res, next) => {
    const key = `${name}:${req.ip}`, now = Date.now();
    const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
    if (list.length >= max) { res.setHeader('Retry-After', Math.ceil(windowMs / 1000)); return res.status(429).json({ error: 'too_many' }); }
    list.push(now); hits.set(key, list);
    if (hits.size > 50000) hits.delete(hits.keys().next().value);
    next();
  };
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some((t) => now - t < 3600e3)) hits.delete(k); }, 600e3).unref();

// فخ للروبوتات: حقل مخفي لا يملؤه إلا البرامج الآلية
const isBot = (b) => Boolean(b && String(b.website || '').trim());

/* ---------------- المحتوى والإعدادات ---------------- */
const SECTIONS = ['destinations', 'deals', 'hotels', 'activities', 'visas', 'faqs'];
const defaultContent = () => ({
  destinations: seed.destinations, deals: seed.flightDeals, hotels: seed.hotels,
  activities: seed.activities, visas: seed.visas, faqs: seed.faqs
});
async function getContent() {
  const c = await read('content', null);
  if (c) return { ...defaultContent(), ...c };
  await write('content', defaultContent());
  return defaultContent();
}
async function getSettings() { return read('settings', {}); }

/* ---------------- تنبيهات تيليغرام ---------------- */
const esc = (v) => String(v ?? '').replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
async function notify(event, html, photoPath) {
  try {
    const n = (await getSettings()).notify || {};
    if (!n.enabled || !n.telegramToken || !n.telegramChatId) return { skipped: true };
    if (n.events && n.events[event] === false) return { skipped: true };
    const base = `https://api.telegram.org/bot${n.telegramToken}`;
    let res;
    if (photoPath) {
      const fd = new FormData();
      fd.append('chat_id', n.telegramChatId);
      fd.append('caption', html.slice(0, 1000));
      fd.append('parse_mode', 'HTML');
      fd.append('photo', new Blob([await fs.readFile(photoPath)]), path.basename(photoPath));
      res = await fetch(`${base}/sendPhoto`, { method: 'POST', body: fd });
    } else {
      res = await fetch(`${base}/sendMessage`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: n.telegramChatId, text: html, parse_mode: 'HTML', disable_web_page_preview: true })
      });
    }
    const data = await res.json().catch(() => ({}));
    if (!data.ok) console.warn('Telegram:', data.description || res.status);
    return data;
  } catch (e) {
    console.warn('Telegram غير متاح:', e.message);
    return { ok: false, description: e.message };
  }
}

/* ---------------- النسخ الاحتياطي التلقائي ---------------- */
const BACKUPS = process.env.BACKUP_DIR ? path.resolve(process.env.BACKUP_DIR) : path.join(__dirname, 'backups');
const KEEP_BACKUPS = 14;
async function dirSize(dir) {
  let total = 0;
  for (const e of await fs.readdir(dir, { withFileTypes: true }).catch(() => [])) {
    const p = path.join(dir, e.name);
    total += e.isDirectory() ? await dirSize(p) : (await fs.stat(p).catch(() => ({ size: 0 }))).size;
  }
  return total;
}
async function runBackup() {
  const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 16);
  const dest = path.join(BACKUPS, `storage-${stamp}`);
  await fs.mkdir(dest, { recursive: true });
  db.backupTo(path.join(dest, `isd-${Date.now()}.db`));
  await fs.cp(RECEIPTS, path.join(dest, 'receipts'), { recursive: true }).catch(() => {});
  const all = (await fs.readdir(BACKUPS)).filter((n) => n.startsWith('storage-')).sort();
  for (const old of all.slice(0, Math.max(0, all.length - KEEP_BACKUPS))) await fs.rm(path.join(BACKUPS, old), { recursive: true, force: true });
  console.log(`💾 نسخة احتياطية: server/backups/storage-${stamp}`);
  return stamp;
}
async function listBackups() {
  const names = (await fs.readdir(BACKUPS).catch(() => [])).filter((n) => n.startsWith('storage-')).sort().reverse();
  return Promise.all(names.map(async (name) => ({ name, size: await dirSize(path.join(BACKUPS, name)), date: (await fs.stat(path.join(BACKUPS, name))).mtime })));
}

/* ---------------- حساب المالك ---------------- */
// L4: تكلفة scrypt أعلى للحسابات الجديدة؛ القديمة تُحدَّث تلقائياً بعد أول دخول ناجح
const SCRYPT_N = 131072;
const hash = (pw, salt, N = 16384) => crypto.scryptSync(pw, salt, 64, { N, r: 8, p: 1, maxmem: 256 * 1024 * 1024 }).toString('hex');
const checkPw = (pw, a) => {
  const h = Buffer.from(hash(String(pw || ''), a.salt, a.N || 16384), 'hex'), ref = Buffer.from(a.hash, 'hex');
  return h.length === ref.length && crypto.timingSafeEqual(h, ref);
};
const newHash = (pw) => { const salt = crypto.randomBytes(16).toString('hex'); return { salt, N: SCRYPT_N, hash: hash(pw, salt, SCRYPT_N) }; };
async function getAdmin() {
  let a = await read('admin', null);
  if (!a) {
    const fromEnv = Boolean(process.env.ADMIN_PASSWORD);
    const password = process.env.ADMIN_PASSWORD || crypto.randomBytes(9).toString('base64url');
    a = { username: process.env.ADMIN_USER || 'admin', ...newHash(password) };
    await write('admin', a);
    if (!fromEnv) {
      // H2/L3: لا نطبع كلمة المرور في الشاشة؛ تُحفظ مرة واحدة في ملف يُحذف تلقائياً عند تغييرها
      await fs.writeFile(path.join(STORE, 'admin-password.txt'),
        `ISD TRAVEL — دخول لوحة الإدارة\nاسم المستخدم: ${a.username}\nكلمة المرور: ${password}\n\nغيّر كلمة المرور من الإعدادات وسيُحذف هذا الملف تلقائياً.\n`, { mode: 0o600 });
      console.log('\n🔐 أُنشئ حساب الإدارة. كلمة المرور في: server/storage/admin-password.txt\n');
    }
  }
  return a;
}
const SESSION_MS = 12 * 60 * 60 * 1000;
const fails = new Map(); // ip -> { n, until }
let globalFails = []; // L4: قفل عام إذا تكررت المحاولات الخاطئة من عناوين كثيرة

const tokenOf = (req) => (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
function auth(req, res, next) {
  if (!db.sessionValid(tokenOf(req), SESSION_MS)) return res.status(401).json({ error: 'unauthorized' });
  next();
}

/* ---------------- أدوات ---------------- */
const clean = (v, max = 200) => String(v ?? '').trim().slice(0, max);
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
// M2: رقم حجز عشوائي لا يمكن تخمينه
const ref = (p) => `${p}-${crypto.randomBytes(5).toString('base64url').toUpperCase().replace(/[-_]/g, 'X')}`;

/* ---------------- رفع وصل الدفع ---------------- */
let multer = null;
try { multer = (await import('multer')).default; } catch {
  console.warn('\n⚠️  multer غير مثبتة. نفّذ: npm install --prefix server\n');
}
const upload = multer && multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, RECEIPTS),
    filename: (_req, f, cb) => {
      const ext = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/heic': '.heic' }[f.mimetype] || '.img';
      cb(null, `receipt-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`);
    }
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, f, cb) => cb(null, /^image\/(jpeg|png|webp|heic)$/.test(f.mimetype))
});
const ONLINE = ['baridimob', 'ccp', 'paypal', 'redotpay', 'binance'];
const METHODS = ['agency', ...ONLINE];

// التحقق من أن الملف المرفوع صورة حقيقية (وليس ملفاً خبيثاً باسم صورة)
async function isRealImage(file) {
  const fh = await fs.open(file, 'r');
  try {
    const b = Buffer.alloc(16);
    await fh.read(b, 0, 16, 0);
    const jpg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
    const png = b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    const webp = b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP';
    const heic = b.toString('ascii', 4, 8) === 'ftyp';
    return jpg || png || webp || heic;
  } finally { await fh.close(); }
}

/* ================= واجهات عامة ================= */
app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.get('/api/public', async (_req, res) => {
  const [content, settings, reviews] = await Promise.all([getContent(), getSettings(), read('reviews')]);
  const approved = reviews.filter((r) => r.status === 'approved')
    .map(({ name, rating, comment, trip, createdAt, id }) => ({ id, name, rating, comment, trip, createdAt }));
  res.json({ ...content, contact: settings.contact || null, payments: settings.payments || null, reviews: approved });
});

app.post('/api/booking', limit('booking', 10, 3600e3), (req, res, next) => {
  if (!upload) return res.status(503).json({ error: 'upload_unavailable' });
  upload.single('receipt')(req, res, (err) => err
    ? res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'file_too_large' : 'upload_failed' })
    : next());
}, async (req, res) => {
  const b = req.body || {};
  const drop = () => req.file && fs.unlink(req.file.path).catch(() => {});
  if (isBot(b)) { drop(); return res.status(201).json({ ok: true, ref: ref('ISD') }); }
  if (req.file && !(await isRealImage(req.file.path))) { drop(); return res.status(400).json({ error: 'upload_failed' }); }
  // L5: حد أقصى لمجلد الوصولات (2 جيغا) حتى لا يمتلئ القرص
  if (req.file && (await dirSize(RECEIPTS)) > 2 * 1024 ** 3) { drop(); return res.status(507).json({ error: 'upload_failed' }); }
  const e = {
    type: clean(b.type, 20), from: clean(b.from, 60), to: clean(b.to, 60), depart: clean(b.depart, 20),
    ret: clean(b.ret, 20), travellers: Math.min(Math.max(Number(b.travellers) || 1, 1), 20), cabin: clean(b.cabin, 20),
    name: clean(b.name, 80), phone: clean(b.phone, 30), email: clean(b.email, 120),
    payment: clean(b.payment, 20), paymentRef: clean(b.paymentRef, 80), lang: clean(b.lang, 5)
  };
  if (!e.name || !e.phone) { drop(); return res.status(400).json({ error: 'name_phone_required' }); }
  if (e.email && !isEmail(e.email)) { drop(); return res.status(400).json({ error: 'invalid_email' }); }
  if (!METHODS.includes(e.payment)) { drop(); return res.status(400).json({ error: 'payment_required' }); }
  if (ONLINE.includes(e.payment) && !req.file) return res.status(400).json({ error: 'receipt_required' });
  const item = await add('bookings', {
    ...e, ref: ref('ISD'), receipt: req.file?.filename || null,
    status: ONLINE.includes(e.payment) ? 'payment_to_verify' : 'new', note: ''
  });
  res.status(201).json({ ok: true, ref: item.ref });
  notify('bookings', `🧳 <b>حجز جديد</b> ${esc(item.ref)}\n👤 ${esc(e.name)} — ${esc(e.phone)}\n✈️ ${esc(e.type)}: ${esc(e.from)} → ${esc(e.to)}\n📅 ${esc(e.depart)}${e.ret ? ' / ' + esc(e.ret) : ''} · ${e.travellers} مسافر\n💳 ${esc(e.payment)}${e.paymentRef ? ' · ' + esc(e.paymentRef) : ''}`,
    req.file ? req.file.path : null);
});

// متابعة الحجز للزبون: رقم الحجز + رقم الهاتف
const lookups = new Map();
const digits = (v) => String(v || '').replace(/\D/g, '');
app.post('/api/track', limit('track', 20, 600e3), async (req, res) => {
  const ip = req.ip, now = Date.now();
  const l = (lookups.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  if (l.length >= 20) return res.status(429).json({ error: 'too_many' });
  lookups.set(ip, [...l, now]);
  const refQ = clean(req.body.ref, 40).toUpperCase(), phone = digits(req.body.phone);
  if (!refQ || phone.length < 6) return res.status(400).json({ error: 'invalid' });
  const [bookings, visas] = await Promise.all([read('bookings'), read('visas')]);
  const local = (v) => digits(v).replace(/^(00213|213|0)/, '');
  const hit = [...bookings.map((x) => ({ ...x, kind: 'booking' })), ...visas.map((x) => ({ ...x, kind: 'visa' }))]
    .find((x) => (x.ref || '').toUpperCase() === refQ && local(x.phone) === local(phone));
  if (!hit) return res.status(404).json({ error: 'not_found' });
  // لا نُرجع رقم الهاتف؛ الاسم والتذكرة يظهران لصاحب الحجز فقط بعد تطابق الرقم والهاتف كاملاً
  const pick = ['kind', 'ref', 'status', 'type', 'from', 'to', 'depart', 'ret', 'travellers', 'cabin', 'payment', 'createdAt', 'updatedAt', 'name', 'country', 'service', 'date', 'ticket'];
  res.json(Object.fromEntries(pick.filter((k) => hit[k] !== undefined).map((k) => [k, hit[k]])));
});

app.post('/api/visa', limit('visa', 10, 3600e3), async (req, res) => {
  const b = req.body || {};
  if (isBot(b)) return res.status(201).json({ ok: true, ref: ref('VISA') });
  const e = {
    country: clean(b.country, 60), service: clean(b.service, 40), travellers: Math.min(Math.max(Number(b.travellers) || 1, 1), 20),
    date: clean(b.date, 20), name: clean(b.name, 80), phone: clean(b.phone, 30), email: clean(b.email, 120),
    passport: clean(b.passport, 20), notes: clean(b.notes, 1000), lang: clean(b.lang, 5)
  };
  if (!e.name || !e.phone || !e.country) return res.status(400).json({ error: 'invalid' });
  if (e.email && !isEmail(e.email)) return res.status(400).json({ error: 'invalid_email' });
  const item = await add('visas', { ...e, ref: ref('VISA'), status: 'new', note: '' });
  res.status(201).json({ ok: true, ref: item.ref });
  notify('visas', `🛂 <b>طلب تأشيرة</b> ${esc(item.ref)}\n👤 ${esc(e.name)} — ${esc(e.phone)}\n🌍 ${esc(e.country)}\n📝 ${esc(e.service)} · ${e.travellers} شخص`);
});

app.post('/api/reviews', limit('review', 5, 3600e3), async (req, res) => {
  const b = req.body || {};
  if (isBot(b)) return res.status(201).json({ ok: true });
  const rating = Math.round(Number(b.rating));
  const e = { name: clean(b.name, 60), trip: clean(b.trip, 80), comment: clean(b.comment, 1000), bookingRef: clean(b.bookingRef, 30), rating };
  if (!e.name || !e.comment || !(rating >= 1 && rating <= 5)) return res.status(400).json({ error: 'invalid' });
  await add('reviews', { ...e, status: 'pending' });
  res.status(201).json({ ok: true });
  notify('reviews', `⭐ <b>رأي جديد للمراجعة</b> ${'★'.repeat(rating)}\n👤 ${esc(e.name)}\n💬 ${esc(e.comment.slice(0, 300))}`);
});

app.post('/api/contact', limit('contact', 10, 3600e3), async (req, res) => {
  if (isBot(req.body)) return res.status(201).json({ ok: true });
  const e = { name: clean(req.body.name, 80), email: clean(req.body.email, 120), phone: clean(req.body.phone, 30), message: clean(req.body.message, 2000) };
  if (!e.name || !isEmail(e.email) || !e.message) return res.status(400).json({ error: 'invalid' });
  await add('messages', { ...e, read: false });
  res.status(201).json({ ok: true });
  notify('messages', `✉️ <b>رسالة جديدة</b>\n👤 ${esc(e.name)} — ${esc(e.email)} ${esc(e.phone)}\n💬 ${esc(e.message.slice(0, 500))}`);
});

app.post('/api/newsletter', limit('newsletter', 10, 3600e3), async (req, res) => {
  if (isBot(req.body)) return res.status(201).json({ ok: true });
  const email = clean(req.body.email, 120).toLowerCase();
  if (!isEmail(email)) return res.status(400).json({ error: 'invalid_email' });
  const list = await read('newsletter');
  if (!list.some((x) => x.email === email)) await add('newsletter', { email });
  res.status(201).json({ ok: true });
});

/* ================= لوحة الإدارة ================= */
app.post('/api/admin/login', limit('login', 20, 3600e3), async (req, res) => {
  const ip = req.ip;
  const f = fails.get(ip), now = Date.now();
  globalFails = globalFails.filter((t) => now - t < 3600e3);
  if ((f && f.until > now) || globalFails.length >= 30) return res.status(429).json({ error: 'too_many_attempts' });
  const a = await getAdmin();
  const userOk = clean(req.body.username, 60) === a.username;
  const ok = checkPw(req.body.password, a) && userOk;
  if (!ok) {
    const n = (f?.n || 0) + 1;
    fails.set(ip, { n, until: n >= 5 ? now + 15 * 60 * 1000 : 0 });
    if (fails.size > 50000) fails.delete(fails.keys().next().value);
    globalFails.push(now);
    return res.status(401).json({ error: 'bad_credentials' });
  }
  fails.delete(ip);
  if ((a.N || 16384) < SCRYPT_N) await write('admin', { ...a, ...newHash(String(req.body.password)) });
  const token = crypto.randomBytes(32).toString('hex');
  db.sessionCreate(token, SESSION_MS);
  res.json({ token, username: a.username });
});

app.use('/api/admin', auth);

app.post('/api/admin/logout', (req, res) => {
  db.sessionDelete(tokenOf(req));
  res.json({ ok: true });
});
app.get('/api/admin/me', async (_req, res) => res.json({ username: (await getAdmin()).username }));

app.get('/api/admin/stats', async (_req, res) => {
  const [bookings, visas, messages, reviews, newsletter] = await Promise.all(
    ['bookings', 'visas', 'messages', 'reviews', 'newsletter'].map((n) => read(n)));
  const days = [...Array(14)].map((_, i) => {
    const d = new Date(Date.now() - (13 - i) * 864e5).toISOString().slice(0, 10);
    return { day: d, bookings: bookings.filter((b) => b.createdAt.startsWith(d)).length, visas: visas.filter((v) => v.createdAt.startsWith(d)).length };
  });
  const count = (list, key) => list.reduce((m, x) => ({ ...m, [x[key]]: (m[x[key]] || 0) + 1 }), {});
  const approved = reviews.filter((r) => r.status === 'approved');
  res.json({
    totals: {
      bookings: bookings.length, toVerify: bookings.filter((b) => b.status === 'payment_to_verify').length,
      newBookings: bookings.filter((b) => b.status === 'new').length, visas: visas.length,
      newVisas: visas.filter((v) => v.status === 'new').length, unread: messages.filter((m) => !m.read).length,
      pendingReviews: reviews.filter((r) => r.status === 'pending').length, subscribers: newsletter.length,
      rating: approved.length ? +(approved.reduce((s, r) => s + r.rating, 0) / approved.length).toFixed(1) : null,
      ratingCount: approved.length
    },
    days, byPayment: count(bookings, 'payment'), byType: count(bookings, 'type'), byStatus: count(bookings, 'status'),
    topDestinations: Object.entries(count(bookings, 'to')).filter(([k]) => k).sort((a, b) => b[1] - a[1]).slice(0, 6),
    recent: bookings.slice(0, 6)
  });
});

const COLLECTIONS = ['bookings', 'visas', 'messages', 'reviews', 'newsletter'];
const EDITABLE = ['status', 'note', 'read', 'payment', 'ticket'];
const cleanValue = (v) => {
  if (typeof v === 'boolean') return v;
  if (v && typeof v === 'object') {
    return Object.fromEntries(Object.entries(v).slice(0, 40).map(([k, x]) => [clean(k, 40), clean(x, 1000)]));
  }
  return clean(v, 1000);
};
app.get('/api/admin/list/:name', async (req, res) => {
  if (!COLLECTIONS.includes(req.params.name)) return res.status(404).end();
  res.json(await read(req.params.name));
});
app.patch('/api/admin/list/:name/:id', async (req, res) => {
  if (!COLLECTIONS.includes(req.params.name)) return res.status(404).end();
  const patch = Object.fromEntries(Object.entries(req.body || {}).filter(([k]) => EDITABLE.includes(k))
    .map(([k, v]) => [k, cleanValue(v)]));
  const item = await update(req.params.name, req.params.id, patch);
  item ? res.json(item) : res.status(404).end();
});
app.delete('/api/admin/list/:name/:id', async (req, res) => {
  if (!COLLECTIONS.includes(req.params.name)) return res.status(404).end();
  const item = await remove(req.params.name, req.params.id);
  if (item?.receipt) await fs.unlink(path.join(RECEIPTS, path.basename(item.receipt))).catch(() => {});
  res.json({ ok: true });
});

app.get('/api/admin/receipt/:file', (req, res) => {
  const name = path.basename(req.params.file);
  res.sendFile(path.join(RECEIPTS, name), (err) => err && res.status(404).end());
});

app.get('/api/admin/content', async (_req, res) => res.json(await getContent()));
app.put('/api/admin/content/:section', async (req, res) => {
  const s = req.params.section;
  if (!SECTIONS.includes(s) || !Array.isArray(req.body) || !req.body.every((x) => x && typeof x === 'object' && !Array.isArray(x))) return res.status(400).json({ error: 'invalid' });
  await locked(async () => { const c = await getContent(); c[s] = req.body.slice(0, 200); await write('content', c); });
  res.json({ ok: true });
});
app.post('/api/admin/content/reset', async (_req, res) => { await write('content', defaultContent()); res.json({ ok: true }); });

const MASK = '********';
// L1: نقبل فقط روابط https وأرقام واتساب
const httpsUrl = (v) => { let x = String(v || '').trim(); if (!x) return ''; if (!/^[a-z][a-z0-9+.-]*:/i.test(x)) x = 'https://' + x; try { const u = new URL(x); return u.protocol === 'https:' ? u.href.slice(0, 300) : ''; } catch { return ''; } };
app.get('/api/admin/settings', async (_req, res) => {
  const s = await getSettings();
  // L2: لا نرسل رمز بوت تيليغرام للمتصفح
  if (s.notify?.telegramToken) s.notify = { ...s.notify, telegramToken: MASK };
  res.json(s);
});
app.put('/api/admin/settings', async (req, res) => {
  const b = req.body || {};
  await locked(async () => {
    const s = await getSettings();
    const obj = (v) => v && typeof v === 'object' && !Array.isArray(v);
    if (obj(b.contact)) {
      const c = Object.fromEntries(Object.entries(b.contact).slice(0, 30).map(([k, v]) => [clean(k, 30), clean(v, 300)]));
      for (const k of ['facebook', 'instagram', 'tiktok', 'telegram']) if (k in c) c[k] = httpsUrl(c[k]);
      if ('whatsapp' in c) c.whatsapp = c.whatsapp.replace(/\D/g, '').slice(0, 15);
      if ('email' in c && c.email && !isEmail(c.email)) c.email = '';
      s.contact = c;
    }
    if (obj(b.payments)) s.payments = Object.fromEntries(Object.entries(b.payments).slice(0, 30).map(([k, v]) => [clean(k, 30), clean(v, 300)]));
    const token = b.notify?.telegramToken === MASK ? s.notify?.telegramToken || '' : clean(b.notify?.telegramToken, 120);
    if (obj(b.notify)) s.notify = { enabled: !!b.notify.enabled, telegramToken: token, telegramChatId: clean(b.notify.telegramChatId, 40), events: obj(b.notify.events) ? b.notify.events : {} };
    await write('settings', s);
  });
  res.json({ ok: true });
});

app.post('/api/admin/notify/test', async (_req, res) => {
  const r = await notify('test', '✅ <b>ISD TRAVEL</b>\nالتنبيهات تعمل! ستصلك هنا كل الحجوزات الجديدة.');
  if (r?.skipped) return res.status(400).json({ error: 'not_configured' });
  r?.ok ? res.json({ ok: true }) : res.status(400).json({ error: 'telegram_failed', description: r?.description });
});

app.get('/api/admin/backups', async (_req, res) => res.json(await listBackups()));
app.post('/api/admin/backups', async (_req, res) => { await runBackup(); res.json(await listBackups()); });
app.get('/api/admin/export', async (_req, res) => {
  const names = ['bookings', 'visas', 'messages', 'reviews', 'newsletter'];
  const data = Object.fromEntries(await Promise.all(names.map(async (n) => [n, await read(n)])));
  const settings = await getSettings();
  if (settings.notify) settings.notify = { ...settings.notify, telegramToken: settings.notify.telegramToken ? '***' : '' };
  res.setHeader('Content-Disposition', `attachment; filename="isd-travel-backup-${new Date().toISOString().slice(0, 10)}.json"`);
  res.json({ exportedAt: new Date().toISOString(), ...data, content: await getContent(), settings });
});

app.post('/api/admin/password', async (req, res) => {
  const a = await getAdmin();
  const cur = String(req.body.current || ''), next = String(req.body.next || '');
  if (!checkPw(cur, a)) return res.status(400).json({ error: 'wrong_password' });
  if (next.length < 10 || !/[A-Za-z]/.test(next) || !/\d/.test(next)) return res.status(400).json({ error: 'too_short' });
  await write('admin', { ...a, username: clean(req.body.username, 60) || a.username, ...newHash(next) });
  await fs.unlink(path.join(STORE, 'admin-password.txt')).catch(() => {});
  db.sessionClear();
  res.json({ ok: true });
});

/* ---------------- الإنتاج: ملفات React ---------------- */
const dist = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(dist, { maxAge: PROD ? '7d' : 0, setHeaders: (res, p) => { if (p.endsWith('index.html')) res.setHeader('Cache-Control', 'no-cache'); } }));
app.get(/^\/(?!api).*/, (_req, res, next) => res.sendFile(path.join(dist, 'index.html'), (err) => err && next()));

// لا نكشف تفاصيل الأخطاء للزوار
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'too_large' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'invalid' });
  res.status(500).json({ error: 'server_error' });
});

// حساب المالك يُنشأ فقط بعد نجاح تشغيل الخادم (حتى لا تتعارض نسختان)
app.listen(PORT, process.env.HOST || '0.0.0.0', async () => {
  console.log(`ISD TRAVEL server on http://localhost:${PORT}`);
  await getAdmin();
  // نسخة احتياطية عند التشغيل ثم كل 24 ساعة (يُحتفظ بآخر 14 نسخة)
  runBackup().catch((e) => console.warn('Backup:', e.message));
  setInterval(() => runBackup().catch((e) => console.warn('Backup:', e.message)), 24 * 60 * 60 * 1000);
})
  .on('error', (e) => {
    if (e.code === 'EADDRINUSE') console.error(`\n❌ المنفذ ${PORT} مستعمل: الخادم يعمل في نافذة أخرى. أغلقها ثم أعد التشغيل.\n`);
    else console.error(e);
    process.exit(1);
  });
