import { useEffect, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { admin } from './adminApi.js';
import { CONTACT, PAYMENT_ACCOUNTS } from '../i18n.js';

const CONTACT_FIELDS = [
  ['phone', 'رقم الهاتف', 'ltr'], ['whatsapp', 'رقم واتساب (بدون + مثال 213555000000)', 'ltr'], ['email', 'البريد الإلكتروني', 'ltr'],
  ['website', 'الموقع', 'ltr'], ['license', 'رقم اعتماد الوكالة (وزارة السياحة)', 'ltr'], ['facebook', 'رابط فيسبوك', 'ltr'], ['instagram', 'رابط إنستغرام', 'ltr'],
  ['tiktok', 'رابط تيك توك', 'ltr'], ['telegram', 'رابط تيليغرام', 'ltr']
];

export default function Settings({ onLogout }) {
  const [contact, setContact] = useState(null);
  const [payments, setPayments] = useState(null);
  const [msg, setMsg] = useState('');
  const [pw, setPw] = useState({ current: '', next: '', confirm: '', username: '' });
  const [pwMsg, setPwMsg] = useState('');
  const [notify, setNotify] = useState(null);
  const [testMsg, setTestMsg] = useState('');
  const [backups, setBackups] = useState([]);
  const [bkMsg, setBkMsg] = useState('');

  useEffect(() => {
    admin.settings().then((s) => {
      setContact({ ...structuredClone(CONTACT), ...(s.contact || {}) });
      setPayments({ ...structuredClone(PAYMENT_ACCOUNTS), ...(s.payments || {}) });
      setNotify({ enabled: false, telegramToken: '', telegramChatId: '', events: { bookings: true, visas: true, messages: true, reviews: true }, ...(s.notify || {}) });
    }).catch(() => setMsg('تعذّر التحميل.'));
    admin.backups().then(setBackups).catch(() => {});
  }, []);

  if (!contact || !notify) return <div className="ad-empty">{msg || 'جارٍ التحميل…'}</div>;

  async function save() {
    try {
      await admin.saveSettings({ contact, payments, notify });
      setMsg('تم الحفظ ✓'); setTimeout(() => setMsg(''), 2500);
    } catch { setMsg('تعذّر الحفظ.'); }
  }

  async function testNotify() {
    setTestMsg('جارٍ الإرسال…');
    try {
      await admin.saveSettings({ contact, payments, notify });
      await admin.testNotify();
      setTestMsg('✓ وصلت رسالة التجربة إلى تيليغرام.');
    } catch (e) {
      setTestMsg(e.code === 'not_configured' ? 'فعّل التنبيهات وأدخل الرمز ورقم المحادثة أولاً.' : 'فشل الإرسال: تحقق من الرمز ورقم المحادثة، وأن الحاسوب متصل بالإنترنت.');
    }
  }
  async function backupNow() {
    setBkMsg('جارٍ النسخ…');
    try { setBackups(await admin.backupNow()); setBkMsg('✓ تم إنشاء نسخة جديدة.'); } catch { setBkMsg('تعذّر النسخ.'); }
  }
  const size = (b) => b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;

  async function changePw(e) {
    e.preventDefault();
    if (pw.next !== pw.confirm) return setPwMsg('كلمتا المرور غير متطابقتين.');
    try {
      await admin.password({ current: pw.current, next: pw.next, username: pw.username });
      setPwMsg('تم تغيير كلمة المرور. سجّل الدخول من جديد.');
      setTimeout(onLogout, 1500);
    } catch (e) {
      setPwMsg(e.code === 'wrong_password' ? 'كلمة المرور الحالية غير صحيحة.' : e.code === 'too_short' ? 'كلمة المرور الجديدة: 10 أحرف على الأقل، وفيها حروف وأرقام.' : 'تعذّر التغيير.');
    }
  }

  return (
    <div className="ad-settings">
      <section className="ad-panel">
        <h3><Icon name="phone" size={18} /> معلومات التواصل</h3>
        <p className="ad-muted">تظهر في الموقع: الأزرار، الفوتر، زر واتساب العائم.</p>
        <div className="ad-form-grid">
          {CONTACT_FIELDS.map(([k, label, dir]) => (
            <label key={k} className="ad-field"><span>{label}</span><input dir={dir} value={contact[k] || ''} onChange={(e) => setContact({ ...contact, [k]: e.target.value })} /></label>
          ))}
          {['ar', 'en', 'fr'].map((l) => (
            <label key={l} className="ad-field"><span>العنوان ({l === 'ar' ? 'عربي' : l === 'en' ? 'English' : 'Français'})</span>
              <input dir={l === 'ar' ? 'rtl' : 'ltr'} value={contact.address?.[l] || ''} onChange={(e) => setContact({ ...contact, address: { ...contact.address, [l]: e.target.value } })} /></label>
          ))}
        </div>
      </section>

      <section className="ad-panel">
        <h3><Icon name="card" size={18} /> حسابات الدفع</h3>
        <p className="ad-muted">هذه هي الأرقام التي يرسل إليها الزبون المال، وتظهر له عند الحجز.</p>
        <div className="ad-form-grid">
          {Object.entries(payments).map(([k, p]) => (
            <label key={k} className="ad-field"><span>{p.label}</span>
              <input dir="ltr" value={p.value} onChange={(e) => setPayments({ ...payments, [k]: { ...p, value: e.target.value } })} /></label>
          ))}
        </div>
      </section>

      <section className="ad-panel">
        <h3><Icon name="telegram" size={18} /> تنبيهات تيليغرام</h3>
        <p className="ad-muted">تصلك رسالة على هاتفك فور وصول حجز أو طلب تأشيرة أو رسالة أو رأي، مع صورة وصل الدفع.</p>
        <label className="ad-check"><input type="checkbox" checked={notify.enabled} onChange={(e) => setNotify({ ...notify, enabled: e.target.checked })} />تفعيل التنبيهات</label>
        <div className="ad-form-grid">
          <label className="ad-field"><span>رمز البوت (Bot Token)</span><input dir="ltr" type="password" autoComplete="off" value={notify.telegramToken} onChange={(e) => setNotify({ ...notify, telegramToken: e.target.value.trim() })} placeholder="123456:ABC-DEF…" /></label>
          <label className="ad-field"><span>رقم المحادثة (Chat ID)</span><input dir="ltr" value={notify.telegramChatId} onChange={(e) => setNotify({ ...notify, telegramChatId: e.target.value.trim() })} placeholder="123456789" /></label>
        </div>
        <div className="ad-quick ad-mt">
          {[['bookings', 'الحجوزات'], ['visas', 'التأشيرات'], ['messages', 'الرسائل'], ['reviews', 'الآراء']].map(([k, l]) => (
            <label key={k} className="ad-check"><input type="checkbox" checked={notify.events?.[k] !== false} onChange={(e) => setNotify({ ...notify, events: { ...notify.events, [k]: e.target.checked } })} />{l}</label>
          ))}
        </div>
        <div className="ad-quick">
          <button className="ad-btn ad-btn--ghost" onClick={testNotify}><Icon name="telegram" size={16} />إرسال رسالة تجربة</button>
          {testMsg && <span className="ad-muted">{testMsg}</span>}
        </div>
        <details className="ad-howto">
          <summary>كيف أحصل على الرمز ورقم المحادثة؟</summary>
          <ol>
            <li>في تيليغرام ابحث عن <b dir="ltr">@BotFather</b> وأرسل له <code>/newbot</code>، ثم اختر اسماً للبوت. سيعطيك <b>الرمز (Token)</b>.</li>
            <li>افتح البوت الجديد واضغط <b>Start</b> وأرسل له أي رسالة.</li>
            <li>ابحث عن <b dir="ltr">@userinfobot</b> وأرسل له أي رسالة، سيرد عليك برقمك <b>(Id)</b>: هذا هو رقم المحادثة.</li>
            <li>الصقهما هنا، فعّل التنبيهات، ثم اضغط «إرسال رسالة تجربة».</li>
          </ol>
        </details>
      </section>

      <div className="ad-toolbar">
        <button className="ad-btn ad-btn--primary" onClick={save}><Icon name="check" size={16} />حفظ الإعدادات</button>
        {msg && <span className="ad-ok">{msg}</span>}
      </div>

      <section className="ad-panel">
        <h3><Icon name="download" size={18} /> النسخ الاحتياطي</h3>
        <p className="ad-muted">نسخة تلقائية عند كل تشغيل للخادم وكل 24 ساعة، في المجلد <code>server/backups</code>. يُحتفظ بآخر 14 نسخة. للأمان: نزّل نسخة دورياً واحفظها خارج الحاسوب (Google Drive أو فلاش).</p>
        <div className="ad-quick">
          <button className="ad-btn ad-btn--primary" onClick={backupNow}><Icon name="refresh" size={16} />نسخة الآن</button>
          <button className="ad-btn ad-btn--ghost" onClick={() => admin.exportAll().catch(() => setBkMsg('تعذّر التنزيل.'))}><Icon name="download" size={16} />تنزيل كل البيانات (JSON)</button>
          {bkMsg && <span className="ad-muted">{bkMsg}</span>}
        </div>
        {backups.length > 0 && (
          <div className="ad-table-wrap ad-mt">
            <table className="ad-table">
              <thead><tr><th>النسخة</th><th>التاريخ</th><th>الحجم</th></tr></thead>
              <tbody>{backups.slice(0, 7).map((b) => <tr key={b.name}><td dir="ltr">{b.name}</td><td>{new Date(b.date).toLocaleString('ar-DZ')}</td><td dir="ltr">{size(b.size)}</td></tr>)}</tbody>
            </table>
          </div>
        )}
      </section>

      <section className="ad-panel">
        <h3><Icon name="lock" size={18} /> تغيير كلمة المرور</h3>
        <form className="ad-form-grid" onSubmit={changePw}>
          <label className="ad-field"><span>كلمة المرور الحالية</span><input type="password" required value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></label>
          <label className="ad-field"><span>اسم مستخدم جديد (اختياري)</span><input dir="ltr" value={pw.username} onChange={(e) => setPw({ ...pw, username: e.target.value })} /></label>
          <label className="ad-field"><span>كلمة المرور الجديدة (10 أحرف على الأقل، حروف وأرقام)</span><input type="password" minLength={10} autoComplete="new-password" required value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></label>
          <label className="ad-field"><span>تأكيد كلمة المرور</span><input type="password" required value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></label>
          <div><button className="ad-btn ad-btn--gold">تغيير كلمة المرور</button>{pwMsg && <p className="ad-muted">{pwMsg}</p>}</div>
        </form>
      </section>
    </div>
  );
}
