import React from 'react';
import { Languages } from 'lucide-react';

export default function LanguageSelector({ currentLanguage, onLanguageChange }) {
  return (
    <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200/90 shadow-soft-sm">
      <div className="flex items-center gap-1 px-2 text-xs font-semibold text-slate-500">
        <Languages className="w-3.5 h-3.5 text-tealMed-600" />
        <span className="hidden sm:inline">Language:</span>
      </div>

      <button
        type="button"
        onClick={() => onLanguageChange('en')}
        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
          currentLanguage === 'en'
            ? 'bg-white text-brand-900 shadow-sm border border-slate-200/80 font-sans'
            : 'text-slate-600 hover:text-slate-900'
        }`}
        aria-pressed={currentLanguage === 'en'}
      >
        English (EN)
      </button>

      <button
        type="button"
        onClick={() => onLanguageChange('ur')}
        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
          currentLanguage === 'ur'
            ? 'bg-brand-700 text-white shadow-sm font-urdu leading-none'
            : 'text-slate-600 hover:text-slate-900 font-urdu leading-none'
        }`}
        aria-pressed={currentLanguage === 'ur'}
      >
        اردو (Urdu)
      </button>
    </div>
  );
}
