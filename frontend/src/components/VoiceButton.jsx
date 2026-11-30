import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Volume2, Square, AlertCircle } from 'lucide-react';
import { buildSpeechText, findBestVoice, isSpeechSynthesisSupported } from '../utils/speech';

/**
 * Module 7: Voice / Audio Accessibility Component
 *
 * Provides real-time text-to-speech for displayed medicine information using
 * the browser's native Web Speech API.
 *
 * Props:
 *  - language: 'en' | 'ur' (current display language)
 *  - data: localized medicine object (from getLanguageView)
 *  - verification: reference verification object (from response.verification)
 */
export default function VoiceButton({
  language = 'en',
  data = null,
  verification = null,
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState(null);
  const [voices, setVoices] = useState([]);
  const utteranceRef = useRef(null);

  const isUrdu = language === 'ur';

  // 1. Populate browser voices when available (handling async onvoiceschanged in Chromium)
  useEffect(() => {
    if (!isSpeechSynthesisSupported()) return;

    const updateVoices = () => {
      try {
        const available = window.speechSynthesis.getVoices() || [];
        if (Array.isArray(available) && available.length > 0) {
          setVoices(available);
        }
      } catch (_) {}
    };

    updateVoices();

    if ('onvoiceschanged' in window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    } else {
      window.speechSynthesis.addEventListener('voiceschanged', updateVoices);
    }

    return () => {
      if ('onvoiceschanged' in window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = null;
      } else {
        window.speechSynthesis.removeEventListener('voiceschanged', updateVoices);
      }
    };
  }, []);

  // 2. Language switching: immediately stop current speech, reset state, and clear errors
  useEffect(() => {
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setVoiceNotice(null);
  }, [language]);

  // 3. Navigation / Component unmount: cancel speech and prevent memory leaks
  useEffect(() => {
    return () => {
      if (isSpeechSynthesisSupported()) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // 4. Stop speech handler
  const stopSpeech = useCallback(() => {
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
  }, []);

  // 5. Start or Stop speech toggle
  const handleToggleSpeech = () => {
    setVoiceNotice(null);

    // If already speaking, stop immediately
    if (isPlaying) {
      stopSpeech();
      return;
    }

    // Check browser support
    if (!isSpeechSynthesisSupported()) {
      setVoiceNotice(
        isUrdu
          ? 'آپ کا براؤزر ٹیکسٹ ٹو اسپیچ کو سپورٹ نہیں کرتا۔'
          : 'Text-to-speech is not supported on this browser.'
      );
      return;
    }

    // Cancel any queued speech before starting a new utterance
    window.speechSynthesis.cancel();

    // Prepare text to speak
    const textToSpeak = buildSpeechText(data, verification, language);
    if (!textToSpeak) {
      setVoiceNotice(
        isUrdu
          ? 'پڑھنے کے لیے دوا کی معلومات موجود نہیں ہیں۔'
          : 'No medicine details available to read.'
      );
      return;
    }

    // Query voices
    const currentVoices = voices.length > 0 ? voices : window.speechSynthesis.getVoices();
    const selectedVoice = findBestVoice(currentVoices, language);

    // Strict Urdu check: If Urdu is selected but no Urdu voice is installed, do NOT speak English
    if (isUrdu && !selectedVoice) {
      setVoiceNotice('آپ کے براؤزر یا ڈیوائس میں اردو آواز دستیاب نہیں ہے۔');
      return;
    }

    try {
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = isUrdu ? 'ur-PK' : (selectedVoice?.lang || 'en-US');
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }

      // Slightly relaxed rate for clear medical comprehension
      utterance.rate = 0.95;
      utterance.pitch = 1.0;

      utterance.onstart = () => {
        setIsPlaying(true);
        setVoiceNotice(null);
      };

      utterance.onend = () => {
        setIsPlaying(false);
      };

      utterance.onerror = (event) => {
        // Canceled or interrupted events are normal when stopping or switching languages
        if (event.error !== 'canceled' && event.error !== 'interrupted') {
          setVoiceNotice(
            isUrdu
              ? 'آڈیو پلے بیک میں خرابی پیش آگئی۔'
              : 'An error occurred during audio playback.'
          );
        }
        setIsPlaying(false);
      };

      // Keep reference to prevent garbage collection in Chrome
      utteranceRef.current = utterance;

      window.speechSynthesis.speak(utterance);
    } catch (_) {
      setIsPlaying(false);
      setVoiceNotice(
        isUrdu
          ? 'آڈیو شروع نہیں ہو سکی۔'
          : 'Could not start audio playback.'
      );
    }
  };

  return (
    <div className="flex flex-col items-start sm:items-end gap-1.5">
      <button
        type="button"
        onClick={handleToggleSpeech}
        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 border shadow-soft-sm focus:outline-none focus:ring-2 ${
          isPlaying
            ? 'bg-rose-50 border-rose-300 text-rose-800 ring-rose-200 hover:bg-rose-100'
            : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700 hover:text-slate-900 focus:ring-teal-200'
        }`}
        title={
          isPlaying
            ? (isUrdu ? 'آڈیو روکیں' : 'Stop listening')
            : (isUrdu ? 'دوا کی معلومات سنیں' : 'Listen to medicine details')
        }
        aria-label={
          isPlaying
            ? (isUrdu ? 'آڈیو روکیں' : 'Stop listening')
            : (isUrdu ? 'دوا کی معلومات سنیں' : 'Listen to medicine details')
        }
      >
        {isPlaying ? (
          <>
            <Square className="w-3.5 h-3.5 text-rose-600 fill-rose-600 flex-shrink-0" />
            <div className="flex items-center gap-0.5 h-3.5 w-3.5 justify-center flex-shrink-0">
              <span className="w-0.5 bg-rose-600 rounded-full animate-wave-1" />
              <span className="w-0.5 bg-rose-600 rounded-full animate-wave-2" />
              <span className="w-0.5 bg-rose-600 rounded-full animate-wave-3" />
              <span className="w-0.5 bg-rose-600 rounded-full animate-wave-4" />
            </div>
            <span className={isUrdu ? 'font-urdu' : ''}>
              {isUrdu ? 'آڈیو روکیں' : 'Stop Listening'}
            </span>
          </>
        ) : (
          <>
            <Volume2 className="w-4 h-4 text-tealMed-600 flex-shrink-0" />
            <span className={isUrdu ? 'font-urdu' : ''}>
              {isUrdu ? 'آڈیو سنیں' : 'Listen'}
            </span>
          </>
        )}
      </button>

      {/* Inline accessible notice if voice is unavailable or speech error occurs */}
      {voiceNotice && (
        <div
          role="status"
          className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-lg border shadow-soft-sm animate-fadeIn ${
            isUrdu
              ? 'font-urdu bg-amber-50 text-amber-900 border-amber-200/90 text-right'
              : 'bg-amber-50 text-amber-900 border-amber-200/90'
          }`}
          dir={isUrdu ? 'rtl' : 'ltr'}
        >
          <AlertCircle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
          <span>{voiceNotice}</span>
        </div>
      )}
    </div>
  );
}
