// اتصال لوحة الإدارة بالخادم (مع رمز الدخول)
const KEY = 'isd-admin-token';
export const getToken = () => { try { return sessionStorage.getItem(KEY) || ''; } catch { return ''; } };
export const setToken = (t) => { try { t ? sessionStorage.setItem(KEY, t) : sessionStorage.removeItem(KEY); } catch { /* ignore */ } };

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

async function req(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api/admin${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  if (res.status === 401 && path !== '/login') { setToken(''); onUnauthorized(); throw new Error('unauthorized'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'request_failed'), { code: data.error, status: res.status });
  return data;
}

export const admin = {
  login: (username, password) => req('/login', { method: 'POST', body: { username, password } }),
  logout: () => req('/logout', { method: 'POST' }).catch(() => {}),
  me: () => req('/me'),
  stats: () => req('/stats'),
  list: (name) => req(`/list/${name}`),
  patch: (name, id, body) => req(`/list/${name}/${id}`, { method: 'PATCH', body }),
  remove: (name, id) => req(`/list/${name}/${id}`, { method: 'DELETE' }),
  content: () => req('/content'),
  saveContent: (section, list) => req(`/content/${section}`, { method: 'PUT', body: list }),
  resetContent: () => req('/content/reset', { method: 'POST' }),
  settings: () => req('/settings'),
  saveSettings: (body) => req('/settings', { method: 'PUT', body }),
  password: (body) => req('/password', { method: 'POST', body }),
  testNotify: () => req('/notify/test', { method: 'POST' }),
  backups: () => req('/backups'),
  backupNow: () => req('/backups', { method: 'POST' }),
  exportAll: async () => {
    const res = await fetch('/api/admin/export', { headers: { Authorization: `Bearer ${getToken()}` } });
    if (!res.ok) throw new Error('export_failed');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(await res.blob());
    a.download = `isd-travel-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
  },
  receipt: async (file) => {
    const res = await fetch(`/api/admin/receipt/${encodeURIComponent(file)}`, { headers: { Authorization: `Bearer ${getToken()}` } });
    if (!res.ok) throw new Error('not_found');
    return URL.createObjectURL(await res.blob());
  }
};

// تصدير CSV
export function downloadCSV(name, rows, cols) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = '﻿' + [cols.map((c) => esc(c.label)).join(','), ...rows.map((r) => cols.map((c) => esc(c.csv ? c.csv(r) : r[c.key])).join(','))].join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
}

export const fmtDate = (d, time = true) => d ? new Date(d).toLocaleString('ar-DZ', time
  ? { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }
  : { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';

export const waLink = (phone) => {
  let p = String(phone || '').replace(/[^\d]/g, '');
  if (p.startsWith('0')) p = '213' + p.slice(1);
  return `https://wa.me/${p}`;
};

// تسميات عربية
export const LABELS = {
  type: { flights: 'طيران', hotels: 'فندق', packages: 'طيران + فندق', activities: 'نشاط' },
  payment: { '': 'غير محدد', agency: 'في الوكالة', baridimob: 'BaridiMob', ccp: 'CCP', paypal: 'PayPal', redotpay: 'RedotPay', binance: 'Binance' },
  bookingStatus: {
    new: ['جديد', 'blue'], payment_to_verify: ['دفع للتحقق', 'amber'], payment_verified: ['تم التحقق من الدفع', 'teal'],
    confirmed: ['مؤكد', 'green'], ticketed: ['تم إصدار التذكرة', 'purple'], completed: ['مكتمل', 'gray'], cancelled: ['ملغى', 'red']
  },
  visaStatus: {
    new: ['جديد', 'blue'], in_progress: ['قيد المعالجة', 'amber'], appointment_booked: ['تم حجز الموعد', 'teal'],
    submitted: ['أودع الملف', 'purple'], approved: ['مقبولة', 'green'], rejected: ['مرفوضة', 'red'], cancelled: ['ملغى', 'gray']
  },
  paymentColor: { agency: 'blue', baridimob: 'amber', ccp: 'amber', paypal: 'blue', redotpay: 'red', binance: 'amber' },
  reviewStatus: { pending: ['بانتظار المراجعة', 'amber'], approved: ['منشور', 'green'], hidden: ['مخفي', 'gray'] },
  cabin: { economy: 'اقتصادية', premium: 'اقتصادية مميزة', business: 'رجال الأعمال', first: 'الأولى' }
};
