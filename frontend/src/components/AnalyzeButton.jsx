import React, { useState, useEffect } from 'react';
import { Sparkles, Loader2, ArrowRight, Lightbulb } from 'lucide-react';

export default function AnalyzeButton({
  disabled,
  isAnalyzing,
  analysisPhase,
  onClick,
  hasResult
}) {
  // Real elapsed time while the AI works (a scan can take 5-15 seconds)
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!isAnalyzing) {
      setElapsed(0);
      return undefined;
    }
    const startedAt = Date.now();
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 500);
    return () => clearInterval(timer);
  }, [isAnalyzing]);

  return (
    <div className="w-full space-y-3">
      {/* Primary Action Button */}
      <button
        type="button"
        disabled={disabled || isAnalyzing}
        onClick={onClick}
        className={`w-full relative flex items-center justify-center gap-3 px-6 py-4 rounded-xl font-bold text-base transition-all duration-200 shadow-md ${
          disabled
            ? 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300/60 shadow-none'
            : isAnalyzing
            ? 'bg-brand-800 text-white cursor-wait shadow-lg ring-4 ring-brand-700/20'
            : hasResult
            ? 'bg-gradient-to-r from-tealMed-600 to-brand-700 hover:from-tealMed-700 hover:to-brand-800 text-white shadow-brand-700/20 hover:shadow-lg'
            : 'bg-brand-700 hover:bg-brand-800 text-white shadow-brand-700/25 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-brand-700/20'
        }`}
      >
        {isAnalyzing ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin text-teal-300" />
            <span>{analysisPhase || 'Analyzing...'} {elapsed}s</span>
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5 text-teal-300" />
            <span>{hasResult ? 'Analyze Again' : 'Analyze Medicine'}</span>
            <ArrowRight className="w-4 h-4 ml-1 opacity-80" />
          </>
        )}
      </button>

      {/* Scan tips */}
      <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-lg bg-sky-50/70 border border-sky-100 text-xs text-slate-600">
        <Lightbulb className="w-4 h-4 text-sky-600 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-slate-700">Tips for a good scan:</strong> use bright light, hold the phone steady, and fill the frame with the box or strip. Show the side that has the medicine name and strength.
        </p>
      </div>
    </div>
  );
}