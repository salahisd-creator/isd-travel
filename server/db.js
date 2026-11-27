// قاعدة بيانات ISD TRAVEL — SQLite المدمجة في Node.js (لا تحتاج تثبيت أي برنامج)
// الملف: server/storage/isd.db
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const COLLECTIONS = ['bookings', 'visas', 'messages', 'reviews', 'newsletter'];
const KV_KEYS = ['content', 'settings', 'admin'];

export function openDb(storeDir) {
  fs.mkdirSync(storeDir, { recursive: true });
  const file = path.join(storeDir, 'isd.db');
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS records (
      id TEXT PRIMARY KEY,
      collection TEXT NOT NULL,
      created_at TEXT NOT NULL,
      data TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_records_coll ON records (collection, created_at DESC);
    CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, expires INTEGER NOT NULL);
  `);

  const q = {
    list: db.prepare('SELECT data FROM records WHERE collection = ? ORDER BY created_at DESC'),
    get: db.prepare('SELECT data FROM records WHERE collection = ? AND id = ?'),
    insert: db.prepare('INSERT INTO records (id, collection, created_at, data) VALUES (?, ?, ?, ?)'),
    update: db.prepare('UPDATE records SET data = ? WHERE collection = ? AND id = ?'),
    del: db.prepare('DELETE FROM records WHERE collection = ? AND id = ?'),
    count: db.prepare('SELECT COUNT(*) AS n FROM records WHERE collection = ?'),
    kvGet: db.prepare('SELECT value FROM kv WHERE key = ?'),
    kvSet: db.prepare('INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'),
    sAdd: db.prepare('INSERT INTO sessions (token_hash, expires) VALUES (?, ?)'),
    sGet: db.prepare('SELECT expires FROM sessions WHERE token_hash = ?'),
    sTouch: db.prepare('UPDATE sessions SET expires = ? WHERE token_hash = ?'),
    sDel: db.prepare('DELETE FROM sessions WHERE token_hash = ?'),
    sPurge: db.prepare('DELETE FROM sessions WHERE expires < ?'),
    sClear: db.prepare('DELETE FROM sessions')
  };
  const parse = (r) => JSON.parse(r.data);
  const sha = (t) => crypto.createHash('sha256').update(String(t)).digest('hex');

  const api = {
    file,
    list: (coll) => q.list.all(coll).map(parse),
    get: (coll, id) => { const r = q.get.get(coll, id); return r ? parse(r) : null; },
    count: (coll) => q.count.get(coll).n,
    insert(coll, entry) {
      const item = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...entry };
      q.insert.run(item.id, coll, item.createdAt, JSON.stringify(item));
      return item;
    },
    update(coll, id, patch) {
      const cur = api.get(coll, id);
      if (!cur) return null;
      const item = { ...cur, ...patch, id: cur.id, createdAt: cur.createdAt, updatedAt: new Date().toISOString() };
      q.update.run(JSON.stringify(item), coll, id);
      return item;
    },
    remove(coll, id) {
      const cur = api.get(coll, id);
      q.del.run(coll, id);
      return cur;
    },
    kvGet(key, fallback = null) { const r = q.kvGet.get(key); return r ? JSON.parse(r.value) : fallback; },
    kvSet(key, value) { q.kvSet.run(key, JSON.stringify(value)); },

    // جلسات الدخول: نحفظ بصمة الرمز فقط (لا الرمز نفسه)
    sessionCreate(token, ms) { q.sPurge.run(Date.now()); q.sAdd.run(sha(token), Date.now() + ms); },
    sessionValid(token, ms) {
      if (!token) return false;
      const h = sha(token), r = q.sGet.get(h);
      if (!r || r.expires < Date.now()) { q.sDel.run(h); return false; }
      q.sTouch.run(Date.now() + ms, h);
      return true;
    },
    sessionDelete(token) { q.sDel.run(sha(token)); },
    sessionClear() { q.sClear.run(); },

    // نسخة احتياطية متناسقة حتى أثناء العمل
    backupTo(dest) { db.exec(`VACUUM INTO '${dest.replace(/'/g, "''")}'`); },

    // نقل البيانات القديمة من ملفات JSON (مرة واحدة)
    migrateJson(storeDir) {
      const moved = [];
      for (const coll of COLLECTIONS) {
        const f = path.join(storeDir, `${coll}.json`);
        if (!fs.existsSync(f)) continue;
        let list = [];
        try { list = JSON.parse(fs.readFileSync(f, 'utf8')); } catch { list = []; }
        db.exec('BEGIN');
        try {
          for (const it of Array.isArray(list) ? list : []) {
            const item = { id: it.id || crypto.randomUUID(), createdAt: it.createdAt || new Date().toISOString(), ...it };
            if (!q.get.get(coll, item.id)) q.insert.run(item.id, coll, item.createdAt, JSON.stringify(item));
          }
          db.exec('COMMIT');
        } catch (e) { db.exec('ROLLBACK'); throw e; }
        fs.renameSync(f, `${f}.migrated`);
        moved.push(`${coll} (${list.length})`);
      }
      for (const key of KV_KEYS) {
        const f = path.join(storeDir, `${key}.json`);
        if (!fs.existsSync(f)) continue;
        try { if (!q.kvGet.get(key)) q.kvSet.run(key, fs.readFileSync(f, 'utf8')); } catch { /* ignore */ }
        fs.renameSync(f, `${f}.migrated`);
        moved.push(key);
      }
      return moved;
    }
  };
  return api;
}
