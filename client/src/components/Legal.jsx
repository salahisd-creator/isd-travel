import { useEffect } from 'react';
import { CONTACT } from '../i18n.js';
import Icon from './Icon.jsx';

// الصفحات القانونية — نصوص عامة: راجعها مع محامٍ قبل النشر
const UPDATED = '2026-11-24';

const PAGES = {
  ar: {
    about: { title: 'من نحن', sections: [
      ['ISD TRAVEL', 'وكالة سفر وسياحة جزائرية، شعارها «خبراء السفر حول العالم». نرافق زبائننا في حجز تذاكر الطيران والفنادق، وبرامج العمرة، وملفات التأشيرات، والرحلات الجماعية وسفر الشركات.'],
      ['رسالتنا', 'أن يسافر كل زبون براحة وثقة: أسعار واضحة، وشروط مكتوبة قبل الدفع، ومستشار يتابع ملفه من الطلب إلى العودة.'],
      ['الاعتماد', 'وكالة معتمدة لدى وزارة السياحة والصناعة التقليدية، رقم الاعتماد: {license}.'],
      ['تواصل معنا', 'الهاتف: {phone} — البريد: {email} — العنوان: {address}.']
    ] },
    terms: { title: 'الشروط والأحكام', sections: [
      ['1. موضوع الخدمة', 'تعمل ISD TRAVEL وسيطاً بين الزبون ومقدّمي الخدمات (شركات الطيران، الفنادق، منظّمي الجولات، السفارات). تخضع كل خدمة أيضاً لشروط مقدّمها.'],
      ['2. طلب الحجز', 'إرسال طلب عبر الموقع لا يعني تأكيد الحجز. يصبح الحجز مؤكداً بعد التحقق من الدفع وإرسال رسالة تأكيد أو تذكرة من الوكالة.'],
      ['3. الأسعار', 'الأسعار المعروضة في الموقع تقديرية وقابلة للتغيير حسب التوفر وأسعار الصرف. السعر النهائي هو الذي يؤكده المستشار كتابياً قبل الدفع.'],
      ['4. الدفع', 'نقبل الدفع في الوكالة أو عبر BaridiMob وCCP وPayPal وRedotPay وBinance. في الدفع الإلكتروني يجب رفع صورة واضحة لوصل الدفع. لا يُعدّ الدفع مكتملاً إلا بعد التحقق منه.'],
      ['5. مسؤولية الزبون', 'الزبون مسؤول عن صحة الأسماء كما في جواز السفر، وصلاحية الجواز، والتأشيرات والوثائق الصحية المطلوبة، والحضور في المواعيد.'],
      ['6. التأشيرات', 'قرار منح التأشيرة يعود للسفارة وحدها. رسوم خدمة الوكالة مقابل العمل المنجز (الموعد، الملف، الحجوزات) ولا تُسترد في حال الرفض.'],
      ['7. التعديل والإلغاء', 'تخضع لسياسة الإلغاء والاسترداد الخاصة بنا ولشروط شركة الطيران أو الفندق.'],
      ['8. القانون المطبّق', 'تخضع هذه الشروط للقانون الجزائري، وتختص محاكم مقر الوكالة بأي نزاع بعد محاولة الحل الودي.']
    ] },
    privacy: { title: 'سياسة الخصوصية', sections: [
      ['ما نجمعه', 'الاسم، الهاتف، البريد الإلكتروني، تفاصيل الرحلة، معلومات جواز السفر عند الحاجة، وصورة وصل الدفع.'],
      ['لماذا نجمعها', 'لإتمام الحجز، والتواصل معك، وإصدار التذاكر، وتجهيز ملف التأشيرة، والتحقق من الدفع.'],
      ['مع من نشاركها', 'فقط مع مقدّمي الخدمة المعنيين بحجزك (شركة الطيران، الفندق، السفارة أو مركز التأشيرات). لا نبيع بياناتك ولا نستعملها لأغراض أخرى.'],
      ['مدة الحفظ والحماية', 'نحفظ بياناتك طوال المدة اللازمة للخدمة وما يفرضه القانون، في نظام محمي بكلمة مرور.'],
      ['حقوقك', 'يمكنك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها عبر: {email}، وفق القانون 18-07 المتعلق بحماية الأشخاص الطبيعيين في معالجة المعطيات ذات الطابع الشخصي.']
    ] },
    refund: { title: 'سياسة الإلغاء والاسترداد', sections: [
      ['تذاكر الطيران', 'الاسترداد أو التعديل حسب شروط التذكرة التي تحددها شركة الطيران. بعض الأسعار المخفّضة غير قابلة للاسترداد، ونبيّن ذلك لك قبل الدفع.'],
      ['الفنادق', 'حسب شروط الإلغاء المذكورة في تأكيد الحجز (إلغاء مجاني حتى تاريخ معيّن أو غير قابل للاسترداد).'],
      ['العمرة والرحلات المنظّمة', 'يُطبّق جدول الإلغاء الخاص بكل برنامج، ويُسلَّم للزبون كتابياً عند التسجيل.'],
      ['رسوم الخدمة', 'رسوم خدمة الوكالة غير قابلة للاسترداد بعد تنفيذ الخدمة.'],
      ['طريقة الاسترداد', 'يتم الاسترداد بنفس طريقة الدفع الأصلية قدر الإمكان، خلال مدة أقصاها 30 يوماً من استلام المبلغ من مقدّم الخدمة.'],
      ['طلب الإلغاء', 'يُقدَّم كتابياً عبر واتساب أو البريد مع رقم الحجز.']
    ] }
  },
  en: {
    about: { title: 'About us', sections: [
      ['ISD TRAVEL', 'An Algerian travel and tourism agency, "Global Navigation Experts". We help our customers with flights, hotels, Umrah programmes, visa files, group trips and corporate travel.'],
      ['Our mission', 'Every customer should travel with peace of mind: clear prices, written conditions before payment, and an adviser following the file from request to return.'],
      ['Licence', 'Agency licensed by the Ministry of Tourism and Handicrafts, licence number: {license}.'],
      ['Contact', 'Phone: {phone} — Email: {email} — Address: {address}.']
    ] },
    terms: { title: 'Terms and conditions', sections: [
      ['1. Service', 'ISD TRAVEL acts as an intermediary between the customer and service providers (airlines, hotels, tour operators, embassies). Each service is also subject to its provider’s terms.'],
      ['2. Booking requests', 'Sending a request on the website does not confirm a booking. A booking is confirmed once payment is verified and the agency sends a confirmation or ticket.'],
      ['3. Prices', 'Prices shown are indicative and may change with availability and exchange rates. The final price is the one confirmed in writing by your adviser before payment.'],
      ['4. Payment', 'We accept payment at the agency or via BaridiMob, CCP, PayPal, RedotPay and Binance. For online payments a clear photo of the receipt must be uploaded. Payment is complete only once verified.'],
      ['5. Customer responsibility', 'The customer is responsible for names matching the passport, passport validity, required visas and health documents, and being on time.'],
      ['6. Visas', 'Visa decisions belong to the embassy alone. The agency service fee covers work done (appointment, file, reservations) and is not refunded if the visa is refused.'],
      ['7. Changes and cancellations', 'Subject to our cancellation and refund policy and to the airline or hotel conditions.'],
      ['8. Applicable law', 'These terms are governed by Algerian law. Courts at the agency’s location have jurisdiction after an amicable settlement has been attempted.']
    ] },
    privacy: { title: 'Privacy policy', sections: [
      ['What we collect', 'Name, phone, email, trip details, passport information when needed, and payment receipt photos.'],
      ['Why', 'To complete bookings, contact you, issue tickets, prepare visa files and verify payments.'],
      ['Who we share it with', 'Only the providers involved in your booking (airline, hotel, embassy or visa centre). We never sell your data.'],
      ['Retention and security', 'We keep your data as long as needed for the service and as required by law, in a password-protected system.'],
      ['Your rights', 'You can ask to access, correct or delete your data at {email}, in line with Algerian Law 18-07 on personal data protection.']
    ] },
    refund: { title: 'Cancellation and refund policy', sections: [
      ['Flights', 'Refunds or changes follow the fare rules set by the airline. Some discounted fares are non-refundable; we tell you before payment.'],
      ['Hotels', 'According to the cancellation terms in your booking confirmation (free cancellation until a date, or non-refundable).'],
      ['Umrah and tours', 'Each programme has its own cancellation schedule, given to you in writing at registration.'],
      ['Service fees', 'Agency service fees are non-refundable once the service has been performed.'],
      ['How refunds are paid', 'Where possible by the original payment method, within 30 days of receiving the amount from the provider.'],
      ['Requesting a cancellation', 'In writing via WhatsApp or email, with your booking number.']
    ] }
  },
  fr: {
    about: { title: 'À propos', sections: [
      ['ISD TRAVEL', 'Agence de voyage et de tourisme algérienne, « Global Navigation Experts ». Nous accompagnons nos clients pour les vols, hôtels, programmes Omra, dossiers de visa, voyages de groupe et d’affaires.'],
      ['Notre mission', 'Que chaque client voyage serein : prix clairs, conditions écrites avant paiement, et un conseiller qui suit le dossier de la demande au retour.'],
      ['Agrément', 'Agence agréée par le ministère du Tourisme et de l’Artisanat, numéro d’agrément : {license}.'],
      ['Contact', 'Téléphone : {phone} — E-mail : {email} — Adresse : {address}.']
    ] },
    terms: { title: 'Conditions générales', sections: [
      ['1. Objet', 'ISD TRAVEL agit comme intermédiaire entre le client et les prestataires (compagnies aériennes, hôtels, voyagistes, ambassades). Chaque prestation est aussi soumise aux conditions de son prestataire.'],
      ['2. Demande de réservation', 'L’envoi d’une demande ne vaut pas confirmation. La réservation est confirmée après vérification du paiement et envoi d’une confirmation ou d’un billet par l’agence.'],
      ['3. Prix', 'Les prix affichés sont indicatifs et peuvent varier selon la disponibilité et le taux de change. Le prix final est celui confirmé par écrit par votre conseiller avant paiement.'],
      ['4. Paiement', 'Paiement à l’agence ou via BaridiMob, CCP, PayPal, RedotPay et Binance. Pour un paiement en ligne, une photo claire du reçu doit être téléversée. Le paiement n’est acquis qu’après vérification.'],
      ['5. Responsabilité du client', 'Le client est responsable de l’exactitude des noms (passeport), de la validité du passeport, des visas et documents sanitaires, et du respect des horaires.'],
      ['6. Visas', 'La décision appartient à l’ambassade. Les frais de service de l’agence rémunèrent le travail effectué et ne sont pas remboursés en cas de refus.'],
      ['7. Modifications et annulations', 'Selon notre politique d’annulation et les conditions de la compagnie ou de l’hôtel.'],
      ['8. Droit applicable', 'Droit algérien. Les tribunaux du siège de l’agence sont compétents après tentative de règlement amiable.']
    ] },
    privacy: { title: 'Politique de confidentialité', sections: [
      ['Données collectées', 'Nom, téléphone, e-mail, détails du voyage, informations de passeport si nécessaire, photos des reçus de paiement.'],
      ['Finalités', 'Réaliser la réservation, vous contacter, émettre les billets, préparer le dossier de visa, vérifier les paiements.'],
      ['Partage', 'Uniquement avec les prestataires concernés (compagnie, hôtel, ambassade ou centre de visa). Nous ne vendons jamais vos données.'],
      ['Conservation et sécurité', 'Le temps nécessaire au service et exigé par la loi, dans un système protégé par mot de passe.'],
      ['Vos droits', 'Accès, rectification ou suppression via {email}, conformément à la loi 18-07 relative à la protection des données personnelles.']
    ] },
    refund: { title: 'Politique d’annulation et de remboursement', sections: [
      ['Billets d’avion', 'Remboursement ou modification selon les règles tarifaires de la compagnie. Certains tarifs réduits ne sont pas remboursables ; nous vous le précisons avant paiement.'],
      ['Hôtels', 'Selon les conditions d’annulation indiquées dans la confirmation.'],
      ['Omra et circuits', 'Barème d’annulation propre à chaque programme, remis par écrit à l’inscription.'],
      ['Frais de service', 'Non remboursables une fois la prestation réalisée.'],
      ['Modalités', 'Par le moyen de paiement initial si possible, sous 30 jours après réception du montant du prestataire.'],
      ['Demande d’annulation', 'Par écrit via WhatsApp ou e-mail, avec votre numéro de réservation.']
    ] }
  }
};

