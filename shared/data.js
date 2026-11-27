// بيانات تجريبية — عدّلها بعروضك وأسعارك الحقيقية
// Sample data — replace with your real offers and prices. Prices are in EUR.

export const destinations = [
  { id: 'istanbul', img: '1589561454226-796a8aa89b05', cat: 'city', price: 189, colors: ['#2F86D6', '#7FBDF0'],
    name: { ar: 'إسطنبول', en: 'Istanbul', fr: 'Istanbul' },
    country: { ar: 'تركيا', en: 'Turkey', fr: 'Turquie' } },
  { id: 'dubai', img: '1512453979798-5ea266f8880c', cat: 'city', price: 349, colors: ['#155A99', '#C9A86A'],
    name: { ar: 'دبي', en: 'Dubai', fr: 'Dubaï' },
    country: { ar: 'الإمارات', en: 'UAE', fr: 'Émirats arabes unis' } },
  { id: 'makkah', img: '1693590614566-1d3ea9ef32f7', cat: 'religious', price: 520, colors: ['#0F4C81', '#C9A86A'],
    name: { ar: 'مكة المكرمة', en: 'Makkah', fr: 'La Mecque' },
    country: { ar: 'السعودية', en: 'Saudi Arabia', fr: 'Arabie saoudite' } },
  { id: 'paris', img: '1502602898657-3e91760cbb34', cat: 'city', price: 149, colors: ['#4A9BE0', '#B5D4F4'],
    name: { ar: 'باريس', en: 'Paris', fr: 'Paris' },
    country: { ar: 'فرنسا', en: 'France', fr: 'France' } },
  { id: 'maldives', img: '1590523277543-a94d2e4eb00b', cat: 'beach', price: 1190, colors: ['#1BA6C9', '#9FE1CB'],
    name: { ar: 'المالديف', en: 'Maldives', fr: 'Maldives' },
    country: { ar: 'المالديف', en: 'Maldives', fr: 'Maldives' } },
  { id: 'kualalumpur', img: '1472017053394-b29fded587cd', cat: 'nature', price: 610, colors: ['#1D7F6E', '#7FBDF0'],
    name: { ar: 'كوالالمبور', en: 'Kuala Lumpur', fr: 'Kuala Lumpur' },
    country: { ar: 'ماليزيا', en: 'Malaysia', fr: 'Malaisie' } },
  { id: 'cairo', img: '1600520611035-84157ad4084d', cat: 'culture', price: 260, colors: ['#C9A86A', '#E9D8B4'],
    name: { ar: 'القاهرة', en: 'Cairo', fr: 'Le Caire' },
    country: { ar: 'مصر', en: 'Egypt', fr: 'Égypte' } },
  { id: 'bali', img: '1604999333679-b86d54738315', cat: 'beach', price: 890, colors: ['#2F86D6', '#9FE1CB'],
    name: { ar: 'بالي', en: 'Bali', fr: 'Bali' },
    country: { ar: 'إندونيسيا', en: 'Indonesia', fr: 'Indonésie' } }
];

export const flightDeals = [
  { id: 1, from: 'ALG', to: 'IST', toId: 'istanbul', airline: 'Turkish Airlines', price: 189, trip: 'round' },
  { id: 2, from: 'ALG', to: 'DXB', toId: 'dubai', airline: 'Emirates', price: 349, trip: 'round' },
  { id: 3, from: 'ALG', to: 'JED', toId: 'makkah', airline: 'Saudia', price: 420, trip: 'round' },
  { id: 4, from: 'ORN', to: 'CDG', toId: 'paris', airline: 'Air Algérie', price: 149, trip: 'round' },
  { id: 5, from: 'ALG', to: 'CAI', toId: 'cairo', airline: 'EgyptAir', price: 260, trip: 'round' },
  { id: 6, from: 'CZL', to: 'IST', toId: 'istanbul', airline: 'Turkish Airlines', price: 205, trip: 'round' },
  { id: 7, from: 'ALG', to: 'KUL', toId: 'kualalumpur', airline: 'Qatar Airways', price: 610, trip: 'round' },
  { id: 8, from: 'ALG', to: 'MLE', toId: 'maldives', airline: 'Emirates', price: 780, trip: 'round' }
];

