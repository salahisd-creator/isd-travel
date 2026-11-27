import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { PAYMENT_ACCOUNTS } from '../i18n.js';
import Icon from './Icon.jsx';

const ONLINE = Object.keys(PAYMENT_ACCOUNTS);

export default function BookingModal({ t, preset, onClose }) {
  const [f, setF] = useState({
    type: preset.type || 'flights', from: preset.from || '', to: preset.to || '',
    depart: preset.depart || '', ret: preset.ret || '', travellers: preset.travellers || 1,
    cabin: preset.cabin || 'economy', name: '', phone: '', email: '', payment: 'agency', paymentRef: '', website: ''
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [state, setState] = useState({ s: '', msg: '', ref: '' });
  const [copied, setCopied] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const online = ONLINE.includes(f.payment);

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  function pick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setState({ s: 'err', msg: t.pay.tooLarge }); return; }
    setFile(file);
    setPreview(URL.createObjectURL(file));
    setState({ s: '', msg: '' });
  }

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* ignore */ }
  }

  async function send(e) {
    e.preventDefault();
    if (online && !file) { setState({ s: 'err', msg: t.pay.needReceipt }); return; }
    const fd = new FormData();
    Object.entries(f).forEach(([k, v]) => fd.append(k, v));
    fd.append('lang', document.documentElement.lang);
    if (online && file) fd.append('receipt', file);
    setState({ s: 'busy', msg: '' });
    try {
      const r = await api.booking(fd);
      setState({ s: 'ok', msg: '', ref: r.ref });
    } catch (err) {
      const code = err.data?.error;
      setState({ s: 'err', msg: code === 'receipt_required' ? t.pay.needReceipt : code === 'file_too_large' ? t.pay.tooLarge : code === 'upload_unavailable' || !code ? t.form.server : t.form.error });
    }
  }

  const methods = [['agency', t.pay.agency], ...ONLINE.map((k) => [k, PAYMENT_ACCOUNTS[k].label])];

  return (
    <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal__box modal__box--wide">
        <div className="modal__head">
          <img src="/brand/logo-mark.png" alt="" width="40" height="40" />
          <h3>{t.form.bookTitle} · {t.tabs[f.type] || ''}</h3>
          <button className="icon-btn" onClick={onClose} aria-label={t.results.close}><Icon name="close" /></button>
        </div>

        {state.s === 'ok' ? (
          <div className="done">
            <span className="done__icon"><Icon name="check" size={32} /></span>
            <p className="big">{t.form.bookSent}</p>
            {state.ref && <p>{t.pay.yourRef} <b dir="ltr">{state.ref}</b></p>}
            <p className="muted track-hint">{t.trackHint}</p>
            <button className="btn btn--primary" onClick={onClose}>{t.results.close}</button>
          </div>
        ) : (
          <form className="form" onSubmit={send}>
            <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website || ''} onChange={set('website')} />
            <div className="form__row">
              {f.type !== 'hotels' && f.type !== 'activities' && (
                <label className="field"><span>{t.f.from}</span><input value={f.from} onChange={set('from')} /></label>
              )}
              <label className="field"><span>{t.f.to}</span><input value={f.to} onChange={set('to')} /></label>
            </div>
            <div className="form__row">
              <label className="field"><span>{t.f.depart}</span><input type="date" dir="ltr" value={f.depart} onChange={set('depart')} /></label>
              <label className="field"><span>{t.f.travellers}</span><input type="number" min="1" max="9" value={f.travellers} onChange={set('travellers')} /></label>
            </div>
            <label className="field"><span>{t.form.name} *</span><input required value={f.name} onChange={set('name')} /></label>
            <div className="form__row">
              <label className="field"><span>{t.form.phone} *</span><input required type="tel" value={f.phone} onChange={set('phone')} /></label>
              <label className="field"><span>{t.form.email}</span><input type="email" value={f.email} onChange={set('email')} /></label>
            </div>

            <fieldset className="pay">
              <legend>{t.pay.title}</legend>
              <div className="pay__grid">
                {methods.map(([k, label]) => (
                  <label key={k} className={`pay__opt ${f.payment === k ? 'on' : ''}`}>
                    <input type="radio" name="payment" value={k} checked={f.payment === k} onChange={set('payment')} />
                    <span className="pay__dot" style={{ background: PAYMENT_ACCOUNTS[k]?.color || '#155A99' }}>
                      <Icon name={k === 'agency' ? 'cash' : 'card'} size={16} />
                    </span>
                    {label}
                  </label>
                ))}
              </div>

              {!online && <p className="muted pay__note">{t.pay.agencyNote}</p>}

              {online && (
                <div className="pay__online">
                  <div className="pay__account">
                    <span>{t.pay.sendTo}</span>
                    <b dir="ltr">{PAYMENT_ACCOUNTS[f.payment].value}</b>
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => copy(PAYMENT_ACCOUNTS[f.payment].value)}>
                      <Icon name="copy" size={16} />{copied ? t.pay.copied : t.pay.copy}
                    </button>
                  </div>

                  <div className="warn" role="alert">
                    <Icon name="alert" size={22} />
                    <div><strong>{t.pay.warnTitle}</strong><p>{t.pay.warn}</p></div>
                  </div>

                  <label className="upload">
                    <input type="file" accept="image/*" onChange={pick} />
                    {preview ? (
                      <><img src={preview} alt="" /><span className="btn btn--ghost btn--sm"><Icon name="upload" size={16} />{t.pay.change}</span></>
                    ) : (
                      <><Icon name="upload" size={30} /><b>{t.pay.receipt}</b><span className="btn btn--primary btn--sm">{t.pay.choose}</span></>
                    )}
                  </label>

                  <label className="field"><span>{t.pay.ref}</span><input dir="ltr" value={f.paymentRef} onChange={set('paymentRef')} /></label>
                </div>
              )}
            </fieldset>

            <button className="btn btn--primary" disabled={state.s === 'busy'}>{t.form.send}</button>
            {state.s === 'err' && <p className="err">{state.msg}</p>}
          </form>
        )}
      </div>
    </div>
  );
}
