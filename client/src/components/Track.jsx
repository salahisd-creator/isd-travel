import { lazy, Suspense, useEffect, useState } from 'react';
import { CONTACT } from '../i18n.js';
import Icon from './Icon.jsx';

// التذكرة تُحمَّل فقط عند الحاجة
const TicketView = lazy(() => import('../admin/Ticket.jsx').then(async (m) => { await import('../admin/admin.css'); return { default: m.TicketView }; }));

const TX = {
  ar: {
    title: 'ابحث عن حجزي', sub: 'أدخل رقم الحجز ورقم الهاتف الذي استعملته عند الطلب.', ref: 'رقم الحجز أو الطلب', phone: 'رقم الهاتف', go: 'بحث',
    notFound: 'لم نجد حجزاً بهذه المعلومات. تأكد من الرقم والهاتف.', many: 'محاولات كثيرة، حاول بعد 10 دقائق.', error: 'تعذّر الاتصال. حاول لاحقاً.',
    status: 'حالة الطلب', created: 'تاريخ الطلب', route: 'الرحلة', dates: 'التواريخ', travellers: 'المسافرون', payment: 'الدفع', country: 'البلد', service: 'الخدمة',
    ticket: 'عرض وتحميل التذكرة', noTicket: 'ستظهر تذكرتك هنا فور إصدارها.', help: 'تحتاج مساعدة؟', another: 'بحث آخر',
    steps: { booking: ['تم استلام الطلب', 'التحقق من الدفع', 'تأكيد الحجز', 'إصدار التذكرة'], visa: ['تم استلام الطلب', 'قيد المعالجة', 'حجز الموعد', 'إيداع الملف', 'القرار'] },
    st: { new: 'تم استلام طلبك', payment_to_verify: 'جارٍ التحقق من الدفع', payment_verified: 'تم التحقق من الدفع', confirmed: 'حجزك مؤكد', ticketed: 'تذكرتك جاهزة', completed: 'رحلة مكتملة', cancelled: 'ملغى', pending: 'قيد الانتظار', in_progress: 'ملفك قيد المعالجة', appointment_booked: 'تم حجز موعدك', submitted: 'تم إيداع ملفك', approved: 'تأشيرتك مقبولة', rejected: 'لم تُقبل التأشيرة' }
  },
  en: {
    title: 'Find my booking', sub: 'Enter your booking number and the phone number you used.', ref: 'Booking or request number', phone: 'Phone number', go: 'Search',
    notFound: 'No booking found with these details. Check the number and phone.', many: 'Too many attempts, try again in 10 minutes.', error: 'Connection failed. Try again later.',
    status: 'Status', created: 'Requested on', route: 'Trip', dates: 'Dates', travellers: 'Travellers', payment: 'Payment', country: 'Country', service: 'Service',
    ticket: 'View and download ticket', noTicket: 'Your ticket will appear here as soon as it is issued.', help: 'Need help?', another: 'New search',
    steps: { booking: ['Request received', 'Payment check', 'Booking confirmed', 'Ticket issued'], visa: ['Request received', 'In progress', 'Appointment booked', 'File submitted', 'Decision'] },
    st: { new: 'Request received', payment_to_verify: 'Checking your payment', payment_verified: 'Payment verified', confirmed: 'Booking confirmed', ticketed: 'Your ticket is ready', completed: 'Trip completed', cancelled: 'Cancelled', pending: 'Pending', in_progress: 'File in progress', appointment_booked: 'Appointment booked', submitted: 'File submitted', approved: 'Visa approved', rejected: 'Visa refused' }
  },
  fr: {
    title: 'Retrouver ma réservation', sub: 'Saisissez votre numéro de réservation et le téléphone utilisé.', ref: 'N° de réservation ou de demande', phone: 'Téléphone', go: 'Rechercher',
    notFound: 'Aucune réservation trouvée. Vérifiez le numéro et le téléphone.', many: 'Trop de tentatives, réessayez dans 10 minutes.', error: 'Connexion impossible. Réessayez plus tard.',
    status: 'Statut', created: 'Demandé le', route: 'Voyage', dates: 'Dates', travellers: 'Voyageurs', payment: 'Paiement', country: 'Pays', service: 'Service',
    ticket: 'Voir et télécharger le billet', noTicket: 'Votre billet apparaîtra ici dès son émission.', help: 'Besoin d’aide ?', another: 'Nouvelle recherche',
    steps: { booking: ['Demande reçue', 'Vérification du paiement', 'Réservation confirmée', 'Billet émis'], visa: ['Demande reçue', 'En cours', 'Rendez-vous', 'Dossier déposé', 'Décision'] },
    st: { new: 'Demande reçue', payment_to_verify: 'Vérification du paiement', payment_verified: 'Paiement vérifié', confirmed: 'Réservation confirmée', ticketed: 'Votre billet est prêt', completed: 'Voyage terminé', cancelled: 'Annulé', pending: 'En attente', in_progress: 'Dossier en cours', appointment_booked: 'Rendez-vous réservé', submitted: 'Dossier déposé', approved: 'Visa accordé', rejected: 'Visa refusé' }
  }
};

