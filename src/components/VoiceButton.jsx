import React, { useState } from 'react';
import { Volume2, VolumeX, Pause, Play, Sparkles } from 'lucide-react';

export default function VoiceButton({ language = 'en' }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const togglePlayback = () => {
    setIsPlaying(!isPlaying);
    setHasInteracted(true);
  };

  const isUrdu = language === 'ur';

  return (
    <div className="flex flex-col items-start gap-1.5">
      <div className="inline-flex items-center gap-2">
        <button
          type="button"
          onClick={togglePlayback}
          className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 border shadow-soft-sm ${
            isPlaying
              ? 'bg-teal-50 border-teal-300 text-teal-800 ring-2 ring-teal-200'
              : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700 hover:text-slate-900'
          }`}
          title={isUrdu ? 'آڈیو سنیں (ڈیمو)' : 'Listen to medicine details (Audio demo)'}
        >
          {isPlaying ? (
            <>
              {/* Animated Soundwave Indicator */}
              <div className="flex items-center gap-0.5 h-4 w-4 justify-center">
                <span className="w-0.5 bg-teal-600 rounded-full animate-wave-1" />
                <span className="w-0.5 bg-teal-600 rounded-full animate-wave-2" />
                <span className="w-0.5 bg-teal-600 rounded-full animate-wave-3" />
                <span className="w-0.5 bg-teal-600 rounded-full animate-wave-4" />
              </div>
              <span className={isUrdu ? 'font-urdu' : ''}>
                {isUrdu ? 'روکیں (ڈیمو جاری ہے)' : 'Pause Audio (Demo Active)'}
              </span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 text-tealMed-600" />
              <span className={isUrdu ? 'font-urdu' : ''}>
                {isUrdu ? 'آڈیو سنیں' : 'Listen in English'}
              </span>
            </>
          )}
        </button>

        {/* Demo Tag */}
        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide bg-slate-100 px-2 py-1 rounded-md border border-slate-200/60">
          Module 3 Voice UI
        </span>
      </div>

      {/* Demo Status Note when clicked */}
      {hasInteracted && (
        <p className="text-[11px] text-teal-700 bg-teal-50/80 px-2.5 py-1 rounded-md border border-teal-200/50 animate-fadeIn">
          {isPlaying
            ? isUrdu
              ? 'ڈیمو آڈیو انٹرفیس فعال ہے (ماڈیول 3 میں ٹیکسٹ ٹو اسپیچ انجن منسلک ہوگا)'
              : 'Simulating speech accessibility playback. Full TTS engine connects in Module 3.'
            : isUrdu
            ? 'آڈیو روک دی گئی ہے۔'
            : 'Audio playback paused.'}
        </p>
      )}
    </div>
  );
}
