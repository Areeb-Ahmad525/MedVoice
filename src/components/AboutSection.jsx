import React from 'react';
import { Eye, HeartHandshake, Mic2, ShieldCheck, BookOpenCheck } from 'lucide-react';

export default function AboutSection() {
  const highlights = [
    {
      icon: Eye,
      title: 'Packaging Clarity for Seniors',
      desc: 'Small fonts and confusing pharma jargon are converted into clear, large, readable summaries.'
    },
    {
      icon: Mic2,
      title: 'Bilingual Voice Accessibility',
      desc: 'Enables patients who struggle with reading English labels to listen in their familiar native language.'
    },
    {
      icon: ShieldCheck,
      title: 'Evidence-Based Safety',
      desc: 'Focuses on critical precautions, active ingredients, and potential drug interactions.'
    }
  ];

  return (
    <section id="about" className="py-16 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-xs font-semibold">
              <HeartHandshake className="w-3.5 h-3.5 text-sky-600" />
              <span>Healthcare Accessibility Mission</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Bridging the Healthcare Literacy Gap with Intelligent Assistance
            </h2>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Every day, millions of patients take medicines without fully understanding the proper use, precautions, or side effects due to tiny packaging print, complex medical terminology, or language barriers.
            </p>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              <strong>MedVoice</strong> is built to turn any smartphone or computer camera into an accessible healthcare reader. By combining advanced vision AI, bilingual simplification in English and Urdu, and spoken audio feedback, MedVoice empowers patients to manage their medications with confidence.
            </p>

            <div className="pt-2 flex items-center gap-4 text-xs font-semibold text-slate-500">
              <span className="flex items-center gap-1.5">
                <BookOpenCheck className="w-4 h-4 text-tealMed-600" /> Open Standards
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-tealMed-600" /> Patient-First Privacy
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            {highlights.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div 
                  key={idx}
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:bg-teal-50/30 transition-colors flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-tealMed-600 flex-shrink-0 shadow-soft-sm">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

      </div>
    </section>
  );
}