export const hotels = [
  { id: 1, img: '1625244724120-1fd1d34d00f6', stars: 5, price: 140, city: 'istanbul',
    name: { ar: 'فندق مطل على البوسفور', en: 'Bosphorus-view hotel', fr: 'Hôtel vue sur le Bosphore' } },
  { id: 2, img: '1540541338287-41700207dee6', stars: 5, price: 210, city: 'dubai',
    name: { ar: 'منتجع على الشاطئ', en: 'Beachfront resort', fr: 'Resort en bord de mer' } },
  { id: 3, img: '1618773928121-c32242e63f39', stars: 5, price: 95, city: 'makkah',
    name: { ar: 'فندق قريب من الحرم', en: 'Hotel near the Haram', fr: 'Hôtel proche du Haram' } },
  { id: 4, img: '1723465308831-29da05e011f3', stars: 5, price: 120, city: 'paris',
    name: { ar: 'فندق بوتيك وسط المدينة', en: 'City-centre boutique hotel', fr: 'Hôtel boutique au centre-ville' } },
  { id: 5, img: '1697898109604-e06e88b15271', stars: 5, price: 420, city: 'maldives',
    name: { ar: 'فيلا فوق الماء', en: 'Overwater villa', fr: 'Villa sur pilotis' } },
  { id: 6, img: '1678913308053-316cee77afe9', stars: 5, price: 70, city: 'kualalumpur',
    name: { ar: 'فندق بإطلالة على البرجين', en: 'Twin-towers view hotel', fr: 'Hôtel vue sur les tours' } }
];

export const activities = [
  { id: 1, img: '1683185466535-d52e8ead355c', city: 'istanbul', price: 25, hours: 2, icon: 'ship',
    name: { ar: 'رحلة بحرية في البوسفور', en: 'Bosphorus cruise', fr: 'Croisière sur le Bosphore' } },
  { id: 2, img: '1624062999726-083e5268525d', city: 'dubai', price: 55, hours: 6, icon: 'sun',
    name: { ar: 'سفاري الصحراء مع عشاء', en: 'Desert safari with dinner', fr: 'Safari dans le désert avec dîner' } },
  { id: 3, img: '1503177119275-0aa32b3a9368', city: 'cairo', price: 45, hours: 5, icon: 'pyramid',
    name: { ar: 'جولة الأهرامات وأبو الهول', en: 'Pyramids and Sphinx tour', fr: 'Visite des pyramides et du Sphinx' } },
  { id: 4, img: '1631152282084-b8f1b380ccab', city: 'istanbul', price: 190, hours: 3, icon: 'balloon',
    name: { ar: 'منطاد كابادوكيا', en: 'Cappadocia balloon flight', fr: 'Montgolfière en Cappadoce' } },
  { id: 5, img: '1546026423-cc4642628d2b', city: 'maldives', price: 80, hours: 4, icon: 'wave',
    name: { ar: 'غطس مع الشعاب المرجانية', en: 'Coral reef snorkelling', fr: 'Snorkeling sur le récif' } },
  { id: 6, img: '1431274172761-fca41d930114', city: 'paris', price: 35, hours: 2, icon: 'tower',
    name: { ar: 'صعود برج إيفل', en: 'Eiffel Tower summit', fr: 'Sommet de la tour Eiffel' } }
];

