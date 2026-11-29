// Sample data for demonstrating the MedVoice Module 1 layout
// Contains both English and Urdu translations for the demo result view

export const SAMPLE_MEDICINE_DATA = {
  en: {
    brandName: "Panadol Extra",
    genericName: "Paracetamol & Caffeine",
    dosageStrength: "500 mg / 65 mg",
    form: "Film-Coated Tablet",
    category: "Analgesic & Antipyretic",
    manufacturer: "GSK Consumer Healthcare",
    verifiedStatus: "Standard Formulary Reference",
    uses: [
      "Effective relief from mild-to-moderate fever and headaches",
      "Alleviates toothache, muscular ache, and period discomfort",
      "Reduces joint aches associated with colds and flu"
    ],
    precautions: [
      "Do not exceed the recommended dose (maximum 8 tablets in 24 hours)",
      "Avoid combining with other products containing paracetamol or high doses of caffeine",
      "Consult a doctor before use if you have severe kidney or liver conditions"
    ],
    sideEffects: [
      "Generally well-tolerated when taken as directed",
      "Excess caffeine intake may cause restlessness, mild insomnia, or dizziness",
      "Rare: Skin rash or allergic hypersensitivity"
    ],
    storage: "Store below 30°C in a dry place protected from direct sunlight and out of reach of children.",
    disclaimerNote: "This information is an informational preview designed for MedVoice accessibility demo. Always consult a licensed pharmacist or physician."
  },
  ur: {
    brandName: "پیناڈول ایکسٹرا",
    genericName: "پیراسیٹامول اور کیفین",
    dosageStrength: "500 ملی گرام / 65 ملی گرام",
    form: "فلم کوٹڈ گولی (ٹیبلیٹ)",
    category: "درد کش اور بخار کم کرنے والی دوا",
    manufacturer: "جی ایس کے کنزیومر ہیلتھ کیئر",
    verifiedStatus: "تصدیق شدہ فارمولری معلومات",
    uses: [
      "ہلکے سے معتدل بخار، سر درد اور آدھے سر کے درد میں فوری آرام",
      "دانت کا درد، پٹھوں کا کھنچاؤ اور جسمانی تھکن دور کرنے کے لیے مفید",
      "نزلہ، زکام اور فلو کی صورت میں جوڑوں کے درد سے نجات"
    ],
    precautions: [
      "تجویز کردہ خوراک سے تجاوز نہ کریں (24 گھنٹوں میں 8 گولیوں سے زیادہ ہرگز نہ لیں)",
      "پیراسیٹامول والی دیگر ادویات یا زیادہ چائے/کافی کے ساتھ بیک وقت استعمال سے گریز کریں",
      "اگر جگر یا گردے کا کوئی سنگین عارضہ لاحق ہو تو ڈاکٹر کے مشورے کے بغیر استعمال نہ کریں"
    ],
    sideEffects: [
      "ہدایات کے مطابق استعمال کرنے پر عموماً محفوظ اور بے ضرر ہے",
      "کیفین کی زیادہ مقدار کی وجہ سے بے چینی، بے خوابی یا ہلکا چکر آ سکتا ہے",
      "شاذ و نادر: جلد پر سرخی یا الرجی کی علامات ظاہر ہو سکتی ہیں"
    ],
    storage: "30 ڈگری سینٹی گریڈ سے کم درجہ حرارت پر، خشک جگہ، دھوپ اور بچوں کی پہنچ سے دور رکھیں۔",
    disclaimerNote: "یہ معلوماتی خاکہ میڈوائس کے نمائشی معائنے کے لیے ہے۔ حتمی رہنمائی کے لیے ہمیشہ مستند ڈاکٹر یا فارماسسٹ سے رجوع کریں۔"
  }
};

// Generates an SVG data URL representing a clean medicine packaging blister / bottle for testing
export function generateSampleMedicineImage(type = 'blister') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
    <defs>
      <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0f4c5c"/>
        <stop offset="100%" stop-color="#0284c7"/>
      </linearGradient>
      <linearGradient id="pillGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#38bdf8"/>
        <stop offset="100%" stop-color="#2dd4bf"/>
      </linearGradient>
    </defs>
    <rect width="600" height="400" fill="#f1f5f9"/>
    <!-- Box Shadow -->
    <rect x="75" y="45" width="450" height="310" rx="20" fill="#cbd5e1" opacity="0.6"/>
    <!-- Medicine Box -->
    <rect x="70" y="40" width="450" height="310" rx="20" fill="#ffffff" stroke="#e2e8f0" stroke-width="3"/>
    <!-- Top banner -->
    <path d="M 70 60 Q 70 40 90 40 L 500 40 Q 520 40 520 60 L 520 120 L 70 120 Z" fill="url(#grad)"/>
    <text x="100" y="85" fill="#ffffff" font-family="sans-serif" font-size="28" font-weight="bold">PANADOL EXTRA</text>
    <text x="100" y="107" fill="#bae6fd" font-family="sans-serif" font-size="14">Paracetamol 500mg + Caffeine 65mg</text>
    <rect x="420" y="65" width="80" height="30" rx="15" fill="#ffffff" opacity="0.2"/>
    <text x="437" y="85" fill="#ffffff" font-family="sans-serif" font-size="13" font-weight="bold">24 Tablets</text>
    
    <!-- Medicine graphic illustration -->
    <g transform="translate(100, 160)">
      <!-- Pill 1 -->
      <rect x="20" y="15" width="90" height="36" rx="18" fill="url(#pillGrad)"/>
      <line x1="65" y1="15" x2="65" y2="51" stroke="#ffffff" stroke-width="2" opacity="0.6"/>
      <circle cx="160" cy="33" r="22" fill="#e0f2fe" stroke="#38bdf8" stroke-width="3"/>
      <circle cx="230" cy="33" r="22" fill="#e0f2fe" stroke="#38bdf8" stroke-width="3"/>
      <circle cx="300" cy="33" r="22" fill="#e0f2fe" stroke="#38bdf8" stroke-width="3"/>
    </g>

    <!-- Details -->
    <text x="100" y="260" fill="#334155" font-family="sans-serif" font-size="15" font-weight="600">Fast Effective Relief for Pain &amp; Fever</text>
    <text x="100" y="285" fill="#64748b" font-family="sans-serif" font-size="13">Batch: MED-2026-X9 • Expiry: 11/2028</text>
    
    <!-- Barcode simulation -->
    <g transform="translate(100, 310)">
      <rect x="0" y="0" width="3" height="22" fill="#334155"/>
      <rect x="6" y="0" width="2" height="22" fill="#334155"/>
      <rect x="11" y="0" width="4" height="22" fill="#334155"/>
      <rect x="18" y="0" width="2" height="22" fill="#334155"/>
      <rect x="23" y="0" width="5" height="22" fill="#334155"/>
      <rect x="32" y="0" width="2" height="22" fill="#334155"/>
      <rect x="37" y="0" width="4" height="22" fill="#334155"/>
      <rect x="44" y="0" width="2" height="22" fill="#334155"/>
      <rect x="49" y="0" width="6" height="22" fill="#334155"/>
      <rect x="58" y="0" width="2" height="22" fill="#334155"/>
      <rect x="63" y="0" width="3" height="22" fill="#334155"/>
      <text x="80" y="16" fill="#64748b" font-family="monospace" font-size="12">890123456789</text>
    </g>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
