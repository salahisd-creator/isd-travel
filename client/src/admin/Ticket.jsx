import { useEffect, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { LABELS, waLink, fmtDate } from './adminApi.js';
import { CONTACT } from '../i18n.js';

// نموذج إصدار التذكرة: المالك يملأ بيانات الرحلة ثم يحفظها في الحجز
export function TicketForm({ row, onSave, onClose }) {
  const t0 = row.ticket || {};
  const [f, setF] = useState({
    passengers: t0.passengers || row.name || '',
    airline: t0.airline || '', flight: t0.flight || '', pnr: t0.pnr || '', ticketNo: t0.ticketNo || '',
    from: t0.from || row.from || '', to: t0.to || row.to || '',
    departAt: t0.departAt || (row.depart ? `${row.depart}T10:00` : ''), arriveAt: t0.arriveAt || '',
    returnFlight: t0.returnFlight || '', returnAt: t0.returnAt || (row.ret ? `${row.ret}T10:00` : ''),
    cabin: t0.cabin || LABELS.cabin[row.cabin] || 'اقتصادية', baggage: t0.baggage || '23 kg',
    amount: t0.amount || '', currency: t0.currency || 'DZD', notes: t0.notes || ''
  });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try { await onSave({ ticket: { ...f, issuedAt: new Date().toISOString() }, status: 'ticketed' }); onClose(true); }
    finally { setBusy(false); }
  }

  const F = (k, label, props = {}) => (
    <label className="ad-field"><span>{label}</span><input value={f[k]} onChange={set(k)} {...props} /></label>
  );

  return (
    <div className="ad-drawer-wrap ad-center" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <form className="ad-modal" onSubmit={submit}>
        <div className="ad-drawer__head">
          <div><h3>إصدار التذكرة</h3><span className="ad-muted" dir="ltr">{row.ref}</span></div>
          <button type="button" className="ad-icon" onClick={() => onClose()} aria-label="إغلاق"><Icon name="close" /></button>
        </div>
        <label className="ad-field"><span>المسافرون (اسم في كل سطر) *</span>
          <textarea className="ad-textarea" rows="3" required value={f.passengers} onChange={set('passengers')} /></label>
        <div className="ad-form-grid">
          {F('airline', 'شركة الطيران *', { required: true })}
          {F('flight', 'رقم الرحلة (ذهاب) *', { required: true, dir: 'ltr', placeholder: 'TK 652' })}
          {F('pnr', 'رمز الحجز PNR *', { required: true, dir: 'ltr', placeholder: 'ABC123' })}
          {F('ticketNo', 'رقم التذكرة الإلكترونية', { dir: 'ltr', placeholder: '235-1234567890' })}
          {F('from', 'من *', { required: true })}
          {F('to', 'إلى *', { required: true })}
          {F('departAt', 'موعد الإقلاع *', { type: 'datetime-local', required: true })}
          {F('arriveAt', 'موعد الوصول', { type: 'datetime-local' })}
          {F('returnFlight', 'رقم رحلة العودة', { dir: 'ltr' })}
          {F('returnAt', 'موعد العودة', { type: 'datetime-local' })}
          {F('cabin', 'الدرجة')}
          {F('baggage', 'الأمتعة المسموحة')}
          {F('amount', 'المبلغ المدفوع', { type: 'number', min: 0, dir: 'ltr' })}
          <label className="ad-field"><span>العملة</span>
            <select value={f.currency} onChange={set('currency')}>{['DZD', 'EUR', 'USD', 'USDT'].map((c) => <option key={c}>{c}</option>)}</select></label>
        </div>
        <label className="ad-field"><span>ملاحظات للمسافر</span>
          <textarea className="ad-textarea" rows="2" value={f.notes} onChange={set('notes')} placeholder="مثال: الحضور إلى المطار قبل 3 ساعات" /></label>
        <div className="ad-quick">
          <button className="ad-btn ad-btn--gold" disabled={busy}><Icon name="ticket" size={18} />{row.ticket ? 'تحديث التذكرة' : 'إصدار التذكرة'}</button>
          <button type="button" className="ad-btn ad-btn--ghost" onClick={() => onClose()}>إلغاء</button>
        </div>
      </form>
    </div>
  );
}

