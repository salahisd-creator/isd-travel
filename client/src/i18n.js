// نصوص الواجهة بثلاث لغات — UI strings in three languages
export const LANGS = [
  { code: 'ar', label: 'العربية', dir: 'rtl' },
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'fr', label: 'Français', dir: 'ltr' }
];

// أسعار صرف تقريبية للعرض فقط — عدّلها حسب سعرك
export const CURRENCIES = {
  DZD: { rate: 150, symbol: 'DA', after: true },
  EUR: { rate: 1, symbol: '€', after: true },
  USD: { rate: 1.08, symbol: '$', after: false }
};

export const T = {
  ar: {
    nav: { flights: 'رحلات الطيران', hotels: 'الفنادق', packages: 'الباقات', activities: 'الأنشطة', services: 'الخدمات', contact: 'اتصل بنا' },
    signIn: 'تسجيل الدخول',
    hero: { kicker: 'وكالة سفر وسياحة', title: 'السفر كما يليق بك', sub: 'طيران، فنادق، عمرة وتأشيرات، بخدمة شخصية من مستشارين يرافقونك قبل الرحلة وبعدها.' },
    tabs: { flights: 'طيران', hotels: 'فنادق', packages: 'طيران + فندق', activities: 'أنشطة' },
    trip: { round: 'ذهاب وإياب', oneway: 'ذهاب فقط', multi: 'وجهات متعددة' },
    cabin: { economy: 'اقتصادية', premium: 'اقتصادية مميزة', business: 'رجال الأعمال', first: 'الأولى' },
    f: { from: 'من', to: 'إلى', depart: 'تاريخ الذهاب', ret: 'تاريخ العودة', travellers: 'المسافرون', city: 'المدينة أو الوجهة', checkin: 'الوصول', checkout: 'المغادرة', guests: 'الضيوف', date: 'التاريخ', cabin: 'الدرجة' },
    search: 'ابحث',
    trust: ['أسعار تنافسية', 'دعم بالهاتف والبريد', 'حجز آمن', 'عروض للعائلات والمجموعات'],
    results: { title: 'نتائج البحث', none: 'لا توجد عروض مطابقة حالياً. أرسل طلباً وسنبحث لك.', request: 'اطلب هذا العرض', close: 'إغلاق' },
    sec: {
      dest: 'وجهات مميزة', destSub: 'مدن وشواطئ ورحلات العمر التي يحبها مسافرونا',
      deals: 'عروض الطيران', dealsSub: 'أسعار ذهاب وإياب من المطارات الجزائرية',
      hotels: 'فنادق مختارة', hotelsSub: 'إقامات نوصي بها في أشهر الوجهات',
      acts: 'جولات وأنشطة', actsSub: 'تذاكر وجولات ورحلات يومية تضيفها لبرنامجك',
      services: 'خدماتنا', servicesSub: 'كل ما تحتاجه لرحلتك في مكان واحد',
      why: 'لماذا ISD TRAVEL', faq: 'أسئلة شائعة', contact: 'تواصل معنا', contactSub: 'أرسل لنا رسالتك وسنرد عليك في أقرب وقت'
    },
    cats: { all: 'الكل', city: 'مدن', beach: 'شواطئ وجزر', culture: 'ثقافة وتاريخ', nature: 'طبيعة ومغامرة', religious: 'عمرة وحج' },
    from: 'ابتداءً من', perNight: 'لليلة', perPerson: 'للشخص', hours: 'ساعات', roundTrip: 'ذهاب وإياب', book: 'احجز',
    sample: 'الأسعار تقديرية وقابلة للتغيير حسب التوفر.',
    services: [
      ['umrah', 'العمرة والحج', 'برامج متكاملة مع الطيران والإقامة والتنقلات.'],
      ['visa', 'التأشيرات', 'نرافقك في تجهيز الملف وفهم الوثائق المطلوبة.'],
      ['shield', 'تأمين السفر', 'تغطية صحية ومرافقة طوال رحلتك.'],
      ['briefcase', 'سفر الشركات', 'حلول لرحلات العمل والمؤتمرات والفرق.'],
      ['heart', 'السياحة العلاجية', 'تنسيق العلاج والسفر والإقامة.'],
      ['users', 'رحلات جماعية', 'رحلات مدرسية وعائلية ومناسبات خاصة.']
    ],
    why: [
      ['star', 'خدمة شخصية', 'مستشار يتابع حجزك من البداية إلى العودة.'],
      ['globe', 'وجهات كثيرة', 'طيران وفنادق وأنشطة حول العالم.'],
      ['lock', 'وضوح تام', 'نشرح لك الشروط والرسوم كتابياً قبل الدفع.'],
      ['phone', 'قريبون منك', 'دعم بالهاتف والبريد بلغتك.']
    ],
    form: { name: 'الاسم الكامل', email: 'البريد الإلكتروني', phone: 'رقم الهاتف', message: 'رسالتك', send: 'إرسال', sent: 'تم الإرسال، سنتواصل معك قريباً.', error: 'تحقق من الحقول المطلوبة وحاول مجدداً.', bookTitle: 'طلب حجز', bookSent: 'تم استلام طلبك، سيتصل بك مستشار قريباً.' },
    news: { title: 'عروض حصرية في بريدك', ph: 'بريدك الإلكتروني', btn: 'اشترك', ok: 'تم الاشتراك.' },
    footer: { about: 'وكالة سفر وسياحة ترافقك في كل خطوة من رحلتك.', company: 'الشركة', aboutUs: 'من نحن', terms: 'الشروط والأحكام', privacy: 'سياسة الخصوصية', help: 'المساعدة', faq: 'الأسئلة الشائعة', findTrip: 'ابحث عن حجزي', contact: 'التواصل', rights: 'جميع الحقوق محفوظة.', lang: 'اللغة', currency: 'العملة' }
  },
  en: {
    nav: { flights: 'Flights', hotels: 'Hotels', packages: 'Packages', activities: 'Activities', services: 'Services', contact: 'Contact' },
    signIn: 'Sign in',
    hero: { kicker: 'Travel and tourism agency', title: 'Travel the way you deserve', sub: 'Flights, hotels, Umrah and visas, with personal advisers who look after you before and after your trip.' },
    tabs: { flights: 'Flights', hotels: 'Hotels', packages: 'Flight + Hotel', activities: 'Activities' },
    trip: { round: 'Round trip', oneway: 'One way', multi: 'Multi-city' },
    cabin: { economy: 'Economy', premium: 'Premium economy', business: 'Business', first: 'First' },
    f: { from: 'From', to: 'To', depart: 'Depart', ret: 'Return', travellers: 'Travellers', city: 'City or destination', checkin: 'Check-in', checkout: 'Check-out', guests: 'Guests', date: 'Date', cabin: 'Cabin' },
    search: 'Search',
    trust: ['Competitive prices', 'Phone and email support', 'Secure booking', 'Family and group offers'],
    results: { title: 'Search results', none: 'No matching offers right now. Send a request and we will search for you.', request: 'Request this offer', close: 'Close' },
    sec: {
      dest: 'Featured destinations', destSub: 'Cities, beaches and once-in-a-lifetime trips our travellers love',
      deals: 'Flight deals', dealsSub: 'Round-trip fares from Algerian airports',
      hotels: 'Selected hotels', hotelsSub: 'Stays we recommend in top destinations',
      acts: 'Tours and activities', actsSub: 'Tickets, tours and day trips to add to your plans',
      services: 'Our services', servicesSub: 'Everything your trip needs, in one place',
      why: 'Why ISD TRAVEL', faq: 'Frequently asked questions', contact: 'Contact us', contactSub: 'Send us a message and we will get back to you soon'
    },
    cats: { all: 'All', city: 'City breaks', beach: 'Beaches and islands', culture: 'Culture and history', nature: 'Nature and adventure', religious: 'Umrah and Hajj' },
    from: 'From', perNight: 'per night', perPerson: 'per person', hours: 'hours', roundTrip: 'Round trip', book: 'Book',
    sample: 'Prices are indicative and may change with availability.',
    services: [
      ['umrah', 'Umrah and Hajj', 'Complete programmes with flights, stays and transfers.'],
      ['visa', 'Visas', 'We help you prepare your file and understand the documents.'],
      ['shield', 'Travel insurance', 'Health cover and assistance throughout your trip.'],
      ['briefcase', 'Corporate travel', 'Business trips, conferences and team travel.'],
      ['heart', 'Medical tourism', 'Treatment, travel and stay, coordinated.'],
      ['users', 'Group trips', 'School, family and special-occasion trips.']
    ],
    why: [
      ['star', 'Personal service', 'One adviser follows your booking from start to return.'],
      ['globe', 'Many destinations', 'Flights, hotels and activities worldwide.'],
      ['lock', 'Full clarity', 'We explain conditions and fees in writing before you pay.'],
      ['phone', 'Close to you', 'Phone and email support in your language.']
    ],
    form: { name: 'Full name', email: 'Email', phone: 'Phone number', message: 'Your message', send: 'Send', sent: 'Sent. We will be in touch soon.', error: 'Check the required fields and try again.', bookTitle: 'Booking request', bookSent: 'Request received. An adviser will call you soon.' },
    news: { title: 'Exclusive offers in your inbox', ph: 'Your email', btn: 'Subscribe', ok: 'Subscribed.' },
    footer: { about: 'A travel and tourism agency with you at every step of your journey.', company: 'Company', aboutUs: 'About us', terms: 'Terms and conditions', privacy: 'Privacy policy', help: 'Help', faq: 'FAQ', findTrip: 'Find my booking', contact: 'Contact', rights: 'All rights reserved.', lang: 'Language', currency: 'Currency' }
  },
  fr: {
    nav: { flights: 'Vols', hotels: 'Hôtels', packages: 'Forfaits', activities: 'Activités', services: 'Services', contact: 'Contact' },
    signIn: 'Se connecter',
    hero: { kicker: 'Agence de voyage et de tourisme', title: 'Voyagez comme vous le méritez', sub: 'Vols, hôtels, Omra et visas, avec des conseillers personnels qui vous accompagnent avant et après votre voyage.' },
    tabs: { flights: 'Vols', hotels: 'Hôtels', packages: 'Vol + Hôtel', activities: 'Activités' },
    trip: { round: 'Aller-retour', oneway: 'Aller simple', multi: 'Multi-destinations' },
    cabin: { economy: 'Économique', premium: 'Premium éco', business: 'Affaires', first: 'Première' },
    f: { from: 'De', to: 'À', depart: 'Départ', ret: 'Retour', travellers: 'Voyageurs', city: 'Ville ou destination', checkin: 'Arrivée', checkout: 'Départ', guests: 'Personnes', date: 'Date', cabin: 'Classe' },
    search: 'Rechercher',
    trust: ['Prix compétitifs', 'Assistance par téléphone et e-mail', 'Réservation sécurisée', 'Offres familles et groupes'],
    results: { title: 'Résultats', none: 'Aucune offre correspondante pour l’instant. Envoyez une demande et nous chercherons pour vous.', request: 'Demander cette offre', close: 'Fermer' },
    sec: {
      dest: 'Destinations phares', destSub: 'Villes, plages et voyages inoubliables que nos clients adorent',
      deals: 'Offres de vols', dealsSub: 'Tarifs aller-retour depuis les aéroports algériens',
      hotels: 'Hôtels sélectionnés', hotelsSub: 'Nos séjours recommandés dans les grandes destinations',
      acts: 'Excursions et activités', actsSub: 'Billets, visites et excursions à ajouter à votre programme',
      services: 'Nos services', servicesSub: 'Tout ce qu’il faut pour votre voyage, au même endroit',
      why: 'Pourquoi ISD TRAVEL', faq: 'Questions fréquentes', contact: 'Contactez-nous', contactSub: 'Envoyez-nous un message, nous vous répondrons rapidement'
    },
    cats: { all: 'Tout', city: 'Villes', beach: 'Plages et îles', culture: 'Culture et histoire', nature: 'Nature et aventure', religious: 'Omra et Hajj' },
    from: 'À partir de', perNight: 'par nuit', perPerson: 'par personne', hours: 'heures', roundTrip: 'Aller-retour', book: 'Réserver',
    sample: 'Prix indicatifs, susceptibles de changer selon la disponibilité.',
    services: [
      ['umrah', 'Omra et Hajj', 'Programmes complets avec vols, hébergement et transferts.'],
      ['visa', 'Visas', 'Nous vous aidons à préparer votre dossier.'],
      ['shield', 'Assurance voyage', 'Couverture santé et assistance pendant votre voyage.'],
      ['briefcase', 'Voyages d’affaires', 'Déplacements, conférences et voyages d’équipe.'],
      ['heart', 'Tourisme médical', 'Soins, voyage et séjour coordonnés.'],
      ['users', 'Voyages de groupe', 'Voyages scolaires, familiaux et événements.']
    ],
    why: [
      ['star', 'Service personnel', 'Un conseiller suit votre réservation du départ au retour.'],
      ['globe', 'Nombreuses destinations', 'Vols, hôtels et activités dans le monde entier.'],
      ['lock', 'Transparence totale', 'Conditions et frais expliqués par écrit avant le paiement.'],
      ['phone', 'Proches de vous', 'Assistance par téléphone et e-mail dans votre langue.']
    ],
    form: { name: 'Nom complet', email: 'E-mail', phone: 'Téléphone', message: 'Votre message', send: 'Envoyer', sent: 'Envoyé. Nous vous recontactons bientôt.', error: 'Vérifiez les champs obligatoires et réessayez.', bookTitle: 'Demande de réservation', bookSent: 'Demande reçue. Un conseiller vous appellera bientôt.' },
    news: { title: 'Offres exclusives par e-mail', ph: 'Votre e-mail', btn: 'S’abonner', ok: 'Abonnement confirmé.' },
    footer: { about: 'Une agence de voyage et de tourisme à vos côtés à chaque étape.', company: 'Société', aboutUs: 'À propos', terms: 'Conditions générales', privacy: 'Confidentialité', help: 'Aide', faq: 'FAQ', findTrip: 'Retrouver ma réservation', contact: 'Contact', rights: 'Tous droits réservés.', lang: 'Langue', currency: 'Devise' }
  }
};

