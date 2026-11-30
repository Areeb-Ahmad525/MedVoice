import { hasText, cleanList } from './resultView.js';

/**
 * Builds clean, natural spoken text from the currently displayed medicine result fields.
 * Reads fields in the exact logical order specified in Module 7 requirements:
 * 1. Medicine name
 * 2. Active ingredient
 * 3. Strength
 * 4. Medicine form
 * 5. Identification/verification status (when available)
 * 6. Category / explanation
 * 7. Dosage instructions (only when present)
 * 8. Uses / indications
 * 9. Warnings & precautions
 * 10. Common side effects
 * 11. Storage information
 *
 * Strictly omits missing or empty fields and never invents medical content.
 *
 * @param {object} data - Localized medicine data (from getLanguageView)
 * @param {object} [verification] - Reference verification result
 * @param {string} [language='en'] - 'en' or 'ur'
 * @returns {string} Formatted text for SpeechSynthesisUtterance
 */
export function buildSpeechText(data, verification, language = 'en') {
  if (!data || typeof data !== 'object') {
    return '';
  }

  const isUrdu = language === 'ur';
  const parts = [];

  // 1. Medicine Name
  if (hasText(data.brandName)) {
    parts.push(isUrdu ? `${data.brandName}۔` : `${data.brandName}.`);
  }

  // 2. Active Ingredient
  if (hasText(data.genericName)) {
    parts.push(
      isUrdu
        ? `فعال جزو: ${data.genericName}۔`
        : `Active ingredient: ${data.genericName}.`
    );
  }

  // 3. Strength
  if (hasText(data.dosageStrength)) {
    parts.push(
      isUrdu
        ? `مقدار: ${data.dosageStrength}۔`
        : `Strength: ${data.dosageStrength}.`
    );
  }

  // 4. Medicine Form
  if (hasText(data.form)) {
    parts.push(
      isUrdu
        ? `شکل: ${data.form}۔`
        : `Dosage form: ${data.form}.`
    );
  }

  // 5. Verification status (if present)
  if (verification && typeof verification === 'object') {
    const vMsg = isUrdu ? verification.message_ur : verification.message_en;
    if (hasText(vMsg)) {
      parts.push(
        isUrdu
          ? `تصدیق: ${vMsg}`
          : `Verification: ${vMsg}`
      );
    }
  }

  // 6. Simple medicine explanation / Category
  if (hasText(data.category)) {
    parts.push(
      isUrdu
        ? `قسم: ${data.category}۔`
        : `Category: ${data.category}.`
    );
  }

  // 7. How to take it / Dosage instructions (only when present)
  if (hasText(data.dosageInstructions)) {
    parts.push(
      isUrdu
        ? `استعمال کی ہدایات: ${data.dosageInstructions}`
        : `Dosage instructions: ${data.dosageInstructions}`
    );
  }

  // 8. Existing medicine uses
  const uses = cleanList(data.uses);
  if (uses.length > 0) {
    parts.push(
      isUrdu
        ? `استعمال کے فوائد: ${uses.join('، ')}۔`
        : `What it is used for: ${uses.join(', ')}.`
    );
  }

  // 9. Warnings and precautions
  const precautions = cleanList(data.precautions);
  if (precautions.length > 0) {
    parts.push(
      isUrdu
        ? `اہم احتیاطی تدابیر: ${precautions.join('۔ ')}۔`
        : `Precautions and warnings: ${precautions.join('. ')}.`
    );
  }

  // 10. Common side effects
  const sideEffects = cleanList(data.sideEffects);
  if (sideEffects.length > 0) {
    parts.push(
      isUrdu
        ? `ممکنہ ضمنی اثرات: ${sideEffects.join('، ')}۔`
        : `Possible common side effects: ${sideEffects.join(', ')}.`
    );
  }

  // 11. Storage information
  if (hasText(data.storage)) {
    parts.push(
      isUrdu
        ? `اسٹوریج اور حفاظت: ${data.storage}`
        : `Storage instructions: ${data.storage}`
    );
  }

  return parts.join(' ').trim();
}

/**
 * Finds the most suitable SpeechSynthesisVoice for the requested language.
 *
 * Strict language rules:
 * - When language is 'ur', ONLY return an Urdu voice (lang starts with 'ur').
 *   If none is installed, returns null. (Never silently falls back to English).
 * - When language is 'en', returns an English voice (preferring en-US or en-GB).
 *
 * @param {SpeechSynthesisVoice[]} voices - List of available browser voices
 * @param {string} [language='en'] - 'en' or 'ur'
 * @returns {SpeechSynthesisVoice|null}
 */
export function findBestVoice(voices, language = 'en') {
  if (!Array.isArray(voices) || voices.length === 0) {
    return null;
  }

  if (language === 'ur') {
    // Look specifically for Urdu voices: ur-PK, ur-IN, ur, etc.
    const urduVoice = voices.find((v) => {
      const code = (v.lang || '').toLowerCase();
      return code.startsWith('ur');
    });
    return urduVoice || null;
  }

  // For English: prefer en-US, en-GB, or any en voice
  const preferredEn = voices.find((v) => {
    const code = (v.lang || '').toLowerCase();
    return code === 'en-us' || code === 'en-gb';
  });
  if (preferredEn) return preferredEn;

  const anyEn = voices.find((v) => (v.lang || '').toLowerCase().startsWith('en'));
  if (anyEn) return anyEn;

  // Fallback to default voice if English requested
  return voices.find((v) => v.default) || voices[0] || null;
}

/**
 * Checks if the Web Speech API is supported in the current browser/environment.
 * @returns {boolean}
 */
export function isSpeechSynthesisSupported() {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window
  );
}
