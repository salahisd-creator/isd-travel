// المطارات والوجهات المتاحة في البحث — أضف أو احذف من هنا
// mode: 'from' مطارات الانطلاق (الجزائر) · 'to' الوجهات

export const FROM_AIRPORTS = [
  { code: 'ALG', ar: 'الجزائر العاصمة', en: 'Algiers', fr: 'Alger' },
  { code: 'ORN', ar: 'وهران', en: 'Oran', fr: 'Oran' },
  { code: 'CZL', ar: 'قسنطينة', en: 'Constantine', fr: 'Constantine' },
  { code: 'AAE', ar: 'عنابة', en: 'Annaba', fr: 'Annaba' },
  { code: 'TLM', ar: 'تلمسان', en: 'Tlemcen', fr: 'Tlemcen' },
  { code: 'QSF', ar: 'سطيف', en: 'Setif', fr: 'Sétif' },
  { code: 'BJA', ar: 'بجاية', en: 'Bejaia', fr: 'Béjaïa' },
  { code: 'BLJ', ar: 'باتنة', en: 'Batna', fr: 'Batna' },
  { code: 'BSK', ar: 'بسكرة', en: 'Biskra', fr: 'Biskra' },
  { code: 'CFK', ar: 'الشلف', en: 'Chlef', fr: 'Chlef' },
  { code: 'GJL', ar: 'جيجل', en: 'Jijel', fr: 'Jijel' },
  { code: 'GHA', ar: 'غرداية', en: 'Ghardaia', fr: 'Ghardaïa' },
  { code: 'OGX', ar: 'ورقلة', en: 'Ouargla', fr: 'Ouargla' },
  { code: 'HME', ar: 'حاسي مسعود', en: 'Hassi Messaoud', fr: 'Hassi Messaoud' },
  { code: 'CBH', ar: 'بشار', en: 'Bechar', fr: 'Béchar' },
  { code: 'TMR', ar: 'تمنراست', en: 'Tamanrasset', fr: 'Tamanrasset' }
];

export const TO_AIRPORTS = [
  { group: 'popular', code: 'IST', ar: 'إسطنبول', en: 'Istanbul', fr: 'Istanbul' },
  { group: 'popular', code: 'DXB', ar: 'دبي', en: 'Dubai', fr: 'Dubaï' },
  { group: 'popular', code: 'JED', ar: 'جدة (مكة المكرمة)', en: 'Jeddah (Makkah)', fr: 'Djeddah (La Mecque)' },
  { group: 'popular', code: 'MED', ar: 'المدينة المنورة', en: 'Madinah', fr: 'Médine' },
  { group: 'popular', code: 'CDG', ar: 'باريس', en: 'Paris', fr: 'Paris' },
  { group: 'popular', code: 'CAI', ar: 'القاهرة', en: 'Cairo', fr: 'Le Caire' },
  { group: 'popular', code: 'TUN', ar: 'تونس', en: 'Tunis', fr: 'Tunis' },
  { group: 'europe', code: 'MRS', ar: 'مرسيليا', en: 'Marseille', fr: 'Marseille' },
  { group: 'europe', code: 'LYS', ar: 'ليون', en: 'Lyon', fr: 'Lyon' },
  { group: 'europe', code: 'BCN', ar: 'برشلونة', en: 'Barcelona', fr: 'Barcelone' },
  { group: 'europe', code: 'MAD', ar: 'مدريد', en: 'Madrid', fr: 'Madrid' },
  { group: 'europe', code: 'FCO', ar: 'روما', en: 'Rome', fr: 'Rome' },
  { group: 'europe', code: 'LHR', ar: 'لندن', en: 'London', fr: 'Londres' },
  { group: 'europe', code: 'AYT', ar: 'أنطاليا', en: 'Antalya', fr: 'Antalya' },
  { group: 'asia', code: 'DOH', ar: 'الدوحة', en: 'Doha', fr: 'Doha' },
  { group: 'asia', code: 'KUL', ar: 'كوالالمبور', en: 'Kuala Lumpur', fr: 'Kuala Lumpur' },
  { group: 'asia', code: 'DPS', ar: 'بالي', en: 'Bali', fr: 'Bali' },
  { group: 'asia', code: 'MLE', ar: 'المالديف', en: 'Maldives', fr: 'Maldives' },
  { group: 'america', code: 'YUL', ar: 'مونتريال', en: 'Montreal', fr: 'Montréal' }
];

export const GROUPS = {
  ar: { popular: 'الأكثر طلباً', europe: 'أوروبا', asia: 'آسيا والخليج', america: 'أمريكا الشمالية' },
  en: { popular: 'Most popular', europe: 'Europe', asia: 'Asia and Gulf', america: 'North America' },
  fr: { popular: 'Les plus demandées', europe: 'Europe', asia: 'Asie et Golfe', america: 'Amérique du Nord' }
};

export const PICK = { ar: 'اختر…', en: 'Choose…', fr: 'Choisir…' };

export const placeLabel = (code, lang) => {
  const p = [...FROM_AIRPORTS, ...TO_AIRPORTS].find((x) => x.code === code);
  return p ? `${p[lang]} (${p.code})` : code;
};
