import React from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  Info,
  Archive,
  Building2,
  AlertCircle,
  AlertTriangle,
  XCircle,
  ClipboardList,
  Sunrise,
  Sun,
  Moon,
  Utensils,
} from 'lucide-react';
import LanguageSelector from './LanguageSelector';
import VoiceButton from './VoiceButton';
import {
  hasText,
  cleanList,
  getLanguageView,
  TIME_SLOTS,
  FOOD_LABELS,
  CONFIDENCE_LABELS,
  VERIFICATION_STYLES,
  DOSAGE_SOURCE,
  FOOD_CONSULT,
  DISCLAIMER,
} from '../utils/resultView';
import { SAMPLE_MEDICINE_DATA } from '../data/sampleMedicines';

const TIME_ICONS = { sunrise: Sunrise, sun: Sun, moon: Moon };
const VERIFICATION_ICONS = { check: CheckCircle2, alert: AlertCircle, x: XCircle, info: Info };

/**
 * Shows the REAL result of POST /api/analyze.
 *
 * Props:
 *  - analysis:     response.data         { readable, confidence, notes, en: {...}, ur: {...} }
 *  - verification: response.verification { status, message_en, message_ur, ... }
 *  - language:     'en' | 'ur'
 *  - onLanguageChange: callback
 */
