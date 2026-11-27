import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { LANGS, CURRENCIES, T, CONTACT, PAYMENT_ACCOUNTS } from './i18n.js';
import * as shared from '../../shared/data.js';
import { api } from './api.js';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Sections from './components/Sections.jsx';
import Footer from './components/Footer.jsx';
import BookingModal from './components/BookingModal.jsx';
import { FloatingButtons, MobileBar } from './components/Channels.jsx';
import Legal, { LEGAL_PAGES } from './components/Legal.jsx';
import Track from './components/Track.jsx';

const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));

// عند فتح الموقع: يبدأ دائماً من الأعلى
// (المتصفح لا يعيد موضع التمرير السابق، ورابط قسم مثل #contact لا ينقل الزائر عند الدخول)
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
const KEEP_HASH = ['admin', 'track', 'about', 'terms', 'privacy', 'refund'];
if (location.hash && !KEEP_HASH.includes(location.hash.slice(1))) {
  history.replaceState(null, '', location.pathname + location.search);
}
window.scrollTo(0, 0);

const saved = (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } };

// بيانات احتياطية في حال توقف الخادم
const FALLBACK = {
  destinations: shared.destinations, deals: shared.flightDeals, hotels: shared.hotels,
  activities: shared.activities, faqs: shared.faqs, visas: shared.visas, reviews: []
};

export default function App() {
  const [route, setRoute] = useState(() => location.hash);
  useEffect(() => {
    const on = () => setRoute(location.hash);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  if (route === '#admin') {
    return <Suspense fallback={<div className="admin-loading"><img src="/brand/logo-mark.png" alt="" width="72" /></div>}><AdminApp /></Suspense>;
  }
  return <Site route={route} setRoute={setRoute} />;
}

function Site({ route, setRoute }) {
  const [lang, setLang] = useState(() => saved('isd-lang', 'ar'));
  const [currency, setCurrency] = useState(() => saved('isd-cur', 'DZD'));
  const [data, setData] = useState(FALLBACK);
  const [booking, setBooking] = useState(null);

  const t = T[lang];
  const dir = LANGS.find((l) => l.code === lang).dir;

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    try { localStorage.setItem('isd-lang', lang); localStorage.setItem('isd-cur', currency); } catch { /* ignore */ }
  }, [lang, dir, currency]);

  // المحتوى من الخادم (ما يعدّله المالك من لوحة الإدارة)
  useEffect(() => {
    api.publicData().then((d) => {
      if (d.contact) Object.assign(CONTACT, d.contact);
      if (d.payments) Object.assign(PAYMENT_ACCOUNTS, d.payments);
      setData({ ...FALLBACK, ...d });
    }).catch(() => { /* نبقى على البيانات الاحتياطية */ });
  }, []);

  const fmt = useMemo(() => (eur) => {
    const c = CURRENCIES[currency];
    const n = Math.round(Number(eur) * c.rate).toLocaleString(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-FR' : 'en-US');
    return c.after ? `${n} ${c.symbol}` : `${c.symbol}${n}`;
  }, [currency, lang]);

  const ctx = { t, lang, setLang, currency, setCurrency, fmt, data, openBooking: setBooking };
  const page = route.replace('#', '');
  const legal = LEGAL_PAGES.includes(page);

  // بعد العودة من صفحة قانونية: الانتقال إلى القسم المطلوب
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return; }
    if (legal || !page || page === 'track') return;
    const id = setTimeout(() => document.getElementById(page)?.scrollIntoView({ behavior: 'smooth' }), 60);
    return () => clearTimeout(id);
  }, [page, legal]);

  const closeTrack = () => { history.replaceState(null, '', location.pathname); setRoute(''); };

  return (
    <div id="top">
      <Header {...ctx} />
      <main>
        {legal ? <Legal page={page} lang={lang} /> : <><Hero {...ctx} /><Sections {...ctx} /></>}
      </main>
      <Footer {...ctx} />
      <FloatingButtons t={t} />
      <MobileBar t={t} />
      {page === 'track' && <Track t={t} lang={lang} onClose={closeTrack} />}
      {booking && <BookingModal {...ctx} preset={booking} onClose={() => setBooking(null)} />}
    </div>
  );
}
