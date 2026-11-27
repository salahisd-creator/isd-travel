import { useState } from 'react';
import { api } from '../api.js';
import { CONTACT, photo } from '../i18n.js';
import Icon from './Icon.jsx';
import Channels from './Channels.jsx';
import Visa from './Visa.jsx';
import Reviews from './Reviews.jsx';

function Head({ title, sub, light }) {
  return (
    <div className={`sec-head ${light ? 'sec-head--light' : ''}`}>
      <h2>{title}</h2>
      {sub && <p>{sub}</p>}
    </div>
  );
}

export default function Sections(props) {
  return (
    <>
      <Destinations {...props} />
      <Deals {...props} />
      <Visa {...props} />
      <Hotels {...props} />
      <Steps {...props} />
      <Activities {...props} />
      <Services {...props} />
      <Why {...props} />
      <Reviews {...props} />
      <Faq {...props} />
      <Contact {...props} />
    </>
  );
}

function Destinations({ t, lang, fmt, data, openBooking }) {
  const [cat, setCat] = useState('all');
  const list = data.destinations.filter((d) => cat === 'all' || d.cat === cat);
  return (
    <section className="band" id="destinations">
      <div className="container">
        <Head title={t.sec.dest} sub={t.sec.destSub} />
        <div className="filters">
          {Object.entries(t.cats).map(([k, v]) => (
            <button key={k} className={`chip ${cat === k ? 'on' : ''}`} onClick={() => setCat(k)}>{v}</button>
          ))}
        </div>
        <div className="grid grid--dest">
          {list.map((d, i) => (
            <button key={d.id} className={`dest ${i === 0 && cat === 'all' ? 'dest--big' : ''}`}
              style={{ '--c1': d.colors[0], '--c2': d.colors[1] }}
              onClick={() => openBooking({ type: 'packages', to: d.name[lang] })}>
              <img className="dest__img" src={photo(d.img, i === 0 ? 1400 : 800)} alt={d.name[lang]} loading="lazy" />
              <span className="dest__shade" />
              <span className="dest__info">
                <strong>{d.name[lang]}</strong>
                <span><Icon name="pin" size={15} /> {d.country[lang]}</span>
              </span>
              <span className="dest__price">{t.from} {fmt(d.price)}</span>
            </button>
          ))}
        </div>
        <p className="note">{t.credit}</p>
      </div>
    </section>
  );
}

function Deals({ t, lang, fmt, data, openBooking }) {
  const dest = (id) => data.destinations.find((d) => d.id === id);
  return (
    <section className="band band--blue" id="deals">
      <div className="container">
        <Head title={t.sec.deals} sub={t.sec.dealsSub} light />
        <div className="grid grid--3 rail">
          {data.deals.map((d) => (
            <article key={d.id} className="deal">
              {dest(d.toId) && <img className="deal__img" src={photo(dest(d.toId).img, 500)} alt="" loading="lazy" />}
              <div className="deal__body">
                <div className="deal__route" dir="ltr">
                  <span>{d.from}</span>
                  <span className="deal__line"><Icon name="plane" size={18} /></span>
                  <span>{d.to}</span>
                </div>
                <p className="deal__city">{dest(d.toId)?.name[lang]}</p>
                <p className="deal__meta">{t.roundTrip} · {d.airline}</p>
                <div className="card__foot">
                  <span><small>{t.from}</small> <b className="price">{fmt(d.price)}</b></span>
                  <button className="btn btn--white btn--sm" onClick={() => openBooking({ type: 'flights', from: d.from, to: d.to })}>{t.book}</button>
                </div>
              </div>
            </article>
          ))}
        </div>
        <p className="note note--light">{t.sample}</p>
      </div>
    </section>
  );
}