// بيانات التواصل — ضع بياناتك الحقيقية هنا
export const CONTACT = {
  phone: '+213 000 00 00 00',
  whatsapp: '213000000000', // رقم واتساب بدون + وبدون مسافات
  email: 'connect@isdtravel.com',
  website: 'www.isdtravel.com',
  license: '0000/2026', // رقم اعتماد الوكالة — مؤقت، غيّره من لوحة الإدارة
  address: { ar: 'الجزائر العاصمة، الجزائر', en: 'Algiers, Algeria', fr: 'Alger, Algérie' },
  facebook: 'https://facebook.com/',
  instagram: 'https://instagram.com/',
  tiktok: 'https://tiktok.com/',
  telegram: 'https://t.me/'
};

// حسابات الدفع — ضع أرقامك الحقيقية هنا
export const PAYMENT_ACCOUNTS = {
  baridimob: { label: 'BaridiMob', value: 'RIP: 00799999 0000000000 00', color: '#F7C600' },
  ccp: { label: 'CCP', value: 'CCP: 0000000000  clé 00', color: '#FFD200' },
  paypal: { label: 'PayPal', value: 'payments@isdtravel.com', color: '#003087' },
  redotpay: { label: 'RedotPay', value: 'RedotPay ID: 000000000', color: '#E53935' },
  binance: { label: 'Binance (USDT)', value: 'Binance Pay ID: 000000000', color: '#F0B90B' }
};

