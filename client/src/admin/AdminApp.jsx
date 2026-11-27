import { useEffect, useState } from 'react';
import { admin, getToken, setToken, setUnauthorizedHandler } from './adminApi.js';
import Icon from '../components/Icon.jsx';
import Dashboard from './Dashboard.jsx';
import Records from './Records.jsx';
import ContentEditor from './ContentEditor.jsx';
import Settings from './Settings.jsx';
import './admin.css';

const PAGES = [
  ['dashboard', 'لوحة القيادة', 'dashboard'],
  ['bookings', 'الحجوزات', 'ticket'],
  ['visas', 'طلبات التأشيرة', 'visa'],
  ['messages', 'الرسائل', 'inbox'],
  ['reviews', 'آراء العملاء', 'star'],
  ['newsletter', 'المشتركون', 'mail'],
  ['content', 'العروض والمحتوى', 'edit'],
  ['settings', 'الإعدادات', 'settings']
];

export default function AdminApp() {
  const [authed, setAuthed] = useState(!!getToken());
  const [user, setUser] = useState('');

  useEffect(() => {
    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'ar';
    document.title = 'لوحة الإدارة — ISD TRAVEL';
    setUnauthorizedHandler(() => setAuthed(false));
    return () => { document.title = 'ISD TRAVEL'; };
  }, []);

  useEffect(() => {
    if (authed) admin.me().then((m) => setUser(m.username)).catch(() => {});
  }, [authed]);

  if (!authed) return <Login onDone={() => setAuthed(true)} />;
  return <Shell user={user} onLogout={async () => { await admin.logout(); setToken(''); setAuthed(false); }} />;
}

function Login({ onDone }) {
  const [u, setU] = useState('admin');
  const [p, setP] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      const r = await admin.login(u, p);
      setToken(r.token);
      onDone();
    } catch (e) {
      setErr(e.code === 'too_many_attempts' ? 'محاولات كثيرة. انتظر 15 دقيقة ثم أعد المحاولة.'
        : e.code === 'bad_credentials' ? 'اسم المستخدم أو كلمة المرور غير صحيحة.'
        : 'تعذّر الاتصال بالخادم. تأكد أن الخادم يعمل (npm run dev).');
    } finally { setBusy(false); }
  }

  return (
    <div className="ad-login">
      <form className="ad-login__box" onSubmit={submit}>
        <img src="/brand/logo-full.png" alt="ISD TRAVEL" className="ad-login__logo" />
        <h1>دخول لوحة الإدارة</h1>
        <p className="ad-muted">خاص بمالك الوكالة فقط</p>
        <label className="ad-field"><span>اسم المستخدم</span><input autoComplete="username" value={u} onChange={(e) => setU(e.target.value)} required /></label>
        <label className="ad-field"><span>كلمة المرور</span><input type="password" autoComplete="current-password" value={p} onChange={(e) => setP(e.target.value)} required /></label>
        <button className="ad-btn ad-btn--gold" disabled={busy}><Icon name="lock" size={18} />{busy ? '...' : 'دخول'}</button>
        {err && <p className="ad-err">{err}</p>}
        <a href="#top" className="ad-back"><Icon name="arrow" size={16} /> العودة إلى الموقع</a>
      </form>
    </div>
  );
}