export default function MedicineResultPreview({
  language = 'en',
  onLanguageChange,
  analysis = null,
  verification = null,
}) {
  const isUrdu = language === 'ur';
  const data = analysis
    ? getLanguageView(analysis, language)
    : (SAMPLE_MEDICINE_DATA[language] || SAMPLE_MEDICINE_DATA.en);

  if (!data) return null;

  const urdu = isUrdu ? 'font-urdu' : '';
  const uses = cleanList(data.uses);
  const precautions = cleanList(data.precautions);
  const sideEffects = cleanList(data.sideEffects);
  const activeTimes = Array.isArray(data.times) ? data.times : [];
  const foodLabel = FOOD_LABELS[data.withFood] || null;
  const sourceNote = analysis ? (DOSAGE_SOURCE[analysis.dosageSource] || null) : null;
  // No food advice known -> tell the user to ask (unless the whole section already says "consult a doctor")
  const askAboutFood = !foodLabel && analysis?.dosageSource !== 'consult_doctor';
  const hasDosage = hasText(data.dosageInstructions) || activeTimes.length > 0 || foodLabel;
  const showStorageCard = hasText(data.storage) || hasText(data.manufacturer);

  const confidence = analysis ? (CONFIDENCE_LABELS[analysis.confidence] || null) : null;
  const lowConfidence = analysis?.confidence === 'low';
  const aiNote = hasText(analysis?.notes) ? analysis.notes : null;

  const vStyle = verification ? VERIFICATION_STYLES[verification.status] : null;
  const VIcon = vStyle ? VERIFICATION_ICONS[vStyle.icon] : null;
  const vMessage = verification ? (isUrdu ? verification.message_ur : verification.message_en) : '';
  const showReferenceLine =
    verification?.status === 'conflict' &&
    hasText(verification.matched_name) &&
    Array.isArray(verification.reference_ingredients) &&
    verification.reference_ingredients.length > 0;

  return (
    <div id="results-section" className="w-full max-w-4xl mx-auto space-y-4 animate-fadeIn">
      {/* Low-confidence / AI note banner */}
      {(lowConfidence || aiNote) && (
        <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200/90 text-amber-900 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className={`space-y-1 text-sm leading-relaxed ${urdu}`} dir={isUrdu ? 'rtl' : 'ltr'}>
            {lowConfidence && (
              <p className="font-semibold">
                {isUrdu
                  ? 'تصویر سے پڑھنے کی درستگی کم ہے۔ براہ کرم ڈبہ دیکھ کر یا فارماسسٹ سے تصدیق کریں۔'
                  : 'The label was hard to read, so this result may be wrong. Please check the box or ask a pharmacist.'}
              </p>
            )}
            {aiNote && <p dir="ltr" className="text-xs text-amber-800">{aiNote}</p>}
          </div>
        </div>
      )}

      {/* Main Medicine Information Card */}
      <div
        className="bg-white rounded-3xl border border-slate-200/90 shadow-soft-xl overflow-hidden transition-all duration-300"
        dir={isUrdu ? 'rtl' : 'ltr'}
      >
        {/* Top Control Bar: Language & Audio Accessibility */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
              {isUrdu ? 'دستیاب زبانیں:' : 'Display Mode:'}
            </span>
            <LanguageSelector currentLanguage={language} onLanguageChange={onLanguageChange} />
          </div>

          <div className="flex items-center gap-3">
            {confidence && (
              <span className={`text-xs font-semibold text-slate-500 ${urdu}`}>
                {isUrdu ? confidence.ur : confidence.en}
              </span>
            )}
            <VoiceButton
              language={language}
              data={data}
              verification={verification}
            />
          </div>
        </div>

        {/* Medicine Header Section */}
        <div className="p-6 sm:p-8 bg-gradient-to-b from-brand-50/40 via-white to-white border-b border-slate-100">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                {vStyle ? (
                  <span
                    data-testid="verification-badge"
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${vStyle.badge} ${urdu}`}
                  >
                    {VIcon && <VIcon className={`w-3.5 h-3.5 ${vStyle.iconColor}`} />}
                    {isUrdu ? vStyle.ur : vStyle.en}
                  </span>
                ) : data.verifiedStatus ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-teal-50 border border-teal-200 text-teal-800">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                    {data.verifiedStatus}
                  </span>
                ) : null}
                {hasText(data.category) && (
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200/60 ${urdu}`}>
                    {data.category}
                  </span>
                )}
              </div>

              <h3 className={`text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight ${isUrdu ? 'font-urdu leading-relaxed' : ''}`}>
                {hasText(data.brandName) ? data.brandName : (isUrdu ? 'نام ڈبے پر نظر نہیں آیا' : 'Name not visible on the packaging')}
              </h3>

              {hasText(data.genericName) && (
                <p className={`text-base sm:text-lg font-medium text-slate-600 ${urdu}`}>
                  <span className="font-semibold text-slate-800">
                    {isUrdu ? 'فعال جزو (فارمولا): ' : 'Active Ingredient: '}
                  </span>
                  {data.genericName}
                </p>
              )}
            </div>

            {/* Quick Specs Pill Box (only the ones that were found on the packaging) */}
            {(hasText(data.dosageStrength) || hasText(data.form)) && (
              <div className="flex flex-row md:flex-col gap-2 flex-shrink-0">
                {hasText(data.dosageStrength) && (
                  <div className="bg-slate-100/80 border border-slate-200/80 px-4 py-2.5 rounded-xl text-center">
                    <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                      {isUrdu ? 'مقدار / طاقت' : 'Strength'}
                    </p>
                    <p className={`text-sm font-extrabold text-brand-900 mt-0.5 ${urdu}`}>{data.dosageStrength}</p>
                  </div>
                )}
                {hasText(data.form) && (
                  <div className="bg-slate-100/80 border border-slate-200/80 px-4 py-2.5 rounded-xl text-center">
                    <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                      {isUrdu ? 'شکل' : 'Dosage Form'}
                    </p>
                    <p className={`text-sm font-semibold text-slate-700 mt-0.5 ${urdu}`}>{data.form}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Reference-list cross-check message */}
          {vStyle && hasText(vMessage) && (
            <div
              data-testid="verification-message"
              className={`mt-5 p-3.5 rounded-xl border flex items-start gap-2.5 text-sm leading-relaxed ${vStyle.box}`}
            >
              {VIcon && <VIcon className={`w-4 h-4 flex-shrink-0 mt-0.5 ${vStyle.iconColor}`} />}
              <div className="space-y-1">
                <p className={urdu}>{vMessage}</p>
                {showReferenceLine && (
                  <p dir="ltr" className="text-xs opacity-80">
                    Our list: {verification.matched_name} contains {verification.reference_ingredients.join(', ')}.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Detailed Sections */}
        <div className="p-6 sm:p-8 space-y-6">
          {(uses.length > 0 || precautions.length > 0 || sideEffects.length > 0 || showStorageCard) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Uses / Indications */}
              {uses.length > 0 && (
                <div className="p-5 rounded-2xl bg-teal-50/40 border border-teal-100/80 space-y-3">
                  <div className="flex items-center gap-2.5 text-teal-900 font-bold text-base">
                    <div className="w-8 h-8 rounded-lg bg-teal-100 border border-teal-200 flex items-center justify-center text-teal-700">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <h4 className={urdu}>{isUrdu ? 'استعمال کے فوائد اور مقاصد' : 'What is this medicine for? (Uses)'}</h4>
                  </div>
                  <ul className={`space-y-2.5 text-sm text-slate-700 ${isUrdu ? 'font-urdu space-y-3 text-base' : ''}`}>
                    {uses.map((use, index) => (
                      <li key={index} className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-2 flex-shrink-0" />
                        <span>{use}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Precautions & Warnings */}
              {precautions.length > 0 && (
                <div className="p-5 rounded-2xl bg-amber-50/40 border border-amber-100/80 space-y-3">
                  <div className="flex items-center gap-2.5 text-amber-900 font-bold text-base">
                    <div className="w-8 h-8 rounded-lg bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-700">
                      <ShieldAlert className="w-4 h-4" />
                    </div>
                    <h4 className={urdu}>{isUrdu ? 'اہم احتیاطی تدابیر' : 'Key Precautions & Warnings'}</h4>
                  </div>
                  <ul className={`space-y-2.5 text-sm text-slate-700 ${isUrdu ? 'font-urdu space-y-3 text-base' : ''}`}>
                    {precautions.map((precaution, index) => (
                      <li key={index} className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 flex-shrink-0" />
                        <span>{precaution}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Common Side Effects */}
              {sideEffects.length > 0 && (
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                  <div className="flex items-center gap-2.5 text-slate-800 font-bold text-base">
                    <div className="w-8 h-8 rounded-lg bg-slate-200 flex items-center justify-center text-slate-700">
                      <Info className="w-4 h-4" />
                    </div>
                    <h4 className={urdu}>{isUrdu ? 'عام ضمنی اثرات (Side Effects)' : 'Possible Common Side Effects'}</h4>
                  </div>
                  <ul className={`space-y-2.5 text-sm text-slate-700 ${isUrdu ? 'font-urdu space-y-3 text-base' : ''}`}>
                    {sideEffects.map((effect, index) => (
                      <li key={index} className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-2 flex-shrink-0" />
                        <span>{effect}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Storage & Manufacturer (only what is printed on the packaging) */}
              {showStorageCard && (
                <div className="p-5 rounded-2xl bg-sky-50/40 border border-sky-100/80 space-y-3">
                  <div className="flex items-center gap-2.5 text-sky-900 font-bold text-base">
                    <div className="w-8 h-8 rounded-lg bg-sky-100 border border-sky-200 flex items-center justify-center text-sky-700">
                      <Archive className="w-4 h-4" />
                    </div>
                    <h4 className={urdu}>{isUrdu ? 'حفاظت اور اسٹوریج کی ہدایات' : 'Storage & Safe Handling'}</h4>
                  </div>

                  {hasText(data.storage) && (
                    <p className={`text-sm text-slate-700 leading-relaxed ${isUrdu ? 'font-urdu text-base' : ''}`}>
                      {data.storage}
                    </p>
                  )}

                  {hasText(data.manufacturer) && (
                    <div className="pt-2 flex items-center gap-2 text-xs text-slate-500">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      <span className={urdu}>{data.manufacturer}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
            
          )}
          {/* How to take it: only what is printed on the packaging */}
          <div className="p-5 rounded-2xl bg-indigo-50/40 border border-indigo-100/80 space-y-4" data-testid="dosage-section">
            <div className="flex items-center gap-2.5 text-indigo-900 font-bold text-base">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-700">
                <ClipboardList className="w-4 h-4" />
              </div>
              <h4 className={urdu}>
                {isUrdu ? 'دوا کیسے لیں' : 'How to take it'}
              </h4>
            </div>

            {hasDosage ? (
              <div className="space-y-4">
                {hasText(data.dosageInstructions) && (
                  <p className={`text-base text-slate-800 leading-relaxed font-medium ${urdu}`}>
                    {data.dosageInstructions}
                  </p>
                )}

                {sourceNote && (
                  <p data-testid="dosage-source" className={`text-xs leading-relaxed font-semibold ${sourceNote.tone} ${urdu}`}>
                    {isUrdu ? sourceNote.ur : sourceNote.en}
                  </p>
                )}

                {activeTimes.length > 0 && (
                  <div className="grid grid-cols-3 gap-3 max-w-md" data-testid="time-slots">
                    {TIME_SLOTS.map((slot) => {
                      const Icon = TIME_ICONS[slot.icon];
                      const on = activeTimes.includes(slot.key);
                      return (
                        <div
                          key={slot.key}
                          data-slot={slot.key}
                          data-active={on ? 'true' : 'false'}
                          className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border text-center ${
                            on
                              ? 'bg-amber-100 border-amber-300 text-amber-900'
                              : 'bg-white border-slate-200 text-slate-300'
                          }`}
                        >
                          <Icon className="w-7 h-7" />
                          <span className={`text-xs font-bold ${urdu}`}>{isUrdu ? slot.ur : slot.en}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {foodLabel && (
                  <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-indigo-200 text-sm font-semibold text-indigo-900 ${urdu}`}>
                    <Utensils className="w-4 h-4" />
                    {isUrdu ? foodLabel.ur : foodLabel.en}
                  </span>
                )}

                {askAboutFood && (
                  <p data-testid="food-consult" className={`text-sm text-slate-600 leading-relaxed ${urdu}`}>
                    {isUrdu ? FOOD_CONSULT.ur : FOOD_CONSULT.en}
                  </p>
                )}
              </div>
            ) : (
              <p className={`text-sm text-slate-600 leading-relaxed ${urdu}`}>
                {isUrdu
                  ? 'براہ کرم ڈاکٹر یا فارماسسٹ سے پوچھیں کہ یہ دوا کیسے لینی ہے۔'
                  : 'Please ask your doctor or pharmacist how to take this medicine.'}
              </p>
            )}
          </div>

          {/* Disclaimer */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 text-xs text-slate-500">
            <span className={isUrdu ? 'font-urdu text-xs leading-relaxed' : ''}>
              {isUrdu ? DISCLAIMER.ur : DISCLAIMER.en}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