function Hotels({ t, lang, fmt, data, openBooking }) {
  const city = (id) => data.destinations.find((d) => d.id === id);
  return (
    <section className="band" id="hotels">
      <div className="container">
        <Head title={t.sec.hotels} sub={t.sec.hotelsSub} />
        <div className="grid grid--3 rail">
          {data.hotels.map((h) => {
            const c = city(h.city);
            return (
              <article key={h.id} className="hotel card">
                <div className="hotel__img">
                  <img src={photo(h.img, 700)} alt={h.name[lang]} loading="lazy" />
                  <span className="stars" aria-label={`${h.stars} stars`}>{'★'.repeat(h.stars)}</span>
                </div>
                <div className="hotel__body">
                  <h3>{h.name[lang]}</h3>
                  <p className="muted"><Icon name="pin" size={15} /> {c?.name[lang]}, {c?.country[lang]}</p>
                  <div className="card__foot">
                    <span><small>{t.from}</small> <b className="price">{fmt(h.price)}</b> <small>{t.perNight}</small></span>
                    <button className="btn btn--primary btn--sm" onClick={() => openBooking({ type: 'hotels', to: c?.name[lang] })}>{t.book}</button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Steps({ t }) {
  return (
    <section className="band band--tint">
      <div className="container">
        <Head title={t.steps.title} />
        <ol className="steps">
          {t.steps.list.map(([ic, title, text], i) => (
            <li key={title}>
              <span className="steps__n">{i + 1}</span>
              <span className="steps__icon"><Icon name={ic} size={24} /></span>
              <h3>{title}</h3>
              <p className="muted">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Activities({ t, lang, fmt, data, openBooking }) {
  const city = (id) => data.destinations.find((d) => d.id === id)?.name[lang] || '';
  return (
    <section className="band" id="activities">
      <div className="container">
        <Head title={t.sec.acts} sub={t.sec.actsSub} />
        <div className="grid grid--3 rail">
          {data.activities.map((a) => (
            <article key={a.id} className="act card">
              <div className="act__img">
                <img src={photo(a.img, 600)} alt={a.name[lang]} loading="lazy" />
                <span className="act__time"><Icon name="ticket" size={14} /> {a.hours} {t.hours}</span>
              </div>
              <div className="act__body">
                <h3>{a.name[lang]}</h3>
                <p className="muted"><Icon name="pin" size={15} /> {city(a.city)}</p>
                <div className="card__foot">
                  <span><small>{t.from}</small> <b className="price">{fmt(a.price)}</b> <small>{t.perPerson}</small></span>
                  <button className="btn btn--ghost btn--sm" onClick={() => openBooking({ type: 'activities', to: city(a.city) })}>{t.book}</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Services({ t }) {
  return (
    <section className="band band--tint" id="services">
      <div className="container">
        <Head title={t.sec.services} sub={t.sec.servicesSub} />
        <div className="grid grid--3 rail">
          {t.services.map(([ic, title, text]) => (
            <article key={title} className="svc">
              <span className="svc__icon"><Icon name={ic} size={26} /></span>
              <h3>{title}</h3>
              <p className="muted">{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Why({ t }) {
  return (
    <section className="band band--navy">
      <div className="container why-wrap">
        <img className="why__logo" src="/brand/logo-full.png" alt="ISD TRAVEL" loading="lazy" />
        <div>
          <Head title={t.sec.why} light />
          <div className="grid grid--2">
            {t.why.map(([ic, title, text]) => (
              <div key={title} className="why">
                <span className="why__icon"><Icon name={ic} size={24} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Faq({ t, lang, data }) {
  const [open, setOpen] = useState(0);
  return (
    <section className="band" id="faq">
      <div className="container container--narrow">
        <Head title={t.sec.faq} />
        <div className="faq">
          {data.faqs.map((f, i) => (
            <div key={i} className={`faq__item ${open === i ? 'open' : ''}`}>
              <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
                {f.q[lang]}<Icon name="chevron" size={20} />
              </button>
              {open === i && <p>{f.a[lang]}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact({ t, lang }) {
  const [f, setF] = useState({ name: '', email: '', phone: '', message: '', website: '' });
  const [state, setState] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function send(e) {
    e.preventDefault();
    try { await api.contact(f); setState('ok'); setF({ name: '', email: '', phone: '', message: '' }); }
    catch { setState('err'); }
  }

  return (
    <section className="band band--blue" id="contact">
      <div className="container contact">
        <div>
          <Head title={t.sec.contact} sub={t.sec.contactSub} light />
          <ul className="contact__list">
            <li><Icon name="phone" /><a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`} dir="ltr">{CONTACT.phone}</a></li>
            <li><Icon name="mail" /><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
            <li><Icon name="globe" /><span dir="ltr">{CONTACT.website}</span></li>
            <li><Icon name="pin" /><span>{CONTACT.address[lang]}</span></li>
          </ul>
          <Channels t={t} variant="light" />
        </div>
        <form className="card form" onSubmit={send}>
          <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website || ''} onChange={set('website')} />
          <label className="field"><span>{t.form.name} *</span><input required value={f.name} onChange={set('name')} /></label>
          <div className="form__row">
            <label className="field"><span>{t.form.email} *</span><input required type="email" value={f.email} onChange={set('email')} /></label>
            <label className="field"><span>{t.form.phone}</span><input type="tel" value={f.phone} onChange={set('phone')} /></label>
          </div>
          <label className="field"><span>{t.form.message} *</span><textarea required rows="4" value={f.message} onChange={set('message')} /></label>
          <button className="btn btn--primary">{t.form.send}</button>
          {state === 'ok' && <p className="ok">{t.form.sent}</p>}
          {state === 'err' && <p className="err">{t.form.error}</p>}
        </form>
      </div>
    </section>
  );
}
