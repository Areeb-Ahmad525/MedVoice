import React from 'react';
import { 
  Pill, 
  ShieldAlert, 
  CheckCircle2, 
  Info, 
  Archive, 
  Building2, 
  Sparkles, 
  AlertCircle,
  ExternalLink,
  Languages
} from 'lucide-react';
import LanguageSelector from './LanguageSelector';
import VoiceButton from './VoiceButton';
import { SAMPLE_MEDICINE_DATA } from '../data/sampleMedicines';

export default function MedicineResultPreview({
  language = 'en',
  onLanguageChange,
  backendMeta = null
}) {
  const isUrdu = language === 'ur';
  const data = SAMPLE_MEDICINE_DATA[language] || SAMPLE_MEDICINE_DATA.en;

  return (
    <div id="results-section" className="w-full max-w-4xl mx-auto space-y-4 animate-fadeIn">
      {/* Backend Integration Validation Status Banner */}
      {backendMeta ? (
        <div className="p-4 rounded-2xl bg-emerald-50/90 border border-emerald-200/90 text-emerald-900 shadow-soft-sm flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider bg-emerald-200/80 text-emerald-950 px-2 py-0.5 rounded">
                FastAPI Backend Verified (Module 2)
              </span>
              <span className="text-xs text-emerald-700 font-medium">
                Pillow Image Validation Passed
              </span>
            </div>
            <p className="text-xs sm:text-sm text-emerald-800 leading-relaxed">
              <span className="font-semibold text-emerald-900">Backend Ingestion Confirmed:</span> Dimensions: <code className="bg-emerald-100/70 px-1.5 py-0.5 rounded font-mono text-xs font-bold text-emerald-950">{backendMeta.width}×{backendMeta.height}px</code> • Format: <code className="bg-emerald-100/70 px-1.5 py-0.5 rounded font-mono text-xs font-bold text-emerald-950">{backendMeta.format}</code> • Size: <code className="bg-emerald-100/70 px-1.5 py-0.5 rounded font-mono text-xs font-bold text-emerald-950">{(backendMeta.size_bytes / 1024).toFixed(1)} KB</code> • Token: <code className="bg-emerald-100/70 px-1.5 py-0.5 rounded font-mono text-xs text-emerald-900">{backendMeta.filename}</code>
            </p>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200/90 text-amber-900 shadow-soft-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider bg-amber-200/70 text-amber-900 px-2 py-0.5 rounded">
                Example Layout — Standalone Demo
              </span>
              <span className="text-xs text-amber-700 font-medium hidden sm:inline">
                Module 1 Demonstration Layout
              </span>
            </div>
            <p className="text-xs sm:text-sm text-amber-800 leading-relaxed">
              Start the FastAPI backend with <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-xs text-amber-900">uvicorn app.main:app --reload</code> in the <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-xs text-amber-900">backend/</code> directory to enable live backend image validation.
            </p>
          </div>
        </div>
      )}

      {/* Main Medicine Information Card */}
      <div 
        className="bg-white rounded-3xl border border-slate-200/90 shadow-soft-xl overflow-hidden transition-all duration-300"
        dir={isUrdu ? 'rtl' : 'ltr'}
      >
        {/* Top Control Bar: Language & Audio */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
              {isUrdu ? 'دستیاب زبانیں:' : 'Display Mode:'}
            </span>
            <LanguageSelector
              currentLanguage={language}
              onLanguageChange={onLanguageChange}
            />
          </div>

          <div>
            <VoiceButton language={language} />
          </div>
        </div>

        {/* Medicine Header Section */}
        <div className="p-6 sm:p-8 bg-gradient-to-b from-brand-50/40 via-white to-white border-b border-slate-100">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-teal-50 border border-teal-200 text-teal-800">
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                  {data.verifiedStatus}
                </span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200/60">
                  {data.category}
                </span>
              </div>

              <h3 className={`text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight ${isUrdu ? 'font-urdu leading-relaxed' : ''}`}>
                {data.brandName}
              </h3>

              <p className={`text-base sm:text-lg font-medium text-slate-600 ${isUrdu ? 'font-urdu' : ''}`}>
                <span className="font-semibold text-slate-800">{isUrdu ? 'فعال جزو (فارمولا): ' : 'Active Ingredient: '}</span>
                {data.genericName}
              </p>
            </div>

            {/* Quick Specs Pill Box */}
            <div className="flex flex-row md:flex-col gap-2 flex-shrink-0">
              <div className="bg-slate-100/80 border border-slate-200/80 px-4 py-2.5 rounded-xl text-center">
                <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                  {isUrdu ? 'مقدار / طاقت' : 'Strength'}
                </p>
                <p className="text-sm font-extrabold text-brand-900 mt-0.5">
                  {data.dosageStrength}
                </p>
              </div>

              <div className="bg-slate-100/80 border border-slate-200/80 px-4 py-2.5 rounded-xl text-center">
                <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                  {isUrdu ? 'شکل' : 'Dosage Form'}
                </p>
                <p className="text-sm font-semibold text-slate-700 mt-0.5">
                  {data.form}
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* Detailed Sections Grid */}
        <div className="p-6 sm:p-8 space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Uses / Indications */}
            <div className="p-5 rounded-2xl bg-teal-50/40 border border-teal-100/80 space-y-3">
              <div className="flex items-center gap-2.5 text-teal-900 font-bold text-base">
                <div className="w-8 h-8 rounded-lg bg-teal-100 border border-teal-200 flex items-center justify-center text-teal-700">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <h4 className={isUrdu ? 'font-urdu' : ''}>
                  {isUrdu ? 'استعمال کے فوائد اور مقاصد' : 'What is this medicine for? (Uses)'}
                </h4>
              </div>

              <ul className={`space-y-2.5 text-sm text-slate-700 ${isUrdu ? 'font-urdu space-y-3 text-base' : ''}`}>
                {data.uses.map((use, index) => (
                  <li key={index} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-2 flex-shrink-0" />
                    <span>{use}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Precautions & Warnings */}
            <div className="p-5 rounded-2xl bg-amber-50/40 border border-amber-100/80 space-y-3">
              <div className="flex items-center gap-2.5 text-amber-900 font-bold text-base">
                <div className="w-8 h-8 rounded-lg bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-700">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <h4 className={isUrdu ? 'font-urdu' : ''}>
                  {isUrdu ? 'اہم احتیاطی تدابیر' : 'Key Precautions & Warnings'}
                </h4>
              </div>

              <ul className={`space-y-2.5 text-sm text-slate-700 ${isUrdu ? 'font-urdu space-y-3 text-base' : ''}`}>
                {data.precautions.map((precaution, index) => (
                  <li key={index} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 flex-shrink-0" />
                    <span>{precaution}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Common Side Effects */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="flex items-center gap-2.5 text-slate-800 font-bold text-base">
                <div className="w-8 h-8 rounded-lg bg-slate-200 flex items-center justify-center text-slate-700">
                  <Info className="w-4 h-4" />
                </div>
                <h4 className={isUrdu ? 'font-urdu' : ''}>
                  {isUrdu ? 'عام ضمنی اثرات (Side Effects)' : 'Possible Common Side Effects'}
                </h4>
              </div>

              <ul className={`space-y-2.5 text-sm text-slate-700 ${isUrdu ? 'font-urdu space-y-3 text-base' : ''}`}>
                {data.sideEffects.map((effect, index) => (
                  <li key={index} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-2 flex-shrink-0" />
                    <span>{effect}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Storage & Handling */}
            <div className="p-5 rounded-2xl bg-sky-50/40 border border-sky-100/80 space-y-3">
              <div className="flex items-center gap-2.5 text-sky-900 font-bold text-base">
                <div className="w-8 h-8 rounded-lg bg-sky-100 border border-sky-200 flex items-center justify-center text-sky-700">
                  <Archive className="w-4 h-4" />
                </div>
                <h4 className={isUrdu ? 'font-urdu' : ''}>
                  {isUrdu ? 'حفاظت اور اسٹوریج کی ہدایات' : 'Storage & Safe Handling'}
                </h4>
              </div>

              <p className={`text-sm text-slate-700 leading-relaxed ${isUrdu ? 'font-urdu text-base' : ''}`}>
                {data.storage}
              </p>

              <div className="pt-2 flex items-center gap-2 text-xs text-slate-500">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                <span>{data.manufacturer}</span>
              </div>
            </div>

          </div>

          {/* Footer note inside card */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 text-xs text-slate-500 flex items-center justify-between">
            <span className={isUrdu ? 'font-urdu text-xs' : ''}>
              {data.disclaimerNote}
            </span>
            <span className="font-mono text-[10px] text-slate-400 uppercase hidden sm:inline">
              REF-M1-PREVIEW
            </span>
          </div>

        </div>

      </div>
    </div>
  );
}