const LABEL = { ar: 'آخر تحديث', en: 'Last updated', fr: 'Mise à jour' };
const BACK = { ar: 'العودة إلى الرئيسية', en: 'Back to home', fr: 'Retour à l’accueil' };

export const LEGAL_PAGES = ['about', 'terms', 'privacy', 'refund'];

export default function Legal({ page, lang }) {
  const p = PAGES[lang][page];
  useEffect(() => { window.scrollTo(0, 0); }, [page]);
  const fill = (txt) => txt
    .replace('{license}', CONTACT.license || '—').replace('{phone}', CONTACT.phone)
    .replace(/\{email\}/g, CONTACT.email).replace('{address}', CONTACT.address?.[lang] || '');

  return (
    <section className="legal">
      <div className="legal__hero">
        <div className="container container--narrow">
          <img src="/brand/logo-mark.png" alt="" width="56" height="56" />
          <h1>{p.title}</h1>
          <p>{LABEL[lang]}: <span dir="ltr">{UPDATED}</span></p>
        </div>
      </div>
      <div className="container container--narrow legal__body">
        <nav className="legal__nav">
          {LEGAL_PAGES.map((k) => <a key={k} href={`#${k}`} className={k === page ? 'on' : ''}>{PAGES[lang][k].title}</a>)}
        </nav>
        {p.sections.map(([h, txt]) => (
          <div key={h} className="legal__sec">
            <h2>{h}</h2>
            <p>{fill(txt)}</p>
          </div>
        ))}
        <a className="btn btn--primary" href="#top"><Icon name="arrow" size={18} className="flip-rtl" />{BACK[lang]}</a>
      </div>
    </section>
  );
}

export function legalTitle(lang, page) { return PAGES[lang][page]?.title; }
