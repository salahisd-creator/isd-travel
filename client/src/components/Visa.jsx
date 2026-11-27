import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Icon from './Icon.jsx';

// قسم التأشيرات: الدول المتوفرة + الخدمات + نموذج الطلب
export default function Visa({ t, lang, fmt, data }) {
  const [req, setReq] = useState(null);
  const v = t.visa;
  return (
    <section className="band" id="visa">
      <div className="container">
        <div className="sec-head">
          <h2>{v.title}</h2>
          <p>{v.sub}</p>
        </div>

        <div className="visa-grid">
          {(data.visas || []).map((x) => (
            <article key={x.id} className={`visa card ${x.available ? '' : 'visa--off'}`}>
              <div className="visa__top">
                <span className="visa__code" dir="ltr">{x.code}</span>
                <span className={`badge ${x.available ? 'badge--ok' : 'badge--off'}`}>{x.available ? v.available : v.unavailable}</span>
              </div>
              <h3>{x.country[lang]}</h3>
              <p className="visa__kind">{v.kinds[x.kind] || x.kind}</p>
              <dl className="visa__meta">
                <div><dt>{v.days}</dt><dd dir="ltr">{x.days} {v.dayUnit}</dd></div>
                <div><dt>{v.fee}</dt><dd>{t.from} {fmt(x.price)}</dd></div>
              </dl>
              <button className="btn btn--primary btn--sm" disabled={!x.available} onClick={() => setReq(x)}>{v.request}</button>
            </article>
          ))}
        </div>

        <h3 className="visa__subtitle">{v.servicesTitle}</h3>
        <div className="grid grid--3 rail">
          {v.services.map(([ic, title, text]) => (
            <div key={title} className="vsvc">
              <span className="vsvc__icon"><Icon name={ic} size={22} /></span>
              <div><h4>{title}</h4><p className="muted">{text}</p></div>
            </div>
          ))}
        </div>
        <p className="note"><Icon name="alert" size={14} /> {v.note}</p>
      </div>
      {req && <VisaModal t={t} lang={lang} visa={req} visas={data.visas || []} onClose={() => setReq(null)} />}
    </section>
  );
}

function VisaModal({ t, lang, visa, visas, onClose }) {
  const v = t.visa;
  const [f, setF] = useState({ country: visa.id, service: v.services[0][1], travellers: 1, date: '', passport: '', name: '', phone: '', email: '', notes: '', website: '' });
  const [state, setState] = useState({ s: '', ref: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  async function send(e) {
    e.preventDefault();
    const c = visas.find((x) => x.id === f.country);
    setState({ s: 'busy' });
    try {
      const r = await api.visa({ ...f, country: c ? `${c.code} — ${c.country[lang]}` : f.country, lang });
      setState({ s: 'ok', ref: r.ref });
    } catch { setState({ s: 'err' }); }
  }

  return (
    <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal__box">
        <div className="modal__head">
          <img src="/brand/logo-mark.png" alt="" width="40" height="40" />
          <h3>{v.formTitle}</h3>
          <button className="icon-btn" onClick={onClose} aria-label={t.results.close}><Icon name="close" /></button>
        </div>
        {state.s === 'ok' ? (
          <div className="done">
            <span className="done__icon"><Icon name="check" size={32} /></span>
            <p className="big">{v.sent}</p>
            <p>{t.pay.yourRef} <b dir="ltr">{state.ref}</b></p>
            <p className="muted track-hint">{t.trackHint}</p>
            <button className="btn btn--primary" onClick={onClose}>{t.results.close}</button>
          </div>
        ) : (
          <form className="form" onSubmit={send}>
            <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website || ''} onChange={set('website')} />
            <div className="form__row">
              <label className="field"><span>{v.country}</span>
                <select value={f.country} onChange={set('country')}>
                  {visas.filter((x) => x.available).map((x) => <option key={x.id} value={x.id}>{x.country[lang]}</option>)}
                </select>
              </label>
              <label className="field"><span>{v.service}</span>
                <select value={f.service} onChange={set('service')}>
                  {v.services.map(([, title]) => <option key={title}>{title}</option>)}
                </select>
              </label>
            </div>
            <div className="form__row">
              <label className="field"><span>{v.date}</span><input type="date" dir="ltr" value={f.date} onChange={set('date')} /></label>
              <label className="field"><span>{t.f.travellers}</span><input type="number" min="1" max="20" value={f.travellers} onChange={set('travellers')} /></label>
            </div>
            <label className="field"><span>{v.passport}</span><input type="date" dir="ltr" value={f.passport} onChange={set('passport')} /></label>
            <label className="field"><span>{t.form.name} *</span><input required value={f.name} onChange={set('name')} /></label>
            <div className="form__row">
              <label className="field"><span>{t.form.phone} *</span><input required type="tel" value={f.phone} onChange={set('phone')} /></label>
              <label className="field"><span>{t.form.email}</span><input type="email" value={f.email} onChange={set('email')} /></label>
            </div>
            <label className="field"><span>{v.notes}</span><textarea rows="3" value={f.notes} onChange={set('notes')} /></label>
            <button className="btn btn--primary" disabled={state.s === 'busy'}>{t.form.send}</button>
            {state.s === 'err' && <p className="err">{t.form.server}</p>}
          </form>
        )}
      </div>
    </div>
  );
}