const STEP_OF = {
  booking: { new: 0, pending: 0, payment_to_verify: 1, payment_verified: 1, confirmed: 2, ticketed: 3, completed: 3 },
  visa: { new: 0, in_progress: 1, appointment_booked: 2, submitted: 3, approved: 4, rejected: 4 }
};

export default function Track({ t, lang, onClose, initialRef = '' }) {
  const x = TX[lang];
  const [f, setF] = useState({ ref: initialRef, phone: '' });
  const [res, setRes] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [showTicket, setShowTicket] = useState(false);

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && !showTicket && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose, showTicket]);

  async function search(e) {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      const r = await fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
      const d = await r.json().catch(() => ({}));
      if (r.status === 404) setErr(x.notFound);
      else if (r.status === 429) setErr(x.many);
      else if (!r.ok) setErr(x.notFound);
      else setRes(d);
    } catch { setErr(x.error); } finally { setBusy(false); }
  }

  const date = (d) => d ? new Date(d).toLocaleDateString(lang === 'ar' ? 'ar-DZ' : lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const kind = res?.kind === 'visa' ? 'visa' : 'booking';
  const steps = x.steps[kind];
  const cur = res ? STEP_OF[kind][res.status] ?? 0 : 0;
  const bad = res && ['cancelled', 'rejected'].includes(res.status);

  return (
    <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal__box modal__box--wide">
        <div className="modal__head">
          <img src="/brand/logo-mark.png" alt="" width="40" height="40" />
          <h3>{x.title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label={t.results.close}><Icon name="close" /></button>
        </div>

        {!res ? (
          <form className="form" onSubmit={search}>
            <p className="muted">{x.sub}</p>
            <div className="form__row">
              <label className="field"><span>{x.ref}</span><input dir="ltr" required value={f.ref} onChange={(e) => setF({ ...f, ref: e.target.value.trim() })} placeholder="ISD-XXXXXXX" /></label>
              <label className="field"><span>{x.phone}</span><input dir="ltr" type="tel" required value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="0555 00 00 00" /></label>
            </div>
            <button className="btn btn--primary" disabled={busy}><Icon name="search" size={18} />{x.go}</button>
            {err && <p className="err">{err}</p>}
          </form>
        ) : (
          <div className="track">
            <div className={`track__status ${bad ? 'bad' : ''}`}>
              <small>{x.status}</small>
              <b>{x.st[res.status] || res.status}</b>
              <span dir="ltr">{res.ref}</span>
            </div>

            {!bad && (
              <ol className="track__steps">
                {steps.map((s, i) => (
                  <li key={s} className={i < cur ? 'done' : i === cur ? 'now' : ''}>
                    <span>{i < cur ? <Icon name="check" size={14} /> : i + 1}</span>{s}
                  </li>
                ))}
              </ol>
            )}

            <dl className="track__dl">
              <div><dt>{x.created}</dt><dd>{date(res.createdAt)}</dd></div>
              {kind === 'booking' ? (
                <>
                  <div><dt>{x.route}</dt><dd>{[res.from, res.to].filter(Boolean).join(' → ') || '—'}</dd></div>
                  <div><dt>{x.dates}</dt><dd>{[res.depart, res.ret].filter(Boolean).join(' / ') || '—'}</dd></div>
                  <div><dt>{x.travellers}</dt><dd>{res.travellers}</dd></div>
                </>
              ) : (
                <>
                  <div><dt>{x.country}</dt><dd>{res.country}</dd></div>
                  <div><dt>{x.service}</dt><dd>{res.service}</dd></div>
                </>
              )}
            </dl>

            {kind === 'booking' && (res.ticket
              ? <button className="btn btn--primary" onClick={() => setShowTicket(true)}><Icon name="ticket" size={18} />{x.ticket}</button>
              : <p className="muted"><Icon name="ticket" size={16} /> {x.noTicket}</p>)}

            <div className="track__foot">
              <button className="btn btn--ghost btn--sm" onClick={() => { setRes(null); setErr(''); }}>{x.another}</button>
              <a className="btn btn--ghost btn--sm" href={`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(res.ref)}`} target="_blank" rel="noreferrer">
                <Icon name="whatsapp" size={16} />{x.help}
              </a>
            </div>
          </div>
        )}
      </div>
      {showTicket && res?.ticket && (
        <Suspense fallback={null}><TicketView row={res} customer onClose={() => setShowTicket(false)} /></Suspense>
      )}
    </div>
  );
}