const dt = (v) => v ? new Date(v).toLocaleString('fr-FR', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

// نص التذكرة لإرساله عبر واتساب
export function ticketText(row) {
  const k = row.ticket || {};
  return [
    '✈️ ISD TRAVEL — تأكيد الحجز / Confirmation',
    `المرجع / Réf: ${row.ref}`,
    `PNR: ${k.pnr}${k.ticketNo ? `  |  Ticket: ${k.ticketNo}` : ''}`,
    `المسافر / Passager: ${String(k.passengers || '').split('\n').filter(Boolean).join('، ')}`,
    `${k.airline} ${k.flight}: ${k.from} → ${k.to}`,
    `الإقلاع / Départ: ${dt(k.departAt)}`,
    k.returnAt ? `العودة / Retour: ${k.returnFlight || ''} ${dt(k.returnAt)}` : '',
    `الأمتعة / Bagages: ${k.baggage}`,
    k.notes ? `ملاحظة: ${k.notes}` : '',
    'رحلة سعيدة! / Bon voyage !'
  ].filter(Boolean).join('\n');
}

// التذكرة القابلة للطباعة (أو الحفظ PDF من نافذة الطباعة)
export function TicketView({ row, onClose, customer = false }) {
  const k = row.ticket || {};
  const pax = String(k.passengers || row.name || '').split('\n').map((x) => x.trim()).filter(Boolean);

  useEffect(() => {
    document.body.classList.add('tk-printing');
    const esc = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => { document.body.classList.remove('tk-printing'); window.removeEventListener('keydown', esc); };
  }, [onClose]);

  return (
    <div className="tk-wrap">
      <div className="tk-bar">
        <button className="ad-btn ad-btn--gold" onClick={() => window.print()}><Icon name="download" size={18} />{customer ? 'طباعة / PDF · Imprimer' : 'طباعة / حفظ PDF'}</button>
        {!customer && <a className="ad-btn ad-btn--wa" href={`${waLink(row.phone)}?text=${encodeURIComponent(ticketText(row))}`} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} />إرسال عبر واتساب</a>}
        {!customer && row.email && <a className="ad-btn ad-btn--ghost" href={`mailto:${row.email}?subject=${encodeURIComponent(`ISD TRAVEL — ${row.ref}`)}&body=${encodeURIComponent(ticketText(row))}`}><Icon name="mail" size={18} />إرسال بالبريد</a>}
        <button className="ad-btn ad-btn--ghost" onClick={onClose}><Icon name="close" size={18} />{customer ? 'إغلاق · Fermer' : 'إغلاق'}</button>
      </div>

      <article className="tk-sheet" dir="rtl">
        <header className="tk-head">
          <img src="/brand/logo-full.png" alt="ISD TRAVEL" />
          <div className="tk-head__txt">
            <h1>تأكيد الحجز · Confirmation de réservation</h1>
            <p>رقم الحجز · Réf. <b dir="ltr">{row.ref}</b></p>
            <p>تاريخ الإصدار · Émis le <b dir="ltr">{fmtDate(k.issuedAt || new Date())}</b></p>
          </div>
        </header>

        <section className="tk-codes">
          <div><small>رمز الحجز · PNR</small><b dir="ltr">{k.pnr || '—'}</b></div>
          <div><small>رقم التذكرة · N° de billet</small><b dir="ltr">{k.ticketNo || '—'}</b></div>
          <div><small>الدرجة · Classe</small><b>{k.cabin}</b></div>
          <div><small>الأمتعة · Bagages</small><b dir="ltr">{k.baggage}</b></div>
        </section>

        <section className="tk-pax">
          <small>المسافرون · Passagers</small>
          <ol>{pax.map((p) => <li key={p}>{p}</li>)}</ol>
        </section>

        <section className="tk-leg">
          <div className="tk-leg__tag">ذهاب · Aller</div>
          <div className="tk-leg__row" dir="ltr">
            <div><b>{k.from}</b><small>{dt(k.departAt)}</small></div>
            <div className="tk-leg__mid"><span>{k.airline}</span><i /><span>{k.flight}</span></div>
            <div><b>{k.to}</b><small>{dt(k.arriveAt)}</small></div>
          </div>
        </section>

        {(k.returnFlight || k.returnAt) && (
          <section className="tk-leg">
            <div className="tk-leg__tag">عودة · Retour</div>
            <div className="tk-leg__row" dir="ltr">
              <div><b>{k.to}</b><small>{dt(k.returnAt)}</small></div>
              <div className="tk-leg__mid"><span>{k.airline}</span><i /><span>{k.returnFlight}</span></div>
              <div><b>{k.from}</b><small>—</small></div>
            </div>
          </section>
        )}

        <section className="tk-info">
          <div><small>الزبون · Client</small><b>{row.name}</b><span dir="ltr">{row.phone}</span></div>
          <div><small>الدفع · Paiement</small><b>{LABELS.payment[row.payment || ''] || row.payment}</b>{k.amount && <span dir="ltr">{Number(k.amount).toLocaleString('fr-FR')} {k.currency}</span>}</div>
        </section>

        {k.notes && <p className="tk-notes">{k.notes}</p>}

        <footer className="tk-foot">
          <p>هذه الوثيقة تأكيد حجز صادر عن ISD TRAVEL. التذكرة الرسمية صادرة عن شركة الطيران برقم التذكرة ورمز الحجز أعلاه. يرجى الحضور إلى المطار قبل 3 ساعات من الإقلاع في الرحلات الدولية، مع جواز سفر ساري المفعول.</p>
          <p dir="ltr">Ce document confirme votre réservation auprès d'ISD TRAVEL. Le billet officiel est émis par la compagnie aérienne (voir PNR et numéro de billet).</p>
          <div className="tk-contact" dir="ltr"><span>{CONTACT.phone}</span><span>{CONTACT.email}</span><span>{CONTACT.website}</span></div>
        </footer>
      </article>
    </div>
  );
}
