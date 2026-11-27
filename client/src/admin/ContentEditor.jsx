import { useEffect, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { admin } from './adminApi.js';
import { photo } from '../i18n.js';

const L3 = (label) => [['ar', `${label} (عربي)`], ['en', `${label} (English)`], ['fr', `${label} (Français)`]];
const CATS = { city: 'مدن', beach: 'شواطئ وجزر', culture: 'ثقافة وتاريخ', nature: 'طبيعة ومغامرة', religious: 'عمرة وحج' };
const KINDS = { appointment: 'حجز موعد + ملف', visa: 'تأشيرة سفارة', evisa: 'تأشيرة إلكترونية', umrah: 'عمرة وسياحة' };
const ICONS = { ship: 'قارب', sun: 'شمس', pyramid: 'أهرامات', balloon: 'منطاد', wave: 'بحر', tower: 'برج', ticket: 'تذكرة' };

// تعريف حقول كل قسم
const SCHEMA = {
  deals: {
    title: 'عروض الطيران', item: (r, c) => `${r.from || '?'} ← ${r.to || '?'}`,
    fields: [['from', 'من (رمز المطار)'], ['to', 'إلى (رمز المطار)'], ['toId', 'الوجهة', 'dest'], ['airline', 'شركة الطيران'], ['price', 'السعر (€)', 'number']],
    blank: { from: 'ALG', to: '', toId: '', airline: '', price: 0, trip: 'round' }
  },
  hotels: {
    title: 'الفنادق', item: (r) => r.name?.ar,
    fields: [['name', 'اسم الفندق', 'l3'], ['city', 'المدينة', 'dest'], ['stars', 'النجوم', 'number'], ['price', 'السعر لليلة (€)', 'number'], ['img', 'الصورة (رابط أو رقم Unsplash)', 'img']],
    blank: { name: { ar: '', en: '', fr: '' }, city: '', stars: 5, price: 0, img: '' }
  },
  destinations: {
    title: 'الوجهات', item: (r) => r.name?.ar,
    fields: [['id', 'المعرّف (بالإنجليزية بدون مسافات)'], ['name', 'الاسم', 'l3'], ['country', 'البلد', 'l3'], ['cat', 'التصنيف', 'select', CATS], ['price', 'السعر ابتداءً من (€)', 'number'], ['img', 'الصورة (رابط أو رقم Unsplash)', 'img']],
    blank: { id: '', name: { ar: '', en: '', fr: '' }, country: { ar: '', en: '', fr: '' }, cat: 'city', price: 0, img: '', colors: ['#2F86D6', '#7FBDF0'] }
  },
  activities: {
    title: 'الأنشطة', item: (r) => r.name?.ar,
    fields: [['name', 'اسم النشاط', 'l3'], ['city', 'المدينة', 'dest'], ['price', 'السعر للشخص (€)', 'number'], ['hours', 'المدة (ساعات)', 'number'], ['icon', 'الأيقونة', 'select', ICONS], ['img', 'الصورة (رابط أو رقم Unsplash)', 'img']],
    blank: { name: { ar: '', en: '', fr: '' }, city: '', price: 0, hours: 2, icon: 'ticket', img: '' }
  },
  visas: {
    title: 'التأشيرات', item: (r) => `${r.code} — ${r.country?.ar || ''}`,
    fields: [['code', 'رمز البلد (FR, TR…)'], ['country', 'اسم البلد', 'l3'], ['kind', 'نوع التأشيرة', 'select', KINDS], ['days', 'مدة المعالجة (مثال 5-15)'], ['price', 'رسوم الخدمة (€)', 'number'], ['available', 'متوفرة', 'bool']],
    blank: { id: '', code: '', country: { ar: '', en: '', fr: '' }, kind: 'visa', days: '5-15', price: 0, available: true }
  },
  faqs: {
    title: 'الأسئلة الشائعة', item: (r) => r.q?.ar,
    fields: [['q', 'السؤال', 'l3'], ['a', 'الجواب', 'l3area']],
    blank: { q: { ar: '', en: '', fr: '' }, a: { ar: '', en: '', fr: '' } }
  }
};

export default function ContentEditor() {
  const [content, setContent] = useState(null);
  const [tab, setTab] = useState('deals');
  const [list, setList] = useState([]);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState('');
  const [open, setOpen] = useState(0);

  useEffect(() => { admin.content().then(setContent).catch(() => setMsg('تعذّر التحميل.')); }, []);
  useEffect(() => { if (content) { setList(structuredClone(content[tab] || [])); setDirty(false); setOpen(-1); } }, [tab, content]);

  if (!content) return <div className="ad-empty">{msg || 'جارٍ التحميل…'}</div>;
  const sc = SCHEMA[tab];
  const dests = content.destinations || [];

  const change = (i, key, value, sub) => {
    setList((l) => l.map((r, j) => j !== i ? r : sub ? { ...r, [key]: { ...(r[key] || {}), [sub]: value } } : { ...r, [key]: value }));
    setDirty(true);
  };
  const addRow = () => {
    const ids = list.map((r) => Number(r.id)).filter((n) => !Number.isNaN(n));
    const row = structuredClone(sc.blank);
    if (tab === 'visas') row.id = `v${Date.now().toString(36)}`;
    else if (tab !== 'destinations' && tab !== 'faqs') row.id = (ids.length ? Math.max(...ids) : 0) + 1;
    setList([row, ...list]); setOpen(0); setDirty(true);
  };
  const delRow = (i) => { if (window.confirm('حذف هذا العنصر؟')) { setList(list.filter((_, j) => j !== i)); setDirty(true); } };
  const move = (i, d) => { const l = [...list]; const j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; setList(l); setDirty(true); };

  async function save() {
    if (tab === 'visas') list.forEach((r) => { r.id = r.id || (r.code || '').toLowerCase(); });
    try {
      await admin.saveContent(tab, list);
      setContent({ ...content, [tab]: list }); setDirty(false);
      setMsg('تم الحفظ ✓ التغييرات ظاهرة الآن في الموقع.'); setTimeout(() => setMsg(''), 3000);
    } catch { setMsg('تعذّر الحفظ.'); }
  }
  async function reset() {
    if (!window.confirm('استرجاع كل المحتوى الأصلي؟ ستُحذف كل تعديلاتك على العروض.')) return;
    await admin.resetContent(); setContent(await admin.content());
  }

  return (
    <div>
      <div className="ad-tabs">
        {Object.entries(SCHEMA).map(([k, v]) => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => (!dirty || window.confirm('لديك تغييرات غير محفوظة. المتابعة؟')) && setTab(k)}>
            {v.title} <em>{(content[k] || []).length}</em>
          </button>
        ))}
      </div>

      <div className="ad-toolbar ad-sticky">
        <button className="ad-btn ad-btn--ghost" onClick={addRow}><Icon name="plus" size={16} />إضافة</button>
        <button className="ad-btn ad-btn--primary" onClick={save} disabled={!dirty}><Icon name="check" size={16} />حفظ التغييرات</button>
        {dirty && <span className="ad-warn-text">تغييرات غير محفوظة</span>}
        {msg && <span className="ad-ok">{msg}</span>}
        <div className="ad-toolbar__end"><button className="ad-link" onClick={reset}>استرجاع المحتوى الأصلي</button></div>
      </div>
      <p className="ad-muted ad-tip">الأسعار باليورو، والموقع يحوّلها تلقائياً إلى الدينار والدولار. للصور: الصق رابط صورة أو رقم صورة من Unsplash.</p>

      <div className="ad-items">
        {list.map((r, i) => (
          <div key={i} className={`ad-item ${open === i ? 'open' : ''}`}>
            <div className="ad-item__head" onClick={() => setOpen(open === i ? -1 : i)}>
              {'img' in sc.blank && <img src={photo(r.img || dests.find((d) => d.id === r.city)?.img, 160)} alt="" />}
              <b>{sc.item(r) || 'عنصر جديد'}</b>
              {'price' in r && <span className="ad-muted">{r.price} €</span>}
              {tab === 'visas' && !r.available && <span className="ad-pill ad-pill--gray">غير متوفرة</span>}
              <div className="ad-item__act" onClick={(e) => e.stopPropagation()}>
                <button className="ad-icon" onClick={() => move(i, -1)} aria-label="أعلى">▲</button>
                <button className="ad-icon" onClick={() => move(i, 1)} aria-label="أسفل">▼</button>
                <button className="ad-icon ad-icon--danger" onClick={() => delRow(i)} aria-label="حذف"><Icon name="trash" size={16} /></button>
              </div>
            </div>
            {open === i && (
              <div className="ad-item__body">
                {sc.fields.map(([key, label, type, opts]) => (
                  <Field key={key} k={key} label={label} type={type} opts={opts} r={r} i={i} change={change} dests={dests} />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Field({ k, label, type, opts, r, i, change, dests }) {
  if (type === 'l3' || type === 'l3area') {
    return (
      <div className="ad-l3">
        {L3(label).map(([lng, l]) => (
          <label key={lng} className="ad-field">
            <span>{l}</span>
            {type === 'l3area'
              ? <textarea rows="3" dir={lng === 'ar' ? 'rtl' : 'ltr'} value={r[k]?.[lng] || ''} onChange={(e) => change(i, k, e.target.value, lng)} />
              : <input dir={lng === 'ar' ? 'rtl' : 'ltr'} value={r[k]?.[lng] || ''} onChange={(e) => change(i, k, e.target.value, lng)} />}
          </label>
        ))}
      </div>
    );
  }
  if (type === 'bool') {
    return <label className="ad-check"><input type="checkbox" checked={!!r[k]} onChange={(e) => change(i, k, e.target.checked)} />{label}</label>;
  }
  if (type === 'dest' || type === 'select') {
    const options = type === 'dest' ? Object.fromEntries(dests.map((d) => [d.id, d.name.ar])) : opts;
    return (
      <label className="ad-field"><span>{label}</span>
        <select value={r[k] || ''} onChange={(e) => change(i, k, e.target.value)}>
          <option value="">—</option>
          {Object.entries(options).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </label>
    );
  }
  if (type === 'img') {
    return (
      <label className="ad-field ad-field--img"><span>{label}</span>
        <div><input dir="ltr" value={r[k] || ''} onChange={(e) => change(i, k, e.target.value.trim())} placeholder="https://… أو 1589561454226-796a8aa89b05" />
          {r[k] && <img src={photo(r[k], 300)} alt="" />}</div>
      </label>
    );
  }
  return (
    <label className="ad-field"><span>{label}</span>
      <input type={type === 'number' ? 'number' : 'text'} dir={type === 'number' || k === 'id' || k === 'code' ? 'ltr' : undefined}
        value={r[k] ?? ''} onChange={(e) => change(i, k, type === 'number' ? Number(e.target.value) : e.target.value)} />
    </label>
  );
}
