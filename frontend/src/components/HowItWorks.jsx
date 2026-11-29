import React from 'react';
import { UploadCloud, Cpu, FileText, Headphones, ArrowRight, Sparkles } from 'lucide-react';

export default function HowItWorks() {
  const steps = [
    {
      step: '01',
      title: 'Upload Medicine Packaging',
      description: 'Snap or upload a clear photo of the medicine box, strip, or bottle label. Supports JPG, JPEG, and PNG formats.',
      icon: UploadCloud,
      status: 'Available in Module 1',
      statusColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
      step: '02',
      title: 'AI Packaging Recognition',
      description: 'Gemini AI Vision analyzes the package, extracts dosage details, and verifies the formulation against medical references.',
      icon: Cpu,
      status: 'Coming in Module 2',
      statusColor: 'bg-sky-50 text-sky-700 border-sky-200',
    },
    {
      step: '03',
      title: 'Review Structured Information',
      description: 'Read active ingredients, intended uses, critical precautions, and potential side effects presented in clear, plain language.',
      icon: FileText,
      status: 'Preview Layout Ready',
      statusColor: 'bg-teal-50 text-teal-700 border-teal-200',
    },
    {
      step: '04',
      title: 'Listen or Read in English or Urdu',
      description: 'Toggle instantly between simplified English and native Urdu, or press Listen for clear audio narration for accessible care.',
      icon: Headphones,
      status: 'Module 3 Audio Engine',
      statusColor: 'bg-purple-50 text-purple-700 border-purple-200',
    },
  ];

  return (
    <section id="how-it-works" className="py-16 sm:py-20 bg-slate-50/70 border-y border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-tealMed-600" />
            <span>Step-by-Step Experience</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            How MedVoice Works
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Designed for elderly patients, caregivers, and everyday users to eliminate confusion and make medicine guidance safe, understandable, and accessible.
          </p>
        </div>

        {/* 4 Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {steps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="relative bg-white rounded-2xl p-6 border border-slate-200/90 shadow-soft-sm hover:shadow-soft-md transition-all duration-200 flex flex-col justify-between"
              >
                {/* Step Number & Icon */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-black text-slate-300 font-mono tracking-tighter">
                      {item.step}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-tealMed-600">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 tracking-tight leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Status Badge */}
                <div className="pt-5 mt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${item.statusColor}`}>
                    {item.status}
                  </span>
                  {idx < steps.length - 1 && (
                    <ArrowRight className="hidden lg:block w-4 h-4 text-slate-300" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
