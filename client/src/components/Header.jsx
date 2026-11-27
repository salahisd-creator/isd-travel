import { useEffect, useState } from 'react';
import { LANGS, CURRENCIES } from '../i18n.js';
import Logo from './Logo.jsx';
import Icon from './Icon.jsx';

export default function Header({ t, lang, setLang, currency, setCurrency }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 10);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const links = [
    ['#deals', t.nav.flights], ['#hotels', t.nav.hotels], ['#visa', t.nav2.visa], ['#destinations', t.nav.packages],
    ['#activities', t.nav.activities], ['#reviews', t.nav2.reviews], ['#contact', t.nav.contact]
  ];

  return (
    <header className={`header ${scrolled ? 'header--scrolled' : ''}`}>
      <div className="container header__row">
        <Logo tagline={t.tagline} />
        <nav className={`nav ${open ? 'nav--open' : ''}`} aria-label="main">
          {links.map(([href, label]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
          ))}
          <div className="nav__mobile-tools">
            <LangCur {...{ lang, setLang, currency, setCurrency }} />
            <a className="btn btn--ghost btn--sm" href="#track" onClick={() => setOpen(false)}><Icon name="search" size={18} />{t.footer.findTrip}</a>
            <a className="btn btn--ghost btn--sm" href="#admin"><Icon name="lock" size={18} />{t.nav2.owner}</a>
          </div>
        </nav>
        <div className="header__tools">
          <LangCur {...{ lang, setLang, currency, setCurrency }} />
          <a className="btn btn--ghost btn--sm" href="#track"><Icon name="search" size={18} />{t.footer.findTrip}</a>
          <a className="btn btn--ghost btn--sm btn--icon" href="#admin" title={t.nav2.owner} aria-label={t.nav2.owner}><Icon name="lock" size={18} /></a>
          <button className="burger" aria-label="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            <Icon name={open ? 'close' : 'menu'} size={24} />
          </button>
        </div>
      </div>
    </header>
  );
}

function LangCur({ lang, setLang, currency, setCurrency }) {
  return (
    <div className="langcur">
      <div className="seg" role="group" aria-label="language">
        {LANGS.map((l) => (
          <button key={l.code} className={l.code === lang ? 'on' : ''} onClick={() => setLang(l.code)} aria-pressed={l.code === lang}>
            {l.code.toUpperCase()}
          </button>
        ))}
      </div>
      <select value={currency} onChange={(e) => setCurrency(e.target.value)} aria-label="currency">
        {Object.keys(CURRENCIES).map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
    </div>
  );
}