// صور حقيقية من Unsplash (مجانية الاستعمال)
// يقبل رقم صورة Unsplash أو رابط صورة كامل (من لوحة الإدارة)
const MOBILE = typeof window !== 'undefined' && window.innerWidth < 640;
export const photo = (id, w = 800) => (w = MOBILE ? Math.min(w, 640) : w, !id ? '/media/hero-poster.jpg'
  : /^(https?:)?\/\//.test(id) || id.startsWith('/') ? id
  : `https://images.unsplash.com/photo-${id}?w=${w}&q=${MOBILE ? 70 : 80}&auto=format&fit=crop`);

const EXTRA = {
  ar: {
    tagline: 'خبراء السفر حول العالم',
    bar: { home: 'الرئيسية', book: 'احجز', visa: 'تأشيرة', track: 'حجزي', chat: 'واتساب' },
    refundLink: 'سياسة الإلغاء والاسترداد', licenseLabel: 'رقم الاعتماد', trackHint: 'تابع حالة طلبك في أي وقت من «ابحث عن حجزي» برقم الحجز ورقم هاتفك.',
    nav2: { visa: 'التأشيرات', reviews: 'آراء العملاء', owner: 'دخول المالك' },
    visa: {
      title: 'خدمات التأشيرات', sub: 'نرافقك في ملف التأشيرة من الموعد إلى الاستلام',
      kinds: { appointment: 'حجز موعد + ملف', visa: 'تأشيرة سفارة', evisa: 'تأشيرة إلكترونية', umrah: 'عمرة وسياحة' },
      days: 'مدة المعالجة', dayUnit: 'يوم', fee: 'رسوم الخدمة', available: 'متوفرة', unavailable: 'غير متوفرة حالياً', request: 'اطلب الخدمة',
      services: [['calendar', 'حجز موعد السفارة', 'نحجز لك موعد TLS أو VFS أو BLS في أقرب تاريخ متاح.'], ['visa', 'تجهيز ومراجعة الملف', 'نراجع وثائقك ونرتبها حسب متطلبات كل سفارة.'], ['plane', 'حجز طيران للتأشيرة', 'حجز مؤكد يُقدَّم في ملف التأشيرة.'], ['bed', 'حجز فندق للتأشيرة', 'حجز إقامة باسمك طوال مدة الرحلة.'], ['shield', 'تأمين السفر', 'تأمين مقبول لدى سفارات شنغن.'], ['file', 'ترجمة الوثائق', 'ترجمة رسمية للوثائق المطلوبة.']],
      servicesTitle: 'ماذا نقدّم لك', service: 'نوع الخدمة', country: 'البلد', date: 'التاريخ المرغوب للسفر', passport: 'تاريخ انتهاء جواز السفر', notes: 'ملاحظات', formTitle: 'طلب خدمة تأشيرة', sent: 'تم استلام طلبك، سيتصل بك مستشار التأشيرات قريباً.',
      note: 'شروط التأشيرات تتغير باستمرار. نؤكد لك الوثائق والرسوم الرسمية قبل إيداع الملف.'
    },
    reviews: {
      title: 'آراء عملائنا', sub: 'تجارب حقيقية من مسافرين سافروا معنا', empty: 'لا توجد آراء منشورة بعد. كن أول من يشاركنا تجربته.',
      write: 'شاركنا رأيك بعد رحلتك', name: 'اسمك', trip: 'الرحلة أو الوجهة', comment: 'رأيك', rating: 'تقييمك', bookingRef: 'رقم الحجز (اختياري)',
      send: 'أرسل رأيك', sent: 'شكراً لك! سيظهر رأيك بعد مراجعته.', avg: 'متوسط التقييم', count: 'رأي'
    },

    hero: { kicker: 'وكالة سفر وسياحة', title: 'السفر كما يليق بك', sub: 'اكتشف العالم معنا: طيران، فنادق 5 نجوم، عمرة وتأشيرات، بخدمة شخصية من البداية حتى العودة.', cta: 'اكتشف الوجهات', cta2: 'تواصل عبر واتساب' },
    pay: {
      title: 'طريقة الدفع', agency: 'الدفع في الوكالة', agencyNote: 'ادفع نقداً عند زيارتك لوكالتنا بعد تأكيد الحجز.',
      sendTo: 'أرسل المبلغ إلى:', copy: 'نسخ', copied: 'تم النسخ',
      warnTitle: 'مهم جداً قبل الإرسال',
      warn: 'بعد الدفع، ارفع صورة واضحة لوصل الدفع (Capture). يجب أن يظهر فيها: المبلغ، التاريخ، ورقم العملية. واكتب اسمك الكامل في ملاحظة التحويل إن أمكن. لن يُؤكَّد الحجز بدون صورة الوصل.',
      receipt: 'صورة وصل الدفع *', choose: 'اختر صورة', change: 'تغيير الصورة', ref: 'رقم العملية / المرجع',
      needReceipt: 'ارفع صورة وصل الدفع أولاً.', tooLarge: 'حجم الصورة كبير، الحد الأقصى 5MB.', yourRef: 'رقم حجزك:'
    },
    steps: { title: 'كيف تحجز معنا؟', list: [['search', 'ابحث واختر', 'اختر وجهتك ورحلتك أو فندقك.'], ['user', 'أرسل طلبك', 'املأ بياناتك واختر طريقة الدفع.'], ['check', 'نؤكد لك', 'يتصل بك مستشار ويرسل لك التذاكر.']] },
    channels: { title: 'تواصل معنا عبر', whatsapp: 'واتساب', gmail: 'البريد', phone: 'اتصال', facebook: 'فيسبوك', instagram: 'إنستغرام', tiktok: 'تيك توك', telegram: 'تيليغرام', website: 'الموقع' },
    credit: 'الصور من Unsplash للتوضيح.',
    form: { ...T.ar.form, server: 'الخادم غير متاح حالياً. تواصل معنا عبر واتساب أو أعد المحاولة لاحقاً.' }
  },
  en: {
    tagline: 'Global Navigation Experts',
    bar: { home: 'Home', book: 'Book', visa: 'Visa', track: 'My trip', chat: 'WhatsApp' },
    refundLink: 'Cancellation and refunds', licenseLabel: 'Licence no.', trackHint: 'Follow your request anytime in “Find my booking” with your booking number and phone.',
    nav2: { visa: 'Visas', reviews: 'Reviews', owner: 'Owner login' },
    visa: {
      title: 'Visa services', sub: 'We guide your visa file from appointment to collection',
      kinds: { appointment: 'Appointment + file', visa: 'Embassy visa', evisa: 'e-Visa', umrah: 'Umrah and tourism' },
      days: 'Processing time', dayUnit: 'days', fee: 'Service fee', available: 'Available', unavailable: 'Currently unavailable', request: 'Request service',
      services: [['calendar', 'Embassy appointment', 'We book your TLS, VFS or BLS appointment at the earliest date.'], ['visa', 'File preparation and review', 'We check and organise your documents for each embassy.'], ['plane', 'Flight reservation for visa', 'A confirmed reservation for your visa file.'], ['bed', 'Hotel booking for visa', 'Accommodation in your name for the whole stay.'], ['shield', 'Travel insurance', 'Insurance accepted by Schengen embassies.'], ['file', 'Document translation', 'Certified translation of required documents.']],
      servicesTitle: 'What we offer', service: 'Service type', country: 'Country', date: 'Preferred travel date', passport: 'Passport expiry date', notes: 'Notes', formTitle: 'Visa service request', sent: 'Request received. A visa adviser will call you soon.',
      note: 'Visa rules change often. We confirm the official documents and fees before submitting your file.'
    },
    reviews: {
      title: 'What our customers say', sub: 'Real experiences from travellers who flew with us', empty: 'No published reviews yet. Be the first to share your experience.',
      write: 'Share your feedback after your trip', name: 'Your name', trip: 'Trip or destination', comment: 'Your review', rating: 'Your rating', bookingRef: 'Booking number (optional)',
      send: 'Send review', sent: 'Thank you! Your review will appear after moderation.', avg: 'Average rating', count: 'reviews'
    },

    hero: { kicker: 'Travel and tourism agency', title: 'Travel the way you deserve', sub: 'Discover the world with us: flights, 5-star hotels, Umrah and visas, with personal service from departure to return.', cta: 'Explore destinations', cta2: 'Chat on WhatsApp' },
    pay: {
      title: 'Payment method', agency: 'Pay at the agency', agencyNote: 'Pay in cash at our agency once your booking is confirmed.',
      sendTo: 'Send the amount to:', copy: 'Copy', copied: 'Copied',
      warnTitle: 'Important before sending',
      warn: 'After paying, upload a clear photo (screenshot) of your payment receipt. It must show the amount, the date and the transaction number. Add your full name to the transfer note if possible. Your booking will not be confirmed without the receipt.',
      receipt: 'Payment receipt photo *', choose: 'Choose image', change: 'Change image', ref: 'Transaction number / reference',
      needReceipt: 'Upload your payment receipt first.', tooLarge: 'Image too large, 5MB maximum.', yourRef: 'Your booking number:'
    },
    steps: { title: 'How booking works', list: [['search', 'Search and choose', 'Pick your destination, flight or hotel.'], ['user', 'Send your request', 'Fill in your details and choose how to pay.'], ['check', 'We confirm', 'An adviser calls you and sends your tickets.']] },
    channels: { title: 'Reach us on', whatsapp: 'WhatsApp', gmail: 'Email', phone: 'Call', facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', telegram: 'Telegram', website: 'Website' },
    credit: 'Illustrative photos from Unsplash.',
    form: { ...T.en.form, server: 'The server is unavailable right now. Contact us on WhatsApp or try again later.' }
  },
  fr: {
    tagline: 'Experts du voyage dans le monde',
    bar: { home: 'Accueil', book: 'Réserver', visa: 'Visa', track: 'Mon voyage', chat: 'WhatsApp' },
    refundLink: 'Annulation et remboursement', licenseLabel: 'N° d’agrément', trackHint: 'Suivez votre demande à tout moment dans « Retrouver ma réservation » avec votre numéro et votre téléphone.',
    nav2: { visa: 'Visas', reviews: 'Avis', owner: 'Espace gérant' },
    visa: {
      title: 'Services visa', sub: 'Nous suivons votre dossier du rendez-vous jusqu’au retrait',
      kinds: { appointment: 'Rendez-vous + dossier', visa: 'Visa ambassade', evisa: 'e-Visa', umrah: 'Omra et tourisme' },
      days: 'Délai de traitement', dayUnit: 'jours', fee: 'Frais de service', available: 'Disponible', unavailable: 'Indisponible pour le moment', request: 'Demander',
      services: [['calendar', 'Rendez-vous ambassade', 'Nous réservons votre rendez-vous TLS, VFS ou BLS au plus tôt.'], ['visa', 'Préparation du dossier', 'Nous vérifions et organisons vos documents.'], ['plane', 'Réservation de vol pour visa', 'Une réservation confirmée pour votre dossier.'], ['bed', 'Réservation d’hôtel pour visa', 'Hébergement à votre nom pour tout le séjour.'], ['shield', 'Assurance voyage', 'Assurance acceptée par les ambassades Schengen.'], ['file', 'Traduction des documents', 'Traduction officielle des documents requis.']],
      servicesTitle: 'Nos prestations', service: 'Type de service', country: 'Pays', date: 'Date de voyage souhaitée', passport: 'Expiration du passeport', notes: 'Remarques', formTitle: 'Demande de service visa', sent: 'Demande reçue. Un conseiller visa vous appellera bientôt.',
      note: 'Les règles de visa changent souvent. Nous confirmons les documents et frais officiels avant le dépôt.'
    },
    reviews: {
      title: 'L’avis de nos clients', sub: 'De vraies expériences de voyageurs partis avec nous', empty: 'Aucun avis publié pour l’instant. Soyez le premier à partager votre expérience.',
      write: 'Donnez votre avis après votre voyage', name: 'Votre nom', trip: 'Voyage ou destination', comment: 'Votre avis', rating: 'Votre note', bookingRef: 'N° de réservation (facultatif)',
      send: 'Envoyer l’avis', sent: 'Merci ! Votre avis apparaîtra après validation.', avg: 'Note moyenne', count: 'avis'
    },

    hero: { kicker: 'Agence de voyage et de tourisme', title: 'Voyagez comme vous le méritez', sub: 'Découvrez le monde avec nous : vols, hôtels 5 étoiles, Omra et visas, avec un service personnalisé du départ au retour.', cta: 'Voir les destinations', cta2: 'Écrire sur WhatsApp' },
    pay: {
      title: 'Mode de paiement', agency: 'Payer à l’agence', agencyNote: 'Payez en espèces à l’agence après confirmation de la réservation.',
      sendTo: 'Envoyez le montant à :', copy: 'Copier', copied: 'Copié',
      warnTitle: 'Important avant l’envoi',
      warn: 'Après le paiement, téléversez une photo claire (capture) du reçu. Elle doit montrer le montant, la date et le numéro de transaction. Indiquez votre nom complet dans le motif du virement si possible. La réservation ne sera pas confirmée sans le reçu.',
      receipt: 'Photo du reçu de paiement *', choose: 'Choisir une image', change: 'Changer l’image', ref: 'Numéro de transaction / référence',
      needReceipt: 'Téléversez d’abord le reçu de paiement.', tooLarge: 'Image trop lourde, 5 Mo maximum.', yourRef: 'Votre numéro de réservation :'
    },
    steps: { title: 'Comment réserver ?', list: [['search', 'Cherchez et choisissez', 'Choisissez votre destination, vol ou hôtel.'], ['user', 'Envoyez la demande', 'Remplissez vos informations et le mode de paiement.'], ['check', 'Nous confirmons', 'Un conseiller vous appelle et envoie vos billets.']] },
    channels: { title: 'Contactez-nous sur', whatsapp: 'WhatsApp', gmail: 'E-mail', phone: 'Appeler', facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', telegram: 'Telegram', website: 'Site web' },
    credit: 'Photos d’illustration : Unsplash.',
    form: { ...T.fr.form, server: 'Le serveur est indisponible. Contactez-nous sur WhatsApp ou réessayez plus tard.' }
  }
};
for (const l of Object.keys(EXTRA)) {
  const { hero, ...rest } = EXTRA[l];
  Object.assign(T[l], rest);
  T[l].hero = { ...T[l].hero, ...hero };
}
