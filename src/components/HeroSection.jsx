import React from 'react';
import { Camera, Volume2, Languages, Sparkles, CheckCircle2, ShieldAlert, ArrowDown } from 'lucide-react';

export default function HeroSection({ onScanClick, onHowItWorksClick }) {
  return (
    <section className="relative overflow-hidden pt-8 pb-16 lg:pt-14 lg:pb-24">
      {/* Subtle Background Elements */}
      <div className="absolute inset-0 pointer-events-none -z-10">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[850px] h-[450px] bg-gradient-to-b from-sky-100/50 via-teal-50/40 to-transparent blur-3xl rounded-full" />
        <div className="absolute top-1/3 -right-32 w-80 h-80 bg-teal-100/30 blur-2xl rounded-full" />
        <div className="absolute bottom-10 -left-20 w-80 h-80 bg-sky-100/30 blur-2xl rounded-full" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Headline and Actions */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-semibold shadow-soft-sm tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-tealMed-600" />
              <span>AI-Assisted Medicine &amp; Accessibility Companion</span>
            </div>

            {/* Main Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Understand Your <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-700 via-tealMed-700 to-tealMed-600">
                Medicines, Easily.
              </span>
            </h1>

            {/* Supporting Text */}
            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
              Scan your medicine packaging to discover essential information in simple English or Urdu. Listen to the information whenever you need it.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <button
                onClick={onScanClick}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold text-base shadow-md shadow-brand-700/20 hover:shadow-lg transition-all duration-200 group focus:outline-none focus:ring-2 focus:ring-brand-700 focus:ring-offset-2"
              >
                <Camera className="w-5 h-5 text-teal-200 group-hover:scale-110 transition-transform" />
                <span>Scan Your Medicine</span>
                <ArrowDown className="w-4 h-4 text-teal-200 opacity-75" />
              </button>

              <button
                onClick={onHowItWorksClick}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold text-base border border-slate-200/90 shadow-soft-sm hover:shadow transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-slate-300"
              >
                <span>How It Works</span>
              </button>
            </div>

            {/* Quick Benefit Badges */}
            <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-slate-200/70 text-left">
              <div className="flex items-center gap-2.5 text-xs text-slate-600">
                <div className="w-6 h-6 rounded-md bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 flex-shrink-0">
                  <Camera className="w-3.5 h-3.5" />
                </div>
                <span>Package Image Scanning</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-slate-600">
                <div className="w-6 h-6 rounded-md bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-700 flex-shrink-0">
                  <Languages className="w-3.5 h-3.5" />
                </div>
                <span>English &amp; اردو Explanations</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-slate-600">
                <div className="w-6 h-6 rounded-md bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 flex-shrink-0">
                  <Volume2 className="w-3.5 h-3.5" />
                </div>
                <span>Audio Readout Ready</span>
              </div>
            </div>

          </div>

          {/* Right Column: Healthcare Visual / Product Representation */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-md">
              {/* Background Glow */}
              <div className="absolute -inset-1 bg-gradient-to-r from-teal-400/20 to-sky-400/20 rounded-2xl blur-lg" />

              {/* Main Card Graphic */}
              <div className="relative bg-white border border-slate-200/90 rounded-2xl p-5 shadow-soft-xl space-y-4">
                
                {/* Simulated Scanner Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
                      Active Medical Lens
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-slate-400">
                    Bilingual Mode
                  </span>
                </div>

                {/* Packaging Visual with Bounding Detection Box */}
                <div className="relative rounded-xl overflow-hidden bg-slate-900 border border-slate-800 p-4 aspect-[4/3] flex flex-col justify-between">
                  {/* Subtle Grid overlay */}
                  <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px] opacity-30" />

                  {/* Corner Target Reticles */}
                  <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-teal-400" />
                  <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-teal-400" />
                  <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-teal-400" />
                  <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-teal-400" />

                  {/* Simulated Pill Blister Pack Artwork */}
                  <div className="relative z-10 m-auto text-center space-y-2">
                    <div className="inline-block px-3 py-1 rounded-md bg-teal-500/20 border border-teal-400/40 text-teal-300 text-xs font-mono">
                      [ Detected: Medicine Blister ]
                    </div>
                    <div className="w-48 h-20 mx-auto rounded-lg bg-gradient-to-r from-slate-800 to-slate-700 border border-slate-600 flex items-center justify-around px-3 shadow-inner">
                      <div className="w-7 h-7 rounded-full bg-teal-400/30 border border-teal-300/80 shadow-[0_0_8px_rgba(45,212,191,0.5)]" />
                      <div className="w-7 h-7 rounded-full bg-teal-400/30 border border-teal-300/80 shadow-[0_0_8px_rgba(45,212,191,0.5)]" />
                      <div className="w-7 h-7 rounded-full bg-teal-400/30 border border-teal-300/80 shadow-[0_0_8px_rgba(45,212,191,0.5)]" />
                      <div className="w-7 h-7 rounded-full bg-teal-400/30 border border-teal-300/80 shadow-[0_0_8px_rgba(45,212,191,0.5)]" />
                    </div>
                    <p className="text-slate-300 text-xs font-medium">Panadol Extra 500mg/65mg</p>
                  </div>

                  {/* Scanner Bar Effect */}
                  <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-0.5 bg-gradient-to-r from-transparent via-teal-400 to-transparent shadow-[0_0_12px_#2dd4bf]" />

                  {/* Scan Status Footer */}
                  <div className="relative z-10 flex items-center justify-between text-[11px] text-teal-300 bg-slate-950/70 backdrop-blur-sm px-2.5 py-1.5 rounded-lg border border-teal-500/30">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
                      Packaging Identified
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">99.2% MATCH</span>
                  </div>
                </div>

                {/* Simulated Translation & Voice Accessibility Preview Pill */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center gap-2">
                    <Languages className="w-4 h-4 text-tealMed-600 flex-shrink-0" />
                    <div className="truncate">
                      <p className="text-[10px] text-slate-400 font-medium">LANGUAGE</p>
                      <p className="font-semibold text-slate-700">English + اردو</p>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-sky-600 flex-shrink-0" />
                    <div className="truncate">
                      <p className="text-[10px] text-slate-400 font-medium">AUDIO ASSIST</p>
                      <p className="font-semibold text-slate-700">Clear Speech</p>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
