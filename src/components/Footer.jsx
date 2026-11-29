import React from 'react';
import { Pill, Volume2, Heart, Github } from 'lucide-react';

export default function Footer({ onScanClick, onHowItWorksClick, onAboutClick }) {
  return (
    <footer className="bg-slate-900 text-slate-400 text-xs sm:text-sm border-t border-slate-800 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Brand Info */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500 to-brand-700 text-white shadow-md">
                <Pill className="w-4 h-4 -rotate-45" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                Med<span className="text-teal-400">Voice</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              An AI-powered medicine packaging information and accessibility assistant. Translating complex packaging labels into understandable English and Urdu with audio voice narration.
            </p>
            <div className="pt-1 text-[11px] text-slate-500">
              Module 1: Frontend UI &amp; Image Upload • Ready for FastAPI &amp; Gemini AI
            </div>
          </div>

          {/* Quick Navigation Links */}
          <div className="md:col-span-3 space-y-3">
            <h5 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              Navigation
            </h5>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="hover:text-teal-400 transition-colors"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={onScanClick}
                  className="hover:text-teal-400 transition-colors"
                >
                  Scan Medicine
                </button>
              </li>
              <li>
                <button
                  onClick={onHowItWorksClick}
                  className="hover:text-teal-400 transition-colors"
                >
                  How It Works
                </button>
              </li>
              <li>
                <button
                  onClick={onAboutClick}
                  className="hover:text-teal-400 transition-colors"
                >
                  About MedVoice
                </button>
              </li>
            </ul>
          </div>

          {/* Concise Disclaimer Box */}
          <div className="md:col-span-4 p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 space-y-2 text-xs">
            <h5 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">
              Healthcare Disclaimer
            </h5>
            <p className="text-slate-400 text-xs leading-relaxed">
              MedVoice is an informational accessibility companion and does not substitute for qualified clinical advice. Always consult a licensed physician or pharmacist for medical decisions.
            </p>
          </div>

        </div>

        {/* Bottom copyright & credits */}
        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} MedVoice. All rights reserved.</p>
          <div className="flex items-center gap-1.5">
            <span>Built with care for universal healthcare accessibility</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
