import React from 'react';
import { ShieldCheck } from 'lucide-react';

export default function Disclaimer() {
  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6">
      <div className="rounded-2xl bg-slate-100/90 border border-slate-200/90 p-4 sm:p-5 flex items-start gap-3.5 text-slate-600 shadow-soft-sm">
        <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-tealMed-600 flex-shrink-0 mt-0.5 shadow-xs">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <div className="space-y-0.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Medical Safety Notice
          </h4>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
            MedVoice is an informational accessibility tool. It does not replace professional medical advice, diagnosis or treatment. Always confirm medicine information with a pharmacist or healthcare professional.
          </p>
        </div>
      </div>
    </div>
  );
}
