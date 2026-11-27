import { useState } from 'react';
import { api } from '../api.js';
import Icon from './Icon.jsx';

// آراء العملاء — تظهر فقط الآراء التي وافق عليها المالك من لوحة الإدارة
export default function Reviews({ t, lang, data }) {
  const r = t.reviews;
  const list = data.reviews || [];
  const avg = list.length ? (list.reduce((s, x) => s + x.rating, 0) / list.length).toFixed(1) : null;
  const [f, setF] = useState({ name: '', trip: '', comment: '', bookingRef: '', rating: 5, website: '' });
  const [state, setState] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function send(e) {
    e.preventDefault();
    try { await api.review(f); setState('ok'); setF({ name: '', trip: '', comment: '', bookingRef: '', rating: 5 }); }
    catch { setState('err'); }
  }

  const date = (d) => new Date(d).toLocaleDateString(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-FR' : 'en-GB', { month: 'long', year: 'numeric' });

  return (
    <section className="band band--tint" id="reviews">
      <div className="container reviews">
        <div>
          <div className="sec-head">
            <h2>{r.title}</h2>
            <p>{r.sub}</p>
          </div>
          {avg && (
            <div className="reviews__avg">
              <b>{avg}</b>
              <div><Stars n={Math.round(avg)} /><small>{r.avg} · {list.length} {r.count}</small></div>
            </div>
          )}
          {list.length === 0 ? (
            <p className="reviews__empty"><Icon name="star" size={20} /> {r.empty}</p>
          ) : (
            <div className="reviews__list">
              {list.slice(0, 6).map((x) => (
                <figure key={x.id} className="review card">
                  <Stars n={x.rating} />
                  <blockquote>{x.comment}</blockquote>
                  <figcaption>
                    <span className="review__avatar">{x.name.slice(0, 1)}</span>
                    <span><b>{x.name}</b><small>{[x.trip, date(x.createdAt)].filter(Boolean).join(' · ')}</small></span>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>

        <form className="card form review-form" onSubmit={send}>
          <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website || ''} onChange={set('website')} />
          <h3>{r.write}</h3>
          <div className="field">
            <span>{r.rating} *</span>
            <div className="rate" role="radiogroup" aria-label={r.rating}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button type="button" key={n} role="radio" aria-checked={f.rating === n} aria-label={`${n}`}
                  className={n <= f.rating ? 'on' : ''} onClick={() => setF({ ...f, rating: n })}>★</button>
              ))}
            </div>
          </div>
          <div className="form__row">
            <label className="field"><span>{r.name} *</span><input required value={f.name} onChange={set('name')} /></label>
            <label className="field"><span>{r.trip}</span><input value={f.trip} onChange={set('trip')} /></label>
          </div>
          <label className="field"><span>{r.comment} *</span><textarea required rows="4" value={f.comment} onChange={set('comment')} /></label>
          <label className="field"><span>{r.bookingRef}</span><input dir="ltr" value={f.bookingRef} onChange={set('bookingRef')} placeholder="ISD-..." /></label>
          <button className="btn btn--primary">{r.send}</button>
          {state === 'ok' && <p className="ok">{r.sent}</p>}
          {state === 'err' && <p className="err">{t.form.server}</p>}
        </form>
      </div>
    </section>
  );
}

export function Stars({ n }) {
  return <span className="stars-row" aria-label={`${n}/5`}>{'★'.repeat(n)}<span>{'★'.repeat(5 - n)}</span></span>;
}
