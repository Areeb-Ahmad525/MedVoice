/**
 * Helpers and fixed UI labels for showing a /api/analyze response.
 *
 * Convention from the backend: anything the AI could not find on the packaging is an
 * empty string "" or an empty list []. The UI hides it or says "not shown on the packaging".
 * It never invents a value.
 *
 * Tailwind class names are written out in full on purpose (Tailwind cannot see class
 * names that are built from pieces).
 */

export const hasText = (value) => typeof value === 'string' && value.trim().length > 0;

export const cleanList = (items) => (Array.isArray(items) ? items.filter(hasText) : []);

/** Picks the English or Urdu half of the API result. Falls back to English. */
export function getLanguageView(analysis, language) {
  if (!analysis) return null;
  return analysis[language] || analysis.en || null;
}

export const TIME_SLOTS = [
  { key: 'morning', icon: 'sunrise', en: 'Morning', ur: 'صبح' },
  { key: 'afternoon', icon: 'sun', en: 'Afternoon', ur: 'دوپہر' },
  { key: 'night', icon: 'moon', en: 'Night', ur: 'رات' },
];

export const FOOD_LABELS = {
  with_food: { en: 'Take with food', ur: 'کھانے کے ساتھ لیں' },
  empty_stomach: { en: 'Take on an empty stomach', ur: 'خالی پیٹ لیں' },
  either: { en: 'With or without food', ur: 'کھانے کے ساتھ یا بغیر کھانے کے' },
};

// Where the "How to take it" information came from (analysis.dosageSource).
// consult_doctor needs no caption: the instruction text itself says to consult a doctor.
export const DOSAGE_SOURCE = {
  packaging: {
    en: 'Read from the packaging.',
    ur: 'ڈبے پر لکھی ہدایات سے لیا گیا۔',
    tone: 'text-emerald-700',
  },
  general: {
    en: 'Usual use for this medicine (general information, not printed on your box). If your doctor or the box says something different, follow that.',
    ur: 'اس دوا کا عام استعمال (عمومی معلومات، آپ کے ڈبے پر لکھی ہوئی نہیں)۔ اگر ڈاکٹر یا ڈبے پر کچھ اور لکھا ہو تو اسی پر عمل کریں۔',
    tone: 'text-amber-700',
  },
  consult_doctor: null,
};

// Shown when no food advice is known (withFood is "not_stated")
export const FOOD_CONSULT = {
  en: 'Ask your doctor or pharmacist whether to take it with or without food.',
  ur: 'کھانے کے ساتھ لیں یا بغیر کھانے کے، یہ اپنے ڈاکٹر یا فارماسسٹ سے پوچھ لیں۔',
};

export const CONFIDENCE_LABELS = {
  high: { en: 'Reading confidence: High', ur: 'پڑھنے کی درستگی: زیادہ' },
  medium: { en: 'Reading confidence: Medium', ur: 'پڑھنے کی درستگی: درمیانی' },
  low: { en: 'Reading confidence: Low', ur: 'پڑھنے کی درستگی: کم' },
};

// Badge shown for the reference-list cross-check (response.verification.status)
export const VERIFICATION_STYLES = {
  matched: {
    en: 'Matches reference list',
    ur: 'حوالہ فہرست سے میل کھاتی ہے',
    icon: 'check',
    badge: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    box: 'bg-emerald-50/70 border-emerald-200 text-emerald-900',
    iconColor: 'text-emerald-600',
  },
  partial: {
    en: 'Partly confirmed',
    ur: 'جزوی تصدیق',
    icon: 'alert',
    badge: 'bg-amber-50 border-amber-200 text-amber-800',
    box: 'bg-amber-50/70 border-amber-200 text-amber-900',
    iconColor: 'text-amber-600',
  },
  ingredient_only: {
    en: 'Ingredient recognised',
    ur: 'فعال جزو پہچانا گیا',
    icon: 'alert',
    badge: 'bg-amber-50 border-amber-200 text-amber-800',
    box: 'bg-amber-50/70 border-amber-200 text-amber-900',
    iconColor: 'text-amber-600',
  },
  conflict: {
    en: 'Does not match reference list',
    ur: 'حوالہ فہرست سے مطابقت نہیں',
    icon: 'x',
    badge: 'bg-rose-50 border-rose-200 text-rose-800',
    box: 'bg-rose-50/80 border-rose-200 text-rose-900',
    iconColor: 'text-rose-600',
  },
  not_found: {
    en: 'Not in reference list',
    ur: 'حوالہ فہرست میں شامل نہیں',
    icon: 'info',
    badge: 'bg-slate-100 border-slate-200 text-slate-700',
    box: 'bg-slate-50 border-slate-200 text-slate-700',
    iconColor: 'text-slate-500',
  },
};

export const DISCLAIMER = {
  en: 'This information was read from the medicine leaflet by AI and may contain mistakes. Always confirm with a doctor or pharmacist before using any medicine.',
  ur: 'یہ معلومات مصنوعی ذہانت نے ڈبے کی تحریر سے پڑھی ہیں اور ان میں غلطی ہو سکتی ہے۔ دوا استعمال کرنے سے پہلے ہمیشہ ڈاکٹر یا فارماسسٹ سے تصدیق کریں۔',
};