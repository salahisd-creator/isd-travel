import { CONTACT } from '../i18n.js';
import Icon from './Icon.jsx';

// كل وسائل التواصل في مكان واحد — عدّل الروابط في CONTACT داخل i18n.js
// يقبل فقط روابط آمنة (https / mailto / tel) — يمنع روابط javascript:
const safe = (href) => (/^(https:\/\/|mailto:|tel:)/i.test(String(href || '')) ? href : '');

export function channelList() {
  return [
    ['whatsapp', `https://wa.me/${CONTACT.whatsapp}`, '#25D366'],
    ['gmail', `mailto:${CONTACT.email}`, '#EA4335'],
    ['phone', `tel:${CONTACT.phone.replace(/\s/g, '')}`, '#2F86D6'],
    ['facebook', CONTACT.facebook, '#1877F2'],
    ['instagram', CONTACT.instagram, '#E1306C'],
    ['tiktok', CONTACT.tiktok, '#111111'],
    ['telegram', CONTACT.telegram, '#229ED9']
  ].map(([k, href, color]) => [k, safe(href), color]).filter(([, href]) => href);
}

const ICON = { whatsapp: 'whatsapp', gmail: 'mail', phone: 'phone', facebook: 'facebook', instagram: 'instagram', tiktok: 'tiktok', telegram: 'telegram' };

export default function Channels({ t, variant = '' }) {
  return (
    <div className={`channels ${variant ? `channels--${variant}` : ''}`}>
      <p className="channels__title">{t.channels.title}</p>
      <div className="channels__row">
        {channelList().map(([k, href, color]) => (
          <a key={k} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer"
            className="channel" style={{ '--brand': color }} aria-label={t.channels[k]}>
            <span className="channel__icon"><Icon name={ICON[k]} size={20} /></span>
            <span className="channel__label">{t.channels[k]}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

// شريط سفلي للهاتف: أهم الأزرار تحت الإبهام
export function MobileBar({ t }) {
  const items = [
    ['#top', 'home', t.bar.home], ['#search', 'search', t.bar.book], ['#visa', 'visa', t.bar.visa], ['#track', 'ticket', t.bar.track]
  ];
  return (
    <nav className="mbar" aria-label="mobile">
      {items.map(([href, ic, label]) => (
        <a key={href} href={href}><Icon name={ic} size={22} /><span>{label}</span></a>
      ))}
      <a className="mbar__wa" href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={22} /><span>{t.bar.chat}</span></a>
    </nav>
  );
}

// زر واتساب العائم + زر الرجوع للأعلى
export function FloatingButtons({ t }) {
  return (
    <div className="floats">
      <a className="float float--wa" href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noreferrer" aria-label={t.channels.whatsapp}>
        <Icon name="whatsapp" size={28} />
      </a>
      <a className="float float--top" href="#top" aria-label="top"><Icon name="arrowUp" size={22} /></a>
    </div>
  );
}
