import { useState } from 'react';
import { api } from '../api.js';
import { CONTACT, LANGS, CURRENCIES } from '../i18n.js';
import Logo from './Logo.jsx';
import Icon from './Icon.jsx';
import { channelList } from './Channels.jsx';

const ICON = { whatsapp: 'whatsapp', gmail: 'mail', phone: 'phone', facebook: 'facebook', instagram: 'instagram', tiktok: 'tiktok', telegram: 'telegram' };

export default function Footer({ t, lang, setLang, currency, setCurrency }) {
  const [email, setEmail] = useState('');
  const [hp, setHp] = useState('');
  const [ok, setOk] = useState('');

  async function sub(e) {
    e.preventDefault();
    try { await api.newsletter(email, hp); setOk('ok'); setEmail(''); } catch { setOk('err'); }
  }

  return (
    <footer className="footer">
      <div className="container">
        <form className="news" onSubmit={sub}>
          <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)} />
          <img src="/brand/logo-mark.png" alt="" width="56" height="56" />
          <h3>{t.news.title}</h3>
          <div className="news__row">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t.news.ph} />
            <button className="btn btn--white">{t.news.btn}</button>
          </div>
          {ok === 'ok' && <p className="ok">{t.news.ok}</p>}
          {ok === 'err' && <p className="err">{t.form.error}</p>}
        </form>

        <div className="footer__grid">
          <div>
            <Logo variant="full" />
            <p className="footer__about">{t.footer.about}</p>
          </div>
          <div>
            <h4>{t.footer.company}</h4>
            <a href="#about">{t.footer.aboutUs}</a>
            <a href="#services">{t.nav.services}</a>
            <a href="#visa">{t.nav2.visa}</a>
            <a href="#terms">{t.footer.terms}</a>
            <a href="#privacy">{t.footer.privacy}</a>
            <a href="#refund">{t.refundLink}</a>
          </div>
          <div>
            <h4>{t.footer.help}</h4>
            <a href="#faq">{t.footer.faq}</a>
            <a href="#track"><Icon name="search" size={15} /> {t.footer.findTrip}</a>
            <a href="#contact">{t.nav.contact}</a>
            <a href="#reviews">{t.nav2.reviews}</a>
            <a href="#admin" className="footer__owner"><Icon name="lock" size={15} /> {t.nav2.owner}</a>
          </div>
          <div>
            <h4>{t.footer.contact}</h4>
            <p dir="ltr" className="footer__phone">{CONTACT.phone}</p>
            <p>{CONTACT.email}</p>
            <p className="footer__muted">{CONTACT.address[lang]}</p>
            {CONTACT.license && <p className="footer__license"><Icon name="shield" size={15} /> {t.licenseLabel}: <span dir="ltr">{CONTACT.license}</span></p>}
            <div className="footer__sel">
              <select value={lang} onChange={(e) => setLang(e.target.value)} aria-label={t.footer.lang}>
                {LANGS.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
              </select>
              <select value={currency} onChange={(e) => setCurrency(e.target.value)} aria-label={t.footer.currency}>
                {Object.keys(CURRENCIES).map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* شريط التواصل السفلي مثل أسفل الشعار */}
        <div className="footer__strip">
          <a href={`mailto:${CONTACT.email}`}><Icon name="mail" size={16} />{CONTACT.email}</a>
          <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`} dir="ltr"><Icon name="phone" size={16} />{CONTACT.phone}</a>
          <a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={16} />WhatsApp</a>
          <span dir="ltr"><Icon name="globe" size={16} />{CONTACT.website}</span>
        </div>
        <div className="footer__social">
          {channelList().map(([k, href, color]) => (
            <a key={k} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" style={{ '--brand': color }} aria-label={t.channels[k]}>
              <Icon name={ICON[k]} size={20} />
            </a>
          ))}
        </div>
        <p className="footer__copy">© {new Date().getFullYear()} ISD TRAVEL — Global Navigation Experts. {t.footer.rights}</p>
      </div>
    </footer>
  );
}