function Shell({ user, onLogout }) {
  const [page, setPage] = useState('dashboard');
  const [menu, setMenu] = useState(false);
  const [stats, setStats] = useState(null);

  const [alertMsg, setAlertMsg] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [statsErr, setStatsErr] = useState('');
  // manual = true عند الضغط على زر «تحديث» (يُظهر مؤشر التحميل)
  const refreshStats = (manual) => { const t0 = Date.now(); if (manual === true) setRefreshing(true); return admin.stats().then((st) => {
    setStats((prev) => {
      // تنبيه صوتي عند وصول حجز أو طلب تأشيرة جديد
      if (prev && (st.totals.bookings > prev.totals.bookings || st.totals.visas > prev.totals.visas)) {
        beep();
        setAlertMsg(st.totals.bookings > prev.totals.bookings ? 'وصل حجز جديد!' : 'وصل طلب تأشيرة جديد!');
        setTimeout(() => setAlertMsg(''), 8000);
      }
      return st;
    });
    setUpdatedAt(new Date());
    setStatsErr('');
  }).catch((e) => {
    if (e.message !== 'unauthorized') setStatsErr('تعذّر الاتصال بالخادم. تأكد أن الخادم يعمل (npm run dev) ثم أعد المحاولة.');
  }).finally(() => setTimeout(() => setRefreshing(false), Math.max(0, 600 - (Date.now() - t0)))); };
  useEffect(() => { refreshStats(); const id = setInterval(refreshStats, 20000); return () => clearInterval(id); }, []);
  useEffect(() => {
    const n = stats ? stats.totals.newBookings + stats.totals.toVerify + stats.totals.newVisas : 0;
    document.title = `${n ? `(${n}) ` : ''}لوحة الإدارة — ISD TRAVEL`;
  }, [stats]);

  const badge = {
    bookings: stats ? stats.totals.newBookings + stats.totals.toVerify : 0,
    visas: stats?.totals.newVisas, messages: stats?.totals.unread, reviews: stats?.totals.pendingReviews
  };
  const go = (p) => { setPage(p); setMenu(false); window.scrollTo(0, 0); };
  const title = PAGES.find((x) => x[0] === page)?.[1];

  return (
    <div className="ad">
      <aside className={`ad-side ${menu ? 'open' : ''}`}>
        <div className="ad-side__brand">
          <img src="/brand/logo-mark.png" alt="" width="44" height="44" />
          <div><b>ISD TRAVEL</b><small>لوحة الإدارة</small></div>
        </div>
        <nav>
          {PAGES.map(([k, label, ic]) => (
            <button key={k} className={page === k ? 'on' : ''} onClick={() => go(k)}>
              <Icon name={ic} size={19} /><span>{label}</span>
              {!!badge[k] && <em>{badge[k]}</em>}
            </button>
          ))}
        </nav>
        <div className="ad-side__foot">
          <a href="#top" target="_blank" rel="noreferrer"><Icon name="external" size={17} />عرض الموقع</a>
          <button onClick={onLogout}><Icon name="logout" size={17} />تسجيل الخروج</button>
        </div>
      </aside>
      {menu && <div className="ad-scrim" onClick={() => setMenu(false)} />}

      <div className="ad-main">
        <header className="ad-top">
          <button className="ad-burger" onClick={() => setMenu(true)} aria-label="القائمة"><Icon name="menu" size={22} /></button>
          <h1>{title}</h1>
          <div className="ad-top__user"><span className="ad-avatar">{(user || 'A').slice(0, 1).toUpperCase()}</span><span>{user}</span></div>
        </header>
        {alertMsg && <button className="ad-alert" onClick={() => { go('bookings'); setAlertMsg(''); }}><Icon name="ticket" size={18} />{alertMsg} اضغط للعرض</button>}
        <div className="ad-content">
          {page === 'dashboard' && <Dashboard stats={stats} go={go} refresh={() => refreshStats(true)} refreshing={refreshing} updatedAt={updatedAt} error={statsErr} />}
          {['bookings', 'visas', 'messages', 'reviews', 'newsletter'].includes(page) && <Records key={page} name={page} onChange={refreshStats} />}
          {page === 'content' && <ContentEditor />}
          {page === 'settings' && <Settings onLogout={onLogout} />}
        </div>
      </div>
    </div>
  );
}

function beep() {
  try {
    const C = window.AudioContext || window.webkitAudioContext;
    const ctx = new C();
    [0, 0.18].forEach((d, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = i ? 1046 : 784; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.15, ctx.currentTime + d); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + d + 0.25);
      o.start(ctx.currentTime + d); o.stop(ctx.currentTime + d + 0.26);
    });
  } catch { /* الصوت غير متاح */ }
}