export const faqs = [
  { q: { ar: 'كيف أحجز رحلة مع ISD TRAVEL؟', en: 'How do I book a trip with ISD TRAVEL?', fr: 'Comment réserver un voyage avec ISD TRAVEL ?' },
    a: { ar: 'ابحث عن رحلتك من الصفحة الرئيسية، ثم أرسل طلب الحجز وسيتصل بك أحد مستشارينا لتأكيد التفاصيل والسعر النهائي.',
         en: 'Search for your trip on the home page, then send a booking request. One of our advisers will contact you to confirm the details and final price.',
         fr: 'Recherchez votre voyage depuis la page d’accueil, puis envoyez une demande de réservation. Un conseiller vous contactera pour confirmer les détails et le prix final.' } },
  { q: { ar: 'هل تساعدونني في التأشيرة؟', en: 'Can you help with my visa?', fr: 'Pouvez-vous m’aider pour le visa ?' },
    a: { ar: 'نعم، نرافقك في تجهيز ملف التأشيرة ونشرح لك الوثائق المطلوبة لكل بلد.',
         en: 'Yes. We help you prepare your visa file and explain the documents each country requires.',
         fr: 'Oui. Nous vous aidons à préparer votre dossier de visa et vous expliquons les documents exigés par chaque pays.' } },
  { q: { ar: 'هل يمكنني تعديل الحجز أو إلغاؤه؟', en: 'Can I change or cancel my booking?', fr: 'Puis-je modifier ou annuler ma réservation ?' },
    a: { ar: 'يعتمد ذلك على شروط شركة الطيران أو الفندق. نوضّح لك هذه الشروط كتابياً قبل الدفع.',
         en: 'It depends on the airline or hotel rules. We explain those conditions in writing before you pay.',
         fr: 'Cela dépend des conditions de la compagnie ou de l’hôtel. Nous vous les expliquons par écrit avant le paiement.' } },
  { q: { ar: 'ما طرق الدفع المتاحة؟', en: 'Which payment methods do you accept?', fr: 'Quels moyens de paiement acceptez-vous ?' },
    a: { ar: 'يمكنك الدفع في وكالتنا أو بالطرق التي يؤكدها لك المستشار عند الحجز.',
         en: 'You can pay at our agency or by the methods your adviser confirms when you book.',
         fr: 'Vous pouvez payer à l’agence ou par les moyens confirmés par votre conseiller lors de la réservation.' } }
];

// خدمات التأشيرات — الأسعار تقديرية لرسوم الخدمة (يمكن تعديلها من لوحة الإدارة)
export const visas = [
  { id: 'fr', code: 'FR', kind: 'appointment', days: '15-45', price: 60, available: true,
    country: { ar: 'فرنسا (شنغن)', en: 'France (Schengen)', fr: 'France (Schengen)' } },
  { id: 'es', code: 'ES', kind: 'appointment', days: '15-45', price: 60, available: true,
    country: { ar: 'إسبانيا (شنغن)', en: 'Spain (Schengen)', fr: 'Espagne (Schengen)' } },
  { id: 'it', code: 'IT', kind: 'appointment', days: '15-45', price: 60, available: true,
    country: { ar: 'إيطاليا (شنغن)', en: 'Italy (Schengen)', fr: 'Italie (Schengen)' } },
  { id: 'tr', code: 'TR', kind: 'visa', days: '5-15', price: 45, available: true,
    country: { ar: 'تركيا', en: 'Turkey', fr: 'Turquie' } },
  { id: 'ae', code: 'AE', kind: 'evisa', days: '3-7', price: 120, available: true,
    country: { ar: 'الإمارات', en: 'UAE', fr: 'Émirats arabes unis' } },
  { id: 'sa', code: 'SA', kind: 'umrah', days: '2-7', price: 150, available: true,
    country: { ar: 'السعودية (عمرة وسياحة)', en: 'Saudi Arabia (Umrah and tourism)', fr: 'Arabie saoudite (Omra et tourisme)' } },
  { id: 'eg', code: 'EG', kind: 'visa', days: '5-10', price: 40, available: true,
    country: { ar: 'مصر', en: 'Egypt', fr: 'Égypte' } },
  { id: 'ca', code: 'CA', kind: 'appointment', days: '30-90', price: 90, available: true,
    country: { ar: 'كندا', en: 'Canada', fr: 'Canada' } },
  { id: 'gb', code: 'GB', kind: 'appointment', days: '15-30', price: 80, available: true,
    country: { ar: 'المملكة المتحدة', en: 'United Kingdom', fr: 'Royaume-Uni' } },
  { id: 'us', code: 'US', kind: 'appointment', days: '30-120', price: 90, available: false,
    country: { ar: 'الولايات المتحدة', en: 'United States', fr: 'États-Unis' } }
];
