import Icon from '../components/Icon.jsx';
import { LABELS, fmtDate } from './adminApi.js';

export default function Dashboard({ stats, go, refresh, refreshing, updatedAt, error }) {
  if (!stats) {
    return error
      ? <div className="ad-empty"><p className="ad-err">{error}</p><RefreshButton onClick={refresh} busy={refreshing} /></div>
      : <div className="ad-empty">جارٍ التحميل…</div>;
  }
  const t = stats.totals;
  const cards = [
    ['ticket', 'كل الحجوزات', t.bookings, 'bookings', 'blue'],
    ['alert', 'دفع للتحقق', t.toVerify, 'bookings', 'amber'],
    ['visa', 'طلبات تأشيرة جديدة', t.newVisas, 'visas', 'teal'],
    ['inbox', 'رسائل غير مقروءة', t.unread, 'messages', 'purple'],
    ['star', 'آراء للمراجعة', t.pendingReviews, 'reviews', 'gold'],
    ['mail', 'المشتركون', t.subscribers, 'newsletter', 'gray']
  ];
  const max = Math.max(1, ...stats.days.map((d) => d.bookings + d.visas));
  const payTotal = Object.values(stats.byPayment).reduce((a, b) => a + b, 0) || 1;
  const statusTotal = Object.values(stats.byStatus).reduce((a, b) => a + b, 0) || 1;

  return (
    <div className="ad-dash">
      <div className="ad-hello">
        <div>
          <h2>مرحباً بك 👋</h2>
          <p className="ad-muted">هذا ملخص نشاط وكالتك. يتحدث تلقائياً كل 30 ثانية.</p>
        </div>
        <div className="ad-refresh">
          <RefreshButton onClick={refresh} busy={refreshing} />
          <Updated at={updatedAt} />
        </div>
      </div>

      {error && <p className="ad-banner-err">{error}</p>}

      <div className="ad-cards">
        {cards.map(([ic, label, n, page, c]) => (
          <button key={label} className={`ad-stat ad-stat--${c}`} onClick={() => go(page)}>
            <span className="ad-stat__icon"><Icon name={ic} size={22} /></span>
            <span className="ad-stat__n">{n}</span>
            <span className="ad-stat__l">{label}</span>
          </button>
        ))}
      </div>

      <div className="ad-grid2">
        <section className="ad-panel ad-panel--wide">
          <div className="ad-panel__head"><h3>النشاط في آخر 14 يوماً</h3>
            <div className="ad-legend"><span><i className="b" />حجوزات</span><span><i className="v" />تأشيرات</span></div>
          </div>
          <div className="ad-bars">
            {stats.days.map((d) => (
              <div key={d.day} className="ad-bars__col" title={`${d.day}: ${d.bookings} حجز، ${d.visas} تأشيرة`}>
                <div className="ad-bars__stack" style={{ height: `${((d.bookings + d.visas) / max) * 100}%` }}>
                  {d.visas > 0 && <span className="v" style={{ flex: d.visas }} />}
                  {d.bookings > 0 && <span className="b" style={{ flex: d.bookings }} />}
                </div>
                <small>{d.day.slice(8)}</small>
              </div>
            ))}
          </div>
        </section>

        <section className="ad-panel">
          <h3>التقييم العام</h3>
          {t.rating ? (
            <div className="ad-rating"><b>{t.rating}</b><span className="ad-stars">{'★'.repeat(Math.round(t.rating))}</span><small>{t.ratingCount} رأي منشور</small></div>
          ) : <p className="ad-muted">لا توجد آراء منشورة بعد.</p>}
          <h3 className="ad-mt">طرق الدفع</h3>
          {Object.keys(stats.byPayment).length === 0 && <p className="ad-muted">لا توجد حجوزات بعد.</p>}
          {Object.entries(stats.byPayment).sort((a, b) => b[1] - a[1]).map(([k, n]) => (
            <div key={k} className="ad-meter">
              <span>{LABELS.payment[k] || k}</span>
              <div><i style={{ width: `${(n / payTotal) * 100}%` }} /></div>
              <b>{n}</b>
            </div>
          ))}
        </section>
      </div>

      <div className="ad-grid2">
        <section className="ad-panel ad-panel--wide">
          <div className="ad-panel__head"><h3>آخر الحجوزات</h3><button className="ad-link" onClick={() => go('bookings')}>عرض الكل</button></div>
          {stats.recent.length === 0 ? <p className="ad-muted">لا توجد حجوزات بعد. ستظهر هنا فور وصولها.</p> : (
            <div className="ad-table-wrap">
              <table className="ad-table">
                <thead><tr><th>المرجع</th><th>الزبون</th><th>الوجهة</th><th>الدفع</th><th>الحالة</th><th>التاريخ</th></tr></thead>
                <tbody>
                  {stats.recent.map((b) => (
                    <tr key={b.id} onClick={() => go('bookings')}>
                      <td dir="ltr">{b.ref}</td><td>{b.name}</td><td>{b.to || '—'}</td>
                      <td>{LABELS.payment[b.payment || '']}</td>
                      <td><Status map={LABELS.bookingStatus} v={b.status} /></td>
                      <td>{fmtDate(b.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="ad-panel">
          <h3>حالات الحجوزات</h3>
          {Object.keys(stats.byStatus).length === 0 && <p className="ad-muted">—</p>}
          {Object.entries(stats.byStatus).map(([k, n]) => (
            <div key={k} className="ad-meter">
              <span>{LABELS.bookingStatus[k]?.[0] || k}</span>
              <div><i className={`c-${LABELS.bookingStatus[k]?.[1]}`} style={{ width: `${(n / statusTotal) * 100}%` }} /></div>
              <b>{n}</b>
            </div>
          ))}
          <h3 className="ad-mt">الوجهات الأكثر طلباً</h3>
          {stats.topDestinations.length === 0 && <p className="ad-muted">—</p>}
          <ol className="ad-top-list">
            {stats.topDestinations.map(([k, n]) => <li key={k}><span>{k}</span><b>{n}</b></li>)}
          </ol>
        </section>
      </div>
    </div>
  );
}

export function Status({ map, v }) {
  const [label, color] = map[v] || [v ? (v === 'pending' ? 'قيد الانتظار' : v) : 'غير محدد', 'gray'];
  return <span className={`ad-pill ad-pill--${color}`}>{label}</span>;
}

// زر التحديث: يدور أثناء التحميل ويُعطَّل حتى ينتهي
export function RefreshButton({ onClick, busy }) {
  return (
    <button className={`ad-btn ad-btn--ghost ${busy ? 'ad-spin' : ''}`} onClick={onClick} disabled={busy} aria-busy={busy}>
      <Icon name="refresh" size={17} />{busy ? 'جارٍ التحديث…' : 'تحديث'}
    </button>
  );
}

// وقت آخر تحديث ناجح
export function Updated({ at }) {
  if (!at) return null;
  return <span className="ad-updated">✓ آخر تحديث {at.toLocaleTimeString('ar-DZ', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>;
}
