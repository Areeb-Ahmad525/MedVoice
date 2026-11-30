import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { buildSpeechText, findBestVoice, isSpeechSynthesisSupported } from './speech.js';

describe('Module 7: Speech Synthesis Utility Tests', () => {
  const sampleEnglishData = {
    brandName: 'Panadol Extra',
    genericName: 'Paracetamol & Caffeine',
    dosageStrength: '500 mg / 65 mg',
    form: 'Tablet',
    category: 'Pain and fever relief',
    dosageInstructions: 'Adults: 1-2 tablets every 4 to 6 hours as needed.',
    uses: ['Headache', 'Fever', 'Migraine'],
    precautions: ['Do not exceed 8 tablets in 24 hours.', 'Avoid excessive tea or coffee.'],
    sideEffects: ['Nervousness', 'Sleeplessness'],
    storage: 'Store below 30°C in a dry place.',
  };

  const sampleUrduData = {
    brandName: 'پیناڈول ایکسٹرا',
    genericName: 'پیراسیٹامول اور کیفین',
    dosageStrength: '500 ملی گرام / 65 ملی گرام',
    form: 'گولی',
    category: 'درد اور بخار کی دوا',
    dosageInstructions: 'بالغ افراد: ضرورت کے وقت 1 سے 2 گولیاں ہر 4 سے 6 گھنٹے بعد۔',
    uses: ['سر درد', 'بخار', 'شدید سر درد'],
    precautions: ['24 گھنٹے میں 8 گولیوں سے زیادہ نہ لیں۔', 'زیادہ چائے یا کافی کے استعمال سے پرہیز کریں۔'],
    sideEffects: ['بے چینی', 'نیند نہ آنا'],
    storage: '30 ڈگری سینٹی گریڈ سے کم پر خشک جگہ پر رکھیں۔',
  };

  const sampleVerification = {
    status: 'matched',
    message_en: 'The name and active ingredient match our reference list.',
    message_ur: 'نام اور فعال جزو ہماری حوالہ فہرست سے میل کھاتے ہیں۔',
  };

  test('buildSpeechText formats full English medicine information in correct logical order', () => {
    const text = buildSpeechText(sampleEnglishData, sampleVerification, 'en');

    assert.ok(text.includes('Panadol Extra.'));
    assert.ok(text.includes('Active ingredient: Paracetamol & Caffeine.'));
    assert.ok(text.includes('Strength: 500 mg / 65 mg.'));
    assert.ok(text.includes('Dosage form: Tablet.'));
    assert.ok(text.includes('Verification: The name and active ingredient match our reference list.'));
    assert.ok(text.includes('Category: Pain and fever relief.'));
    assert.ok(text.includes('Dosage instructions: Adults: 1-2 tablets every 4 to 6 hours as needed.'));
    assert.ok(text.includes('What it is used for: Headache, Fever, Migraine.'));
    assert.ok(text.includes('Precautions and warnings: Do not exceed 8 tablets in 24 hours.. Avoid excessive tea or coffee..'));
    assert.ok(text.includes('Possible common side effects: Nervousness, Sleeplessness.'));
    assert.ok(text.includes('Storage instructions: Store below 30°C in a dry place.'));

    // Verify ordering
    const idxBrand = text.indexOf('Panadol Extra');
    const idxActive = text.indexOf('Active ingredient');
    const idxStrength = text.indexOf('Strength');
    const idxForm = text.indexOf('Dosage form');
    const idxCategory = text.indexOf('Category');
    const idxDosage = text.indexOf('Dosage instructions');

    assert.ok(idxBrand < idxActive);
    assert.ok(idxActive < idxStrength);
    assert.ok(idxStrength < idxForm);
    assert.ok(idxForm < idxCategory);
    assert.ok(idxCategory < idxDosage);
  });

  test('buildSpeechText formats full Urdu medicine information with correct Urdu script and punctuation', () => {
    const text = buildSpeechText(sampleUrduData, sampleVerification, 'ur');

    assert.ok(text.includes('پیناڈول ایکسٹرا۔'));
    assert.ok(text.includes('فعال جزو: پیراسیٹامول اور کیفین۔'));
    assert.ok(text.includes('مقدار: 500 ملی گرام / 65 ملی گرام۔'));
    assert.ok(text.includes('شکل: گولی۔'));
    assert.ok(text.includes('تصدیق: نام اور فعال جزو ہماری حوالہ فہرست سے میل کھاتے ہیں۔'));
    assert.ok(text.includes('قسم: درد اور بخار کی دوا۔'));
    assert.ok(text.includes('استعمال کی ہدایات: بالغ افراد: ضرورت کے وقت 1 سے 2 گولیاں ہر 4 سے 6 گھنٹے بعد۔'));
    assert.ok(text.includes('استعمال کے فوائد: سر درد، بخار، شدید سر درد۔'));
    assert.ok(text.includes('اہم احتیاطی تدابیر: 24 گھنٹے میں 8 گولیوں سے زیادہ نہ لیں۔۔ زیادہ چائے یا کافی کے استعمال سے پرہیز کریں۔۔'));
    assert.ok(text.includes('ممکنہ ضمنی اثرات: بے چینی، نیند نہ آنا۔'));
    assert.ok(text.includes('اسٹوریج اور حفاظت: 30 ڈگری سینٹی گریڈ سے کم پر خشک جگہ پر رکھیں۔'));
  });

  test('buildSpeechText cleanly omits missing or empty fields without inventing data', () => {
    const minimalData = {
      brandName: 'Disprin',
      genericName: 'Aspirin',
      dosageStrength: '',
      form: '',
      category: '',
      dosageInstructions: '',
      uses: [],
      precautions: [],
      sideEffects: [],
      storage: '',
    };

    const text = buildSpeechText(minimalData, null, 'en');
    assert.equal(text, 'Disprin. Active ingredient: Aspirin.');
    assert.ok(!text.includes('Dosage form'));
    assert.ok(!text.includes('Category'));
    assert.ok(!text.includes('Dosage instructions'));
  });

  test('buildSpeechText handles null or non-object input gracefully', () => {
    assert.equal(buildSpeechText(null, null, 'en'), '');
    assert.equal(buildSpeechText(undefined, null, 'ur'), '');
  });

  test('findBestVoice selects appropriate English voice', () => {
    const mockVoices = [
      { name: 'Google US English', lang: 'en-US', default: true },
      { name: 'Microsoft George', lang: 'en-GB', default: false },
      { name: 'Google Urdu', lang: 'ur-PK', default: false },
    ];

    const voice = findBestVoice(mockVoices, 'en');
    assert.ok(voice);
    assert.equal(voice.lang, 'en-US');
  });

  test('findBestVoice selects Urdu voice when available', () => {
    const mockVoices = [
      { name: 'Google US English', lang: 'en-US', default: true },
      { name: 'Google Urdu', lang: 'ur-PK', default: false },
    ];

    const voice = findBestVoice(mockVoices, 'ur');
    assert.ok(voice);
    assert.equal(voice.name, 'Google Urdu');
    assert.equal(voice.lang, 'ur-PK');
  });

  test('findBestVoice returns null if no Urdu voice is installed (Never falls back to English)', () => {
    const englishOnlyVoices = [
      { name: 'Google US English', lang: 'en-US', default: true },
      { name: 'Microsoft David', lang: 'en-US', default: false },
      { name: 'French Voice', lang: 'fr-FR', default: false },
    ];

    const voice = findBestVoice(englishOnlyVoices, 'ur');
    assert.equal(voice, null);
  });

  test('isSpeechSynthesisSupported returns boolean', () => {
    const supported = isSpeechSynthesisSupported();
    assert.equal(typeof supported, 'boolean');
  });
});
