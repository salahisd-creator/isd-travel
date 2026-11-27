import { useEffect, useMemo, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { admin, downloadCSV, fmtDate, waLink, LABELS } from './adminApi.js';
import { Status, RefreshButton, Updated } from './Dashboard.jsx';
import { TicketForm, TicketView, ticketText } from './Ticket.jsx';

// إعداد كل قائمة: الأعمدة، الحالات، الحقول المعروضة في التفاصيل
const CONFIG = {
  bookings: {
    statuses: LABELS.bookingStatus,
    cols: [
      { key: 'ref', label: 'المرجع', ltr: true },
      { key: 'createdAt', label: 'التاريخ', render: (r) => fmtDate(r.createdAt), csv: (r) => r.createdAt },
      { key: 'name', label: 'الزبون' },
      { key: 'phone', label: 'الهاتف', ltr: true },
      { key: 'type', label: 'النوع', render: (r) => LABELS.type[r.type] || r.type },
      { key: 'route', label: 'الوجهة', render: (r) => [r.from, r.to].filter(Boolean).join(' ← ') || '—', csv: (r) => `${r.from || ''} > ${r.to || ''}` },
      { key: 'payment', label: 'طريقة الدفع', render: (r) => <PayPill r={r} />, csv: (r) => LABELS.payment[r.payment || ''] || r.payment },
      { key: 'ticket', label: 'التذكرة', render: (r) => r.ticket ? <span className="ad-pill ad-pill--purple"><Icon name="ticket" size={13} />{r.ticket.pnr}</span> : <span className="ad-muted">—</span>, csv: (r) => r.ticket?.pnr || '' },
      { key: 'status', label: 'الحالة', status: true }
    ],
    details: [
      ['ref', 'المرجع'], ['createdAt', 'تاريخ الطلب', fmtDate], ['name', 'الاسم'], ['phone', 'الهاتف'], ['email', 'البريد'],
      ['type', 'النوع', (v) => LABELS.type[v] || v], ['from', 'من'], ['to', 'إلى'], ['depart', 'الذهاب'], ['ret', 'العودة'],
      ['travellers', 'المسافرون'], ['cabin', 'الدرجة', (v) => LABELS.cabin[v] || v], ['payment', 'طريقة الدفع', (v) => LABELS.payment[v] || v],
      ['paymentRef', 'رقم العملية'], ['lang', 'لغة الزبون']
    ]
  },
  visas: {
    statuses: LABELS.visaStatus,
    cols: [
      { key: 'ref', label: 'المرجع', ltr: true },
      { key: 'createdAt', label: 'التاريخ', render: (r) => fmtDate(r.createdAt), csv: (r) => r.createdAt },
      { key: 'name', label: 'الزبون' },
      { key: 'phone', label: 'الهاتف', ltr: true },
      { key: 'country', label: 'البلد' },
      { key: 'service', label: 'الخدمة' },
      { key: 'travellers', label: 'الأشخاص' },
      { key: 'status', label: 'الحالة', status: true }
    ],
    details: [
      ['ref', 'المرجع'], ['createdAt', 'تاريخ الطلب', fmtDate], ['name', 'الاسم'], ['phone', 'الهاتف'], ['email', 'البريد'],
      ['country', 'البلد'], ['service', 'الخدمة'], ['travellers', 'عدد الأشخاص'], ['date', 'تاريخ السفر المرغوب'],
      ['passport', 'انتهاء الجواز'], ['notes', 'ملاحظات الزبون'], ['lang', 'لغة الزبون']
    ]
  },
  messages: {
    cols: [
      { key: 'createdAt', label: 'التاريخ', render: (r) => fmtDate(r.createdAt), csv: (r) => r.createdAt },
      { key: 'name', label: 'الاسم', render: (r) => <>{!r.read && <i className="ad-dot" />}{r.name}</>, csv: (r) => r.name },
      { key: 'email', label: 'البريد', ltr: true },
      { key: 'phone', label: 'الهاتف', ltr: true },
      { key: 'message', label: 'الرسالة', render: (r) => <span className="ad-clamp">{r.message}</span>, csv: (r) => r.message }
    ],
    details: [['createdAt', 'التاريخ', fmtDate], ['name', 'الاسم'], ['email', 'البريد'], ['phone', 'الهاتف'], ['message', 'الرسالة']]
  },
  reviews: {
    statuses: LABELS.reviewStatus,
    cols: [
      { key: 'createdAt', label: 'التاريخ', render: (r) => fmtDate(r.createdAt, false), csv: (r) => r.createdAt },
      { key: 'name', label: 'الاسم' },
      { key: 'rating', label: 'التقييم', render: (r) => <span className="ad-stars">{'★'.repeat(r.rating)}</span> },
      { key: 'trip', label: 'الرحلة' },
      { key: 'comment', label: 'الرأي', render: (r) => <span className="ad-clamp">{r.comment}</span>, csv: (r) => r.comment },
      { key: 'status', label: 'الحالة', status: true }
    ],
    details: [['createdAt', 'التاريخ', fmtDate], ['name', 'الاسم'], ['rating', 'التقييم', (v) => '★'.repeat(v)], ['trip', 'الرحلة'], ['bookingRef', 'رقم الحجز'], ['comment', 'الرأي']]
  },
  newsletter: {
    cols: [
      { key: 'email', label: 'البريد الإلكتروني', ltr: true },
      { key: 'createdAt', label: 'تاريخ الاشتراك', render: (r) => fmtDate(r.createdAt), csv: (r) => r.createdAt }
    ],
    details: [['email', 'البريد'], ['createdAt', 'تاريخ الاشتراك', fmtDate]]
  }
};

export default function Records({ name, onChange }) {
  const cfg = CONFIG[name];
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [pay, setPay] = useState('all');
  const [open, setOpen] = useState(null);
  const [err, setErr] = useState('');

  const [busy, setBusy] = useState(false);
  const [updatedAt, setUpdatedAt] = useState(null);
  const load = () => {
    const t0 = Date.now();
    setBusy(true); setErr('');
    return admin.list(name)
      .then((r) => { setRows(r); setUpdatedAt(new Date()); })
      .catch((e) => { if (e.message !== 'unauthorized') setErr('تعذّر تحميل البيانات. تأكد أن الخادم يعمل (npm run dev) ثم أعد المحاولة.'); })
      .finally(() => setTimeout(() => setBusy(false), Math.max(0, 600 - (Date.now() - t0))));
  };
  useEffect(() => { load(); }, [name]);

  const filtered = useMemo(() => (rows || []).filter((r) => {
    if (status !== 'all' && r.status !== status) return false;
    if (pay !== 'all' && (r.payment || '') !== pay) return false;
    if (!q) return true;
    return JSON.stringify(r).toLowerCase().includes(q.toLowerCase());
  }), [rows, q, status, pay]);

  async function save(id, patch) {
    const item = await admin.patch(name, id, patch);
    setRows((rs) => rs.map((r) => (r.id === id ? item : r)));
    if (open?.id === id) setOpen(item);
    onChange();
  }
  async function del(r) {
    if (!window.confirm('حذف هذا العنصر نهائياً؟ لا يمكن التراجع.')) return;
    await admin.remove(name, r.id);
    setRows((rs) => rs.filter((x) => x.id !== r.id));
    setOpen(null);
    onChange();
  }
  async function openRow(r) {
    setOpen(r);
    if (name === 'messages' && !r.read) save(r.id, { read: true });
  }

  if (err && !rows) return <div className="ad-empty"><p className="ad-err">{err}</p><RefreshButton onClick={load} busy={busy} /></div>;
  if (!rows) return <div className="ad-empty">جارٍ التحميل…</div>;

  const counts = cfg.statuses && Object.fromEntries(Object.keys(cfg.statuses).map((k) => [k, rows.filter((r) => r.status === k).length]));

  return (
    <div>
      <div className="ad-toolbar">
        <label className="ad-search"><Icon name="search" size={18} /><input placeholder="بحث بالاسم، الهاتف، المرجع…" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        {name === 'bookings' && (
          <select className="ad-select" value={pay} onChange={(e) => setPay(e.target.value)} aria-label="طريقة الدفع">
            <option value="all">كل طرق الدفع</option>
            {Object.entries(LABELS.payment).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        )}
        <span className="ad-muted">{filtered.length} من {rows.length}</span>
        <div className="ad-toolbar__end">
          <Updated at={updatedAt} />
          <RefreshButton onClick={() => { load(); onChange(); }} busy={busy} />
          <button className="ad-btn ad-btn--ghost" onClick={() => downloadCSV(name, filtered, cfg.cols)} disabled={!filtered.length}><Icon name="download" size={16} />تصدير Excel</button>
        </div>
      </div>

      {err && <p className="ad-banner-err">{err}</p>}

      {cfg.statuses && (
        <div className="ad-chips">
          <button className={status === 'all' ? 'on' : ''} onClick={() => setStatus('all')}>الكل <em>{rows.length}</em></button>
          {Object.entries(cfg.statuses).map(([k, [label]]) => (
            <button key={k} className={status === k ? 'on' : ''} onClick={() => setStatus(k)}>{label} <em>{counts[k]}</em></button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="ad-empty"><Icon name="inbox" size={36} /><p>{rows.length ? 'لا توجد نتائج مطابقة.' : 'لا يوجد شيء هنا بعد. ستظهر الطلبات فور وصولها من الموقع.'}</p></div>
      ) : (
        <div className="ad-table-wrap ad-panel ad-panel--flush">
          <table className="ad-table ad-table--click">
            <thead><tr>{cfg.cols.map((c) => <th key={c.key}>{c.label}</th>)}<th /></tr></thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} onClick={() => openRow(r)} className={name === 'messages' && !r.read ? 'ad-unread' : ''}>
                  {cfg.cols.map((c) => (
                    <td key={c.key} dir={c.ltr ? 'ltr' : undefined} data-l={c.label}>
                      {c.status ? <Status map={cfg.statuses} v={r.status} /> : c.render ? c.render(r) : (r[c.key] ?? '—')}
                    </td>
                  ))}
                  <td className="ad-row-act"><Icon name="eye" size={18} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {open && <Drawer name={name} cfg={cfg} row={open} onClose={() => setOpen(null)} onSave={save} onDelete={del} />}
    </div>
  );
}

function Drawer({ name, cfg, row, onClose, onSave, onDelete }) {
  const [note, setNote] = useState(row.note || '');
  const [img, setImg] = useState('');
  const [zoom, setZoom] = useState(false);
  const [saved, setSaved] = useState(false);
  const [ticketForm, setTicketForm] = useState(false);
  const [ticketView, setTicketView] = useState(false);

  useEffect(() => {
    setNote(row.note || '');
    if (row.receipt) admin.receipt(row.receipt).then(setImg).catch(() => setImg('error'));
    else setImg('');
    const esc = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [row.id]);

  async function saveNote() { await onSave(row.id, { note }); setSaved(true); setTimeout(() => setSaved(false), 1500); }

  return (
    <div className="ad-drawer-wrap" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="ad-drawer">
        <div className="ad-drawer__head">
          <div><h3>{row.ref || row.name || row.email}</h3>{cfg.statuses && <Status map={cfg.statuses} v={row.status} />}</div>
          <button className="ad-icon" onClick={onClose} aria-label="إغلاق"><Icon name="close" /></button>
        </div>

        {row.phone && (
          <div className="ad-quick">
            <a className="ad-btn ad-btn--wa" href={waLink(row.phone)} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={17} />واتساب</a>
            <a className="ad-btn ad-btn--ghost" href={`tel:${row.phone}`}><Icon name="phone" size={17} />اتصال</a>
            {row.email && <a className="ad-btn ad-btn--ghost" href={`mailto:${row.email}`}><Icon name="mail" size={17} />بريد</a>}
          </div>
        )}
        {!row.phone && row.email && <div className="ad-quick"><a className="ad-btn ad-btn--ghost" href={`mailto:${row.email}`}><Icon name="mail" size={17} />رد عبر البريد</a></div>}

        {cfg.statuses && (
          <div className="ad-block">
            <h4>تغيير الحالة</h4>
            <div className="ad-status-btns">
              {Object.entries(cfg.statuses).map(([k, [label, color]]) => (
                <button key={k} className={`ad-pill ad-pill--${color} ${row.status === k ? 'on' : ''}`} onClick={() => onSave(row.id, { status: k })}>
                  {row.status === k && <Icon name="check" size={14} />}{label}
                </button>
              ))}
            </div>
          </div>
        )}

        {name === 'bookings' && (
          <div className="ad-block ad-ticket-block">
            <h4>التذكرة</h4>
            {row.ticket ? (
              <p className="ad-muted">صدرت في {fmtDate(row.ticket.issuedAt)} · PNR <b dir="ltr">{row.ticket.pnr}</b> · {row.ticket.airline} {row.ticket.flight}</p>
            ) : <p className="ad-muted">لم تصدر التذكرة بعد. أدخل بيانات الرحلة لإصدارها.</p>}
            <div className="ad-quick">
              <button className="ad-btn ad-btn--gold" onClick={() => setTicketForm(true)}><Icon name="ticket" size={17} />{row.ticket ? 'تعديل التذكرة' : 'إصدار التذكرة'}</button>
              {row.ticket && <button className="ad-btn ad-btn--primary" onClick={() => setTicketView(true)}><Icon name="download" size={17} />عرض وطباعة</button>}
              {row.ticket && row.phone && <a className="ad-btn ad-btn--wa" href={`${waLink(row.phone)}?text=${encodeURIComponent(ticketText(row))}`} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={17} />إرسال للزبون</a>}
            </div>
          </div>
        )}

        {name === 'bookings' && (
          <div className="ad-block">
            <h4>طريقة الدفع</h4>
            <div className="ad-quick">
              <PayPill r={row} big />
              <select className="ad-select" value={row.payment || ''} onChange={(e) => onSave(row.id, { payment: e.target.value })} aria-label="تغيير طريقة الدفع">
                {Object.entries(LABELS.payment).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
            </div>
            {row.paymentRef && <p className="ad-muted">رقم العملية: <b dir="ltr">{row.paymentRef}</b></p>}
          </div>
        )}

        {name === 'bookings' && row.payment && row.payment !== 'agency' && (
          <div className="ad-block">
            <h4>وصل الدفع</h4>
            {!row.receipt && <p className="ad-muted">لا يوجد وصل.</p>}
            {img === 'error' && <p className="ad-err">تعذّر تحميل الصورة.</p>}
            {img && img !== 'error' && (
              <>
                <button className="ad-receipt" onClick={() => setZoom(true)}><img src={img} alt="وصل الدفع" /></button>
                <div className="ad-quick">
                  <button className="ad-btn ad-btn--green" onClick={() => onSave(row.id, { status: 'payment_verified' })}><Icon name="check" size={16} />تأكيد الدفع</button>
                  <a className="ad-btn ad-btn--ghost" href={img} download={row.receipt}><Icon name="download" size={16} />تنزيل</a>
                </div>
              </>
            )}
          </div>
        )}

        <div className="ad-block">
          <h4>التفاصيل</h4>
          <dl className="ad-dl">
            {cfg.details.map(([k, label, f]) => (row[k] !== undefined && row[k] !== '' && row[k] !== null) && (
              <div key={k}><dt>{label}</dt><dd>{f ? f(row[k]) : String(row[k])}</dd></div>
            ))}
          </dl>
        </div>

        {name !== 'newsletter' && name !== 'messages' && name !== 'reviews' && (
          <div className="ad-block">
            <h4>ملاحظة داخلية</h4>
            <textarea className="ad-textarea" rows="3" value={note} onChange={(e) => setNote(e.target.value)} placeholder="ملاحظة لا يراها الزبون…" />
            <button className="ad-btn ad-btn--primary" onClick={saveNote}>{saved ? 'تم الحفظ ✓' : 'حفظ الملاحظة'}</button>
          </div>
        )}

        {name === 'messages' && (
          <div className="ad-block"><button className="ad-btn ad-btn--ghost" onClick={() => onSave(row.id, { read: !row.read })}>{row.read ? 'تعليم كغير مقروءة' : 'تعليم كمقروءة'}</button></div>
        )}

        <div className="ad-block ad-danger">
          <button className="ad-btn ad-btn--danger" onClick={() => onDelete(row)}><Icon name="trash" size={16} />حذف</button>
        </div>
      </aside>
      {zoom && <div className="ad-zoom" onClick={() => setZoom(false)}><img src={img} alt="" /></div>}
      {ticketForm && <TicketForm row={row} onSave={(patch) => onSave(row.id, patch)} onClose={(done) => { setTicketForm(false); if (done) setTicketView(true); }} />}
      {ticketView && row.ticket && <TicketView row={row} onClose={() => setTicketView(false)} />}
    </div>
  );
}

function PayPill({ r, big }) {
  const k = r.payment || '';
  return (
    <span className={`ad-pill ad-pill--${LABELS.paymentColor[k] || 'gray'} ${big ? 'ad-pill--big' : ''}`}>
      <Icon name={k === 'agency' ? 'cash' : k ? 'card' : 'alert'} size={13} />
      {LABELS.payment[k] || k}
      {r.receipt && <Icon name="file" size={13} />}
    </span>
  );
}
