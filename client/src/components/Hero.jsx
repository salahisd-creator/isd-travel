import { useEffect, useRef, useState } from 'react';
import { CONTACT } from '../i18n.js';
import { FROM_AIRPORTS, TO_AIRPORTS, GROUPS, PICK, placeLabel } from '../places.js';
import Icon from './Icon.jsx';

const today = () => new Date().toISOString().slice(0, 10);
const plus = (d) => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);

export default function Hero({ t, lang, fmt, data, openBooking }) {
  const [tab, setTab] = useState('flights');
  const [trip, setTrip] = useState('round');
  const [form, setForm] = useState({ from: 'ALG', to: '', depart: plus(14), ret: plus(21), travellers: 1, cabin: 'economy' });
  const [results, setResults] = useState(null);
  const video = useRef(null);
  const phone = Math.min(window.innerWidth, window.screen?.width || 9999) < 700;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  // إيقاف الفيديو لمن يفضّل تقليل الحركة
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) video.current?.pause();
  }, []);

  const tabs = [['flights', 'plane'], ['hotels', 'bed'], ['packages', 'map'], ['activities', 'ticket']];
  const destName = (id) => data.destinations.find((d) => d.id === id)?.name[lang] || id;

  // البحث يتم في المتصفح مباشرة
  function submit(e) {
    e.preventDefault();
    const type = tab === 'hotels' ? 'hotels' : tab === 'activities' ? 'activities' : 'flights';
    const q = form.to.trim().toLowerCase();
    const source = type === 'hotels' ? data.hotels : type === 'activities' ? data.activities : data.deals;
    const match = (d) => {
      if (!q) return true;
      const dest = data.destinations.find((x) => x.id === (d.toId || d.city));
      const names = dest ? [dest.id, ...Object.values(dest.name), ...Object.values(dest.country)] : [];
      return [d.to, ...names].filter(Boolean).some((n) => n.toLowerCase().includes(q));
    };
    let items = source.filter(match);
    // في الطيران: عروض مطار الانطلاق المختار أولاً (وإن لم توجد نعرض الباقي)
    if (type === 'flights') {
      const same = items.filter((d) => d.from === form.from);
      if (same.length) items = same;
    }
    setResults({ type, items });
  }

  return (
    <section className="hero">
      {/* الحاسوب: الفيديو خلفية خلف الكتابة */}
      {!phone && (
        <div className="hero__media" aria-hidden="true">
          <video ref={video} src="/media/hero.mp4" poster="/media/hero-poster.jpg" autoPlay muted loop playsInline preload="auto" />
          <div className="hero__shade" />
        </div>
      )}

      <div className="container hero__inner">
        <div className="hero__copy">
          <img className="hero__badge" src="/brand/logo-mark.png" alt="" width="64" height="64" />
          <p className="kicker"><span className="dot" />{t.hero.kicker}</p>
          <h1>{t.hero.title}</h1>
          <p className="hero__sub">{t.hero.sub}</p>
          {/* الهاتف: الفيديو كاملاً وواضحاً في إطار، بدون قص */}
          {phone && (
            <div className="hero__clip" aria-hidden="true">
              <video ref={video} src="/media/hero-mobile.mp4" poster="/media/hero-poster-mobile.jpg" autoPlay muted loop playsInline preload="metadata" />
            </div>
          )}
          <div className="hero__ctas">
            <a className="btn btn--white" href="#destinations">{t.hero.cta}<Icon name="arrow" size={18} className="flip-rtl" /></a>
            <a className="btn btn--outline-white" href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noreferrer">
              <Icon name="whatsapp" size={18} />{t.hero.cta2}
            </a>
          </div>
        </div>

        <form className="search" id="search" onSubmit={submit}>
          <div className="search__tabs" role="tablist">
            {tabs.map(([k, ic]) => (
              <button type="button" role="tab" aria-selected={tab === k} key={k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setForm((f) => ({ ...f, to: '' })); }}>
                <Icon name={ic} size={18} />{t.tabs[k]}
              </button>
            ))}
          </div>

          {(tab === 'flights' || tab === 'packages') && (
            <div className="search__opts">
              {Object.entries(t.trip).map(([k, v]) => (
                <label key={k} className={`chip ${trip === k ? 'on' : ''}`}>
                  <input type="radio" name="trip" checked={trip === k} onChange={() => setTrip(k)} />{v}
                </label>
              ))}
              <select value={form.cabin} onChange={set('cabin')} aria-label={t.f.cabin}>
                {Object.entries(t.cabin).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
          )}

          <div className="search__grid">
            {(tab === 'flights' || tab === 'packages') && (
              <Field label={t.f.from}>
                <select value={form.from} onChange={set('from')} required>
                  {FROM_AIRPORTS.map((a) => <option key={a.code} value={a.code}>{a[lang]} ({a.code})</option>)}
                </select>
              </Field>
            )}
            <Field label={tab === 'flights' || tab === 'packages' ? t.f.to : t.f.city}>
              {tab === 'flights' || tab === 'packages' ? (
                <select value={form.to} onChange={set('to')} required>
                  <option value="" disabled>{PICK[lang]}</option>
                  {Object.keys(GROUPS[lang]).map((g) => (
                    <optgroup key={g} label={GROUPS[lang][g]}>
                      {TO_AIRPORTS.filter((a) => a.group === g).map((a) => <option key={a.code} value={a.code}>{a[lang]} ({a.code})</option>)}
                    </optgroup>
                  ))}
                </select>
              ) : (
                <select value={form.to} onChange={set('to')} required>
                  <option value="" disabled>{PICK[lang]}</option>
                  {data.destinations.map((d) => <option key={d.id} value={d.id}>{d.name[lang]} — {d.country[lang]}</option>)}
                </select>
              )}
            </Field>
            <Field label={tab === 'hotels' ? t.f.checkin : tab === 'activities' ? t.f.date : t.f.depart}>
              <input type="date" dir="ltr" min={today()} value={form.depart} onChange={set('depart')} />
            </Field>
            {tab !== 'activities' && (trip !== 'oneway' || tab === 'hotels') && (
              <Field label={tab === 'hotels' ? t.f.checkout : t.f.ret}>
                <input type="date" dir="ltr" min={form.depart} value={form.ret} onChange={set('ret')} />
              </Field>
            )}
            <Field label={tab === 'hotels' ? t.f.guests : t.f.travellers}>
              <input type="number" min="1" max="9" value={form.travellers} onChange={set('travellers')} />
            </Field>
            <button className="btn btn--primary search__go">
              <Icon name="search" size={20} />{t.search}
            </button>
          </div>
        </form>

        <ul className="trust">
          {t.trust.map((x) => <li key={x}><Icon name="check" size={16} />{x}</li>)}
        </ul>
      </div>

      {results && (
        <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.target === e.currentTarget && setResults(null)}>
          <div className="modal__box">
            <div className="modal__head">
              <img src="/brand/logo-mark.png" alt="" width="36" height="36" />
              <h3>{t.results.title}</h3>
              <button className="icon-btn" onClick={() => setResults(null)} aria-label={t.results.close}><Icon name="close" /></button>
            </div>
            {results.items.length === 0 && <p className="muted">{t.results.none}</p>}
            <ul className="results">
              {results.items.map((r) => (
                <li key={r.id}>
                  <div>
                    <strong>{r.name ? r.name[lang] : `${r.from} → ${r.to}`}</strong>
                    <span className="muted">{r.airline || destName(r.city)}</span>
                  </div>
                  <div className="results__end">
                    <span className="price">{fmt(r.price)}</span>
                    <button className="btn btn--primary btn--sm" onClick={() => { setResults(null); openBooking({ ...form, type: tab, from: placeLabel(form.from, lang), to: r.to ? placeLabel(r.to, lang) : destName(r.city) }); }}>
                      {t.book}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <button className="btn btn--ghost" onClick={() => { setResults(null); openBooking({ ...form, type: tab, from: placeLabel(form.from, lang), to: tab === 'flights' || tab === 'packages' ? placeLabel(form.to, lang) : destName(form.to) }); }}>{t.results.request}</button>
            <p className="note">{t.sample}</p>
          </div>
        </div>
      )}
    </section>
  );
}

function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
